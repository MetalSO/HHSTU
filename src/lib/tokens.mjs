// Chinese bigrams also match terms crossing dictionary word boundaries.
export function tokens(text, indexing = false) {
  const words = text.toLowerCase().match(/\p{Script=Han}+|[a-z0-9]+|[^\s]/gu) ?? []
  return words
    .flatMap((word) => {
      if (/^[a-z0-9]/.test(word)) return [word]
      if (!/^\p{Script=Han}/u.test(word)) return ['sym' + word.codePointAt(0).toString(16) + 'x']
      const chars = Array.from(word, (c) => c.codePointAt(0).toString(16))
      const singles = chars.map((c) => 'han' + c + 'x')
      if (chars.length === 1) return singles
      const pairs = chars.slice(1).map((c, i) => singles[i] + c)
      return indexing ? [...new Set(singles), ...pairs] : pairs
    })
    .join(' ')
}
