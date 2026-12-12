import { visit, SKIP } from 'unist-util-visit'
import type { RehypePlugin } from '@astrojs/markdown-remark'

const rehypeTableWrap: RehypePlugin = () => {
  return (tree) => {
    visit(tree, 'element', (node: any, index, parent: any) => {
      if (node.tagName !== 'table' || parent == null || typeof index !== 'number') return

      parent.children[index] = {
        type: 'element',
        tagName: 'div',
        properties: { className: ['table-scroll'] },
        children: [node],
      }

      return [SKIP, index + 1]
    })
  }
}

export default rehypeTableWrap
