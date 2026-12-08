import { SITE } from '~/config'
import { getAllPosts } from '../lib/data'
import type { CollectionEntry } from 'astro:content'
import sanitizeHtml from 'sanitize-html'
import { createMarkdownProcessor } from '@astrojs/markdown-remark'
import { remarkPlugins, rehypePlugins } from '../../plugins'
import { getImage } from 'astro:assets'
import type { ImageMetadata } from 'astro'

interface RSSConfig {
  siteUrl: string
  title: string
  description: string
  author: string
  lang: string
  posts: CollectionEntry<'posts'>[]
}

const config: RSSConfig = {

  siteUrl: SITE.website.replace(/\/$/, ''),
  title: SITE.title,
  description: SITE.description,
  author: SITE.author,
  lang: SITE.lang,
  posts: await getAllPosts(),
}

export function escapeXml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;')
}

const ANSI_REGEX = /\u001B\[[0-?]*[ -/]*[@-~]/g
export function stripAnsi(text: string): string {
  return text.replace(ANSI_REGEX, '')
}
export function removeInvalidXmlChars(text: string): string {

  return text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
}

const imageModules = import.meta.glob<{ default: ImageMetadata }>('/src/content/posts/**/assets/*.{jpeg,jpg,png,gif,webp,svg}', {
  eager: true,
})

function cleanHtmlForRSS(htmlContent: string): string {
  let cleaned = htmlContent

  cleaned = cleaned.replace(/<(h[1-6])([^>]*)>(.*?)<a[^>]*href="#[^"]*"[^>]*>[^<]*<\/a><\/\1>/gi, '<$1$2>$3</$1>')

  cleaned = cleaned.replace(/:link\[([^\]]+)\]\{id=([^}]+)\}/g, '<a href="$2">$1</a>')

  cleaned = cleaned.replace(/<img[^>]*src="[^"]*icon\.horse[^"]*"[^>]*>/gi, '')

  cleaned = cleaned.replace(/<a([^>]*)>\s*<img[^>]*>\s*([^<]+)\s*<\/a>/gi, '<a$1>$2</a>')

  cleaned = cleaned.replace(/<figure[^>]*>([\s\S]*?)<\/figure>/gi, (match, content) => {

    const imgMatches = content.match(/<img[^>]*>/g)
    if (imgMatches && imgMatches.length > 1) {

      const lightImg = imgMatches.find((img: string) => img.includes('img-light'))
      const selectedImg = lightImg || imgMatches[0]

      const figcaptionMatch = content.match(/<figcaption[^>]*>([\s\S]*?)<\/figcaption>/)
      const figcaption = figcaptionMatch ? figcaptionMatch[0] : ''

      return `<figure>${selectedImg}${figcaption}</figure>`
    }
    return match
  })

  return cleaned
}

async function processImagePaths(htmlContent: string, siteUrl: string, postId: string): Promise<string> {
  const imgRegex = /<img([^>]+)src=['"]([^'"]+)['"]([^>]*)>/gi
  let processedContent = htmlContent

  const matches = Array.from(htmlContent.matchAll(imgRegex))

  for (const match of matches) {
    const [fullMatch, beforeSrc, src, afterSrc] = match

    if (src.startsWith('http') || src.startsWith('//') || src.startsWith('/_astro/')) {
      continue
    }

    if (src.startsWith('assets/')) {
      const imagePath = `/src/content/posts/${postId}/${src}`
      const imageModule = imageModules[imagePath]

      if (imageModule && imageModule.default) {
        try {

          const resolvedSrc =
            imageModule.default.format === 'gif' ? imageModule.default.src : (await getImage({ src: imageModule.default })).src
          const absoluteUrl = new URL(resolvedSrc, siteUrl).toString()

          const newImgTag = `<img${beforeSrc}src="${absoluteUrl}"${afterSrc}>`
          processedContent = processedContent.replace(fullMatch, newImgTag)
        } catch (error) {
          console.warn(`Failed to process image: ${imagePath}`, error)

          const fallbackUrl = `${siteUrl}/src/content/posts/${postId}/${src}`
          const newImgTag = `<img${beforeSrc}src="${fallbackUrl}"${afterSrc}>`
          processedContent = processedContent.replace(fullMatch, newImgTag)
        }
      }
    }
  }

  return processedContent
}

async function addCoverImage(post: CollectionEntry<'posts'>, siteUrl: string): Promise<string> {
  if (!post.data.cover) {
    return ''
  }

  try {
    if (post.data.cover && typeof post.data.cover === 'object' && post.data.cover.src) {

      const coverUrl = post.data.cover.format === 'gif' ? post.data.cover.src : (await getImage({ src: post.data.cover })).src
      const absoluteUrl = new URL(coverUrl, siteUrl).toString()
      const coverHtml = `<img src="${absoluteUrl}" alt="${post.data.title}" style="width: 100%; height: auto; margin-bottom: 1em;" />`
      return coverHtml
    }
    return ''
  } catch (error) {
    console.warn(`Failed to process cover image:`, error)
    return ''
  }
}

async function processPostsForFeed() {
  const { posts, siteUrl } = config

  const processor = await createMarkdownProcessor({
    remarkPlugins,
    rehypePlugins,
    syntaxHighlight: false,
  })

  const processedPosts = await Promise.all(
    posts.map(async (post) => {
      if (!post.body) {
        return { ...post, htmlContent: '' }
      }

      try {

        const result = await processor.render(post.body)

        const rawHtml = removeInvalidXmlChars(stripAnsi(result.code))
        const sanitizedContent = sanitizeHtml(rawHtml, {
          allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img', 'figure', 'figcaption']),
          allowedAttributes: {
            ...sanitizeHtml.defaults.allowedAttributes,
            a: ['href', 'target', 'rel'],
            img: ['src', 'alt', 'width', 'height', 'class', 'style'],
            figure: ['class'],
            figcaption: ['class'],
          },
        })

        const cleanedContent = cleanHtmlForRSS(sanitizedContent)

        const processedContent = await processImagePaths(cleanedContent, siteUrl, post.id)

        const coverImage = await addCoverImage(post, siteUrl)

        const htmlContent = coverImage + '\n' + processedContent

        return { ...post, htmlContent }
      } catch (error) {
        console.error(`Error processing post ${post.id}:`, error)
        return { ...post, htmlContent: '' }
      }
    })
  )

  return processedPosts
}

export async function generateRSS20(): Promise<string> {
  const { title, description, siteUrl, author, lang } = config
  const lastBuildDate = new Date().toISOString()

  const processedPosts = await processPostsForFeed()

  return `<?xml version="1.0" encoding="UTF-8"?>
<?xml-stylesheet type="text/xsl" href="/rss/rss-styles.xsl"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>${escapeXml(title)}</title>
    <description>${escapeXml(description)}</description>
    <link>${siteUrl}</link>
    <language>${lang}</language>
    <managingEditor>${escapeXml(author)}</managingEditor>
    <webMaster>${escapeXml(author)}</webMaster>
    <author>${escapeXml(author)}</author>
    <pubDate>${lastBuildDate}</pubDate>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <generator>${escapeXml(title)}</generator>
    <atom:link href="${siteUrl}/rss.xml" rel="self" type="application/rss+xml" />
    ${processedPosts
      .map(
        (post) => `
    <item>
      <title>${escapeXml(post.data.title)}</title>
      <link>${siteUrl}/blog/${post.id}</link>
      <guid>${siteUrl}/blog/${post.id}</guid>
      <updated>${(post.data.updatedDate || post.data.pubDate).toISOString()}</updated>
      <pubDate>${post.data.pubDate.toISOString()}</pubDate>
      <description><![CDATA[${post.data.description || ''}]]></description>
      <content:encoded><![CDATA[${post.htmlContent}]]></content:encoded>
      <author>${escapeXml(post.data.author || author)}</author>
      ${post.data.tags ? post.data.tags.map((tag) => `<category>${escapeXml(tag)}</category>`).join('') : ''}
    </item>`
      )
      .join('')}
  </channel>
</rss>`
}

export async function generateAtom10(): Promise<string> {
  const { title, description, siteUrl, author, lang } = config
  const lastBuildDate = new Date().toISOString()

  const processedPosts = await processPostsForFeed()

  return `<?xml version="1.0" encoding="UTF-8"?>
<?xml-stylesheet type="text/xsl" href="/rss/atom-styles.xsl"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>${escapeXml(title)}</title>
  <subtitle>${escapeXml(description)}</subtitle>
  <link href="${siteUrl}/atom.xml" rel="self" type="application/atom+xml"/>
  <link href="${siteUrl}" rel="alternate" type="text/html"/>
  <updated>${lastBuildDate}</updated>
  <language>${lang}</language>
  <id>${siteUrl}/</id>
  <author>
    <name>${escapeXml(author)}</name>
    <uri>${siteUrl}</uri>
  </author>
  <generator>${escapeXml(title)}</generator>
  <rights>Copyright © ${new Date().getFullYear()} ${escapeXml(author)}</rights>
  ${processedPosts
    .map(
      (post) => `
  <entry>
    <title>${escapeXml(post.data.title)}</title>
    <link href="${siteUrl}/blog/${post.id}" rel="alternate" type="text/html"/>
    <id>${siteUrl}/blog/${post.id}</id>
    <updated>${(post.data.updatedDate || post.data.pubDate).toISOString()}</updated>
    <published>${post.data.pubDate.toISOString()}</published>
    <author>
      <name>${escapeXml(post.data.author || author)}</name>
    </author>
    <summary type="text">${escapeXml(post.data.description || '')}</summary>
    <content type="html"><![CDATA[${post.htmlContent}]]></content>
    ${post.data.tags ? post.data.tags.map((tag) => `<category term="${escapeXml(tag)}" />`).join('\n    ') : ''}
  </entry>`
    )
    .join('')}
</feed>`
}
