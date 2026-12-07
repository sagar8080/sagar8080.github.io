export type ArticleHeading = { id: string; text: string }

// Some imported posts keep HTML entities in their headings; the outline shows the characters.
const entities: Record<string, string> = { amp: '&', apos: '’', quot: '"', lt: '<', gt: '>', nbsp: ' ', '#39': '’' }
const decode = (text: string) => text.replace(/&(amp|apos|quot|lt|gt|nbsp|#39);/g, (_, name: string) => entities[name])

export function getArticleHeadings(content: string): ArticleHeading[] {
  return Array.from(content.replace(/```[\s\S]*?```/g, '').matchAll(/^##\s+(.+)$/gm), (match, i) => ({
    id: `section-${i + 1}`,
    text: decode(match[1].replace(/[*_`]/g, '')),
  }))
}

type Node = { type: string; depth?: number; data?: { hProperties?: Record<string, unknown> }; children?: Node[] }

// Assign anchors during MDX compilation, so links work before hydration.
export function remarkSectionIds() {
  return (tree: Node) => {
    let count = 0
    function visit(node: Node) {
      if (node.type === 'heading' && node.depth === 2) {
        node.data ??= {}
        node.data.hProperties = { ...node.data.hProperties, id: `section-${++count}` }
      }
      node.children?.forEach(visit)
    }
    visit(tree)
  }
}
