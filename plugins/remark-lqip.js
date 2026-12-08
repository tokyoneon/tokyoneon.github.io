import { visit } from 'unist-util-visit'
import path from 'node:path'
import { existsSync, readdirSync, statSync } from 'node:fs'
import sharp from 'sharp'

const lqipCache = new Map()

function packColor11bit(c) {
  const r = Math.round((c.r / 0xff) * 0b1111)
  const g = Math.round((c.g / 0xff) * 0b1111)
  const b = Math.round((c.b / 0xff) * 0b111)
  return (r << 7) | (g << 3) | b
}

function packColor10bit(c) {
  const r = Math.round((c.r / 0xff) * 0b111)
  const g = Math.round((c.g / 0xff) * 0b1111)
  const b = Math.round((c.b / 0xff) * 0b111)
  return (r << 7) | (g << 3) | b
}

async function extractColors(imagePath) {
  try {

    const { data, info } = await sharp(imagePath)
      .resize(3, 3, {
        fit: 'fill',
        kernel: 'lanczos3',
      })
      .raw()
      .toBuffer({ resolveWithObject: true })

    const pixels = []

    for (let a = 0; a < data.length; a += info.channels) {
      pixels.push({
        r: data[a],
        g: data[a + 1],
        b: data[a + 2],
      })
    }

    const [c0, c1, c2] = [pixels[0], pixels[4], pixels[8]]

    return [c0, c1, c2]
  } catch (error) {
    console.warn(`颜色提取失败: ${imagePath}`, error.message)
    return null
  }
}

function packColorsToHex(colors) {
  const [c0, c1, c2] = colors

  const pc0 = packColor11bit(c0)
  const pc1 = packColor11bit(c1)
  const pc2 = packColor10bit(c2)

  const combined = (BigInt(pc0) << 21n) | (BigInt(pc1) << 10n) | BigInt(pc2)

  const hex = '#' + combined.toString(16).padStart(8, '0')
  return hex
}

async function analyzeImageForLQIP(imagePath) {
  try {

    let mtimeMs = 0
    try {
      mtimeMs = statSync(imagePath).mtimeMs
    } catch {}
    const cached = lqipCache.get(imagePath)
    if (cached && cached.mtimeMs === mtimeMs) {
      return cached.result
    }

    const metadata = await sharp(imagePath).metadata()
    const { width, height } = metadata

    if (metadata.hasAlpha) {
      const stats = await sharp(imagePath).stats()
      if (!stats.isOpaque) {
        lqipCache.set(imagePath, { mtimeMs, result: null })
        return null
      }
    }

    const colors = await extractColors(imagePath)
    if (!colors) {
      return null
    }

    const lqipHex = packColorsToHex(colors)

    const result = {
      width,
      height,
      lqipHex,
      colors,
    }
    lqipCache.set(imagePath, { mtimeMs, result })
    return result
  } catch (error) {
    console.warn(`LQIP分析失败: ${imagePath}`, error.message)
    return null
  }
}

function resolveImagePath(imageUrl, filePath) {
  if (path.isAbsolute(imageUrl)) {
    return imageUrl
  }

  if (imageUrl.startsWith('~/')) {
    const contentDir = path.dirname(filePath)
    const srcDir = path.dirname(path.dirname(contentDir))
    return path.resolve(srcDir, imageUrl.slice(2))
  }

  const fileDir = path.dirname(filePath || '')
  return path.resolve(fileDir, imageUrl)
}

async function processImageNode(node, filePath) {
  const imagePath = resolveImagePath(node.url, filePath)

  if (!existsSync(imagePath)) {
    return
  }

  const lqipData = await analyzeImageForLQIP(imagePath)
  if (!lqipData) {
    return
  }

  node.data = node.data || {}
  node.data.hProperties = node.data.hProperties || {}

  if (lqipData.width && lqipData.height) {
    node.data.hProperties.width = lqipData.width
    node.data.hProperties.height = lqipData.height
  }

  const style = node.data.hProperties.style || ''
  const lqipStyle = `--lqip:${lqipData.lqipHex}`

  node.data.hProperties.style = style ? `${style};${lqipStyle}` : lqipStyle
}

function remarkLQIP() {
  return async (tree, file) => {
    const imagesToProcess = []

    visit(tree, 'image', (node) => {
      if (node.url && !node.url.match('^([a-z]+:)?//')) {
        imagesToProcess.push(node)
      }
    })

    await Promise.all(
      imagesToProcess.map(async (node) => {
        try {
          await processImageNode(node, file.path)
        } catch (error) {
          console.warn(`LQIP处理失败: ${node.url}`, error.message)
        }
      })
    )
  }
}

export default remarkLQIP

function getCallerContext() {
  const stack = new Error().stack
  if (!stack) return null

  const contentMatch = stack.match(/([^:\s]+[\/\\]content[\/\\][^:\s)]+)/i)
  if (contentMatch) {
    return contentMatch[1].replace(/\\/g, '/')
  }

  return null
}

export async function generateLQIPFromPath(src) {
  try {
    let imagePath

    if (typeof src === 'string') {
      imagePath = resolveImagePath(src, '')
    } else if (src && typeof src === 'object') {

      if (src.fsPath) {
        imagePath = src.fsPath
      } else if (src.pathname) {
        imagePath = src.pathname
      } else if (src.src) {
        let cleanSrc = src.src

        if (cleanSrc.includes('/@fs/')) {

          cleanSrc = cleanSrc.split('/@fs/')[1]
          if (cleanSrc) {

            imagePath = cleanSrc.split('?')[0].replace(/\\/g, '/')
          }
        } else if (cleanSrc.startsWith('/_astro/')) {

          const callerContext = getCallerContext()

          if (callerContext) {

            const contextDir = path.dirname(callerContext)
            const assetsDir = path.join(contextDir, 'assets')

            const srcFileName = path.basename(cleanSrc)
            const fileExtension = path.extname(srcFileName)

            if (existsSync(assetsDir)) {

              const files = readdirSync(assetsDir)
              const matchingFile = files.find(
                (file) => path.extname(file) === fileExtension || file.includes(path.parse(srcFileName).name.split('.')[0])
              )

              if (matchingFile) {
                imagePath = path.join(assetsDir, matchingFile)
              }
            }
          }

          if (!imagePath) {
            console.log('无法推断原始路径，跳过LQIP生成:', cleanSrc)
            return null
          }
        } else {

          imagePath = resolveImagePath(cleanSrc.split('?')[0], '')
        }
      } else {
        console.warn('ImageMetadata对象缺少可用的路径属性:', Object.keys(src))
        return null
      }
    } else {
      console.warn('无效的图像源:', src)
      return null
    }

    if (!imagePath) {
      console.warn('无法解析图像路径:', src)
      return null
    }

    if (!existsSync(imagePath)) {
      console.warn(`图像文件不存在: ${imagePath}`)
      return null
    }

    const result = await analyzeImageForLQIP(imagePath)
    return result ? result.lqipHex : null
  } catch (error) {
    console.warn('LQIP生成失败:', error.message)
    return null
  }
}
