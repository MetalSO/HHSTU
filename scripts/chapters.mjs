// Assign explicit anchors before Astro collects headings.
export function chapters() {
  return (tree) => {
    const seen = new Set(['intro'])
    function visit(node) {
      if (node.type === 'html')
        throw Error('Use Markdown instead of raw HTML: ' + node.value.slice(0, 60))
      if (node.url && !/^(https?:|mailto:|[^:]+$)/i.test(node.url))
        throw Error('Unsupported URL: ' + node.url)
      if (node.type === 'heading' && node.depth === 2) {
        const last = node.children.at(-1)
        const match = last.value?.match(/\s+\{#([a-z][a-z0-9-]*)\}$/)
        if (!match || seen.has(match[1]) || /^s\d+$/.test(match[1]))
          throw Error('Expected unique chapter {#id}: ' + last.value)
        seen.add(match[1])
        last.value = last.value.slice(0, match.index)
        node.data = { hProperties: { id: match[1] } }
      }
      node.children?.forEach(visit)
    }
    visit(tree)
  }
}
