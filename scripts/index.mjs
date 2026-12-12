import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { dirname, resolve, sep } from 'node:path'
import { load } from 'cheerio'
import * as pagefind from 'pagefind'
import { tokens } from '../src/lib/tokens.mjs'
const html = (path) => load(readFileSync('dist/' + path + 'index.html', 'utf8'))
const library = html('resources/')
const base = library('body').attr('data-base')
const { index, errors } = await pagefind.createIndex()
if (errors.length) throw Error(errors.join('\n'))
const pages = new Map([['', html('')], ['resources/', library]])
const resources = []
for (const card of library('.card').toArray()) {
  const path = library(card).attr('href').slice(base.length)
  const $ = html(path)
  pages.set(path, $)
  const root = $('.reader')
  const legacy = root.attr('data-legacy')
  if (legacy) {
    const dest = resolve('dist', legacy)
    if (
      !dest.startsWith(resolve('dist') + sep) ||
      !/^read\/[a-z0-9-]+\/$/.test(path) ||
      !legacy.endsWith('.html') ||
      existsSync(dest)
    )
      throw Error('Invalid alias ' + legacy)
    mkdirSync(dirname(dest), { recursive: true })
    const url = base + path
    writeFileSync(
      dest,
      `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>HHSTU</title><a href="${url}">打开文章</a><script>location.replace("${url}"+location.search+location.hash)</script><noscript><meta http-equiv="refresh" content="0;url=${url}"></noscript></html>`,
    )
  }
  const title = $('h1').text()
  const category = library(card).attr('data-category')
  const tags = JSON.parse(library(card).attr('data-tags')).join(' ')
  resources.push({ path, title, category, tags })
  let chapter = '',
    anchor = 'intro',
    text = ''
  async function add() {
    const url = path + '#' + anchor
    const { errors } = await index.addCustomRecord({
      url: '/' + url,
      language: 'en',
      content: tokens([title, category, tags, chapter, text].join(' '), true),
      meta: { path, title, chapter, anchor, category, tags, text },
    })
    if (errors.length) throw Error(errors.join('\n'))
  }
  for (const node of $('.body').children().toArray()) {
    if (node.name === 'h2') {
      await add()
      chapter = $(node).text()
      anchor = $(node).attr('id')
      text = ''
    } else text += $(node).text() + ' '
  }
  await add()
}
for (const link of library('.file-row').toArray()) {
  resources.push({
    path: library(link).attr('href').slice(base.length),
    category: library(link).attr('data-category'),
    title: library(link).find('div').clone().children().remove().end().text(),
  })
}
for (const [path, $] of pages) {
  const ids = new Set()
  for (const node of $('[id]').toArray()) {
    const id = $(node).attr('id')
    if (ids.has(id)) throw Error(path + ' duplicate id ' + id)
    ids.add(id)
  }
  for (const item of $('a[href],img[src]').toArray()) {
    const url = new URL($(item).attr('href') ?? $(item).attr('src'), 'https://local' + base + path)
    if (url.origin !== 'https://local') continue
    const dest = url.pathname.slice(base.length)
    if (!url.pathname.startsWith(base) || !existsSync('dist/' + decodeURIComponent(dest)))
      throw Error(path + ' broken link ' + url)
    if (
      dest &&
      pages.has(dest) &&
      url.hash &&
      !pages
        .get(dest)('[id]')
        .toArray()
        .some((n) => n.attribs.id === decodeURIComponent(url.hash.slice(1)))
    )
      throw Error('Missing anchor ' + url)
  }
}
writeFileSync('dist/resources.json', JSON.stringify(resources))
const result = await index.writeFiles({ outputPath: 'dist/pagefind' })
if (result.errors.length) throw Error(result.errors.join('\n'))
await index.deleteIndex()
await pagefind.close()
console.log('Checked links and indexed', pages.size - 2, 'articles')
