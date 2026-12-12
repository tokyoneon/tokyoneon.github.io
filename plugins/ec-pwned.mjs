

const ALIASES = [
  { key: 'pwned', marker: 'del', attr: 'data-pwned', indicator: '--ec-tm-delDiffIndContent' },
  { key: 'secure', marker: 'ins', attr: 'data-secure', indicator: '--ec-tm-insDiffIndContent' },
]

const taggedBlocks = new WeakMap()

const metaRe = (key) => new RegExp(`(^|\\s)${key}=`, 'g')

export function pluginPwned() {
  return {
    name: 'pwned',
    hooks: {
      preprocessLanguage: ({ codeBlock }) => {
        for (const alias of ALIASES) {
          const re = metaRe(alias.key)
          if (!re.test(codeBlock.meta)) continue
          re.lastIndex = 0
          codeBlock.meta = codeBlock.meta.replace(re, `$1${alias.marker}=`)
          taggedBlocks.set(codeBlock, alias)
        }
      },
      postprocessRenderedBlock: ({ codeBlock, renderData }) => {
        const alias = taggedBlocks.get(codeBlock)
        if (!alias) return
        renderData.blockAst.properties = {
          ...renderData.blockAst.properties,
          [alias.attr]: '',
        }
      },
    },

    baseStyles: ALIASES.map((a) => `[${a.attr}] { ${a.indicator}: ' '; }`).join('\n'),
  }
}
