import {readdirSync, readFileSync, writeFileSync, mkdirSync, copyFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {marked} from 'marked'

const out = 'dist/'
mkdirSync(out,{recursive:true})
for(const f of ['style.css','ui.js']) copyFileSync('site/'+f,out+f)
const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const posts = []
const resources = []
const attachmentType = /\.(pdf|pptx?|docx?|xlsx?|txt|zip|csv|rtf|odt|ods|odp)$/i
for(const dir of readdirSync('.',{withFileTypes:true})){
  if(!dir.isDirectory() || dir.name.startsWith('.') || ['site','dist','node_modules'].includes(dir.name)) continue
  const files = readdirSync(dir.name,{withFileTypes:true}).filter(f=>f.isFile()).map(f=>f.name)
  const docs = files.filter(f=>/\.md$/i.test(f))
  const attachments = files.filter(f=>attachmentType.test(f))
  if(!docs.length && !attachments.length) continue
  mkdirSync(out+dir.name,{recursive:true})
  for(const f of attachments){
    const data=readFileSync(dir.name+'/'+f)
    writeFileSync(out+dir.name+'/'+f,data)
    resources.push({category:escape(dir.name),name:escape(f),type:f.split('.').pop().toUpperCase(),
      url:encodeURIComponent(dir.name)+'/'+encodeURIComponent(f),size:Math.ceil(data.length/1024)})
  }
  for(const file of docs){
    const path = dir.name+'/'+file
    const date = execFileSync('git',['log','-1','--format=%as','--',path],{encoding:'utf8'}).trim() || new Date().toISOString().slice(0,10)
    const md = readFileSync(path,'utf8').trim().replaceAll('\r','')
    const title = escape(md.match(/^# (.+)/)?.[1] || file.slice(0,-3))
    const body = md.replace(/^# .+\n/,'').trim()
    const summary = escape(body.split('\n').find(l=>l.length>40 && !l.includes(' · ')) || body.split('\n')[0])
    posts.push({date,title,body,summary,category:escape(dir.name),slug:path.slice(0,-3)+'.html',attachments})
  }
}
posts.sort((a,b)=>b.date.localeCompare(a.date))
const categories = [...new Set(posts.map(p=>p.category))]
writeFileSync(out+'search.js','window.articleText = '+JSON.stringify(posts.map(p=>p.body.toLowerCase())))
const fileRows=resources.map(f=>`<a class="file-row" data-category="${f.category}" href="${f.url}" download>
  <span>${f.type}</span><div>${f.name}<small>${f.category} · ${f.size} KB</small></div><b>↓</b></a>`).join('')
const repo='https://github.com/MetalSO/HHSTU-INF'
function page(content,post){
  const base=post?'../':''
  return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${post?.title || '资源中心'} · HHSTU</title>
<link rel="stylesheet" href="${base}style.css"><script src="${base}search.js" defer></script><script src="${base}ui.js" defer></script></head>
<body><header><nav><div class="start"><a class="logo" href="${base}index.html">HHSTU</a>
<button id="search" aria-label="搜索文章"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg><span>搜索</span><kbd>K</kbd></button></div>
<div class="tabs">${['资源中心',...categories].map((c,i)=>`<a data-tag="${i?c:''}" href="${base}index.html#${i?encodeURIComponent(c):'all'}">${c}</a>`).join('')}</div>
<div class="end"><button id="theme" aria-label="切换明暗主题">☼</button><a class="github" href="${repo}">GitHub ↗</a></div></nav></header>
<main>${content}</main>
<footer>© HHSTU <a href="#">返回顶部 ↑</a></footer>
<dialog><input type="search" placeholder="搜索文章、正文或附件名…" aria-label="搜索"><button aria-label="关闭">×</button><section>${posts.map((p,i)=>`<a href="${base}${encodeURI(p.slug)}" data-index="${i}">${p.category} / ${p.title}</a>`).join('')}${resources.map(f=>`<a download href="${base}${f.url}">${f.category} / ${f.name} ↓</a>`).join('')}<p hidden>没有匹配的资源</p></section></dialog>
</body></html>`
}

// Draw each cover as a family of curves, keeping it sharp at any size.
function cover(i,title){
  const [type,label] = title.includes('你的目标') ? [0,'目标与边界']
    : title.includes('出神入化') ? [1,'智能体实践']
    : title.includes('毛泽东思想') ? [2,'毛概复习'] : [i%3,'学习笔记']
  const paths=Array.from({length:76},(_,j)=>{
    const t=j/75
    if(type===1) return `<ellipse cx="490" cy="182" rx="${88+t*79}" ry="76" transform="rotate(${t*164-50} 465 182)"/>`
    return `<path d="M-20 ${310+t*86} C175 ${340-t*330} 305 ${440-t*24} 400 ${172+t*120} S540 ${30+t*400} 680 ${70+t*180}"/>`
  }).join('')
  return `<div class="cover c${type}"><svg viewBox="0 0 640 360" aria-hidden="true"><defs><linearGradient id="g${i}" x2="95%" y2="35%"><stop stop-color="currentColor" stop-opacity=".05"/><stop offset=".6" stop-color="currentColor"/><stop offset="1" stop-color="white"/></linearGradient></defs>
  <g fill="none" stroke="url(#g${i})" stroke-width=".95">${paths}</g></svg>
  <div class="label">HHSTU &nbsp; / &nbsp; VOL. ${String(i+1).padStart(2,'0')}<strong>${label}</strong></div></div>`
}
const cards=posts.map((p,i)=>`<a class="card" data-index="${i}" data-category="${p.category}" href="${encodeURI(p.slug)}">
  ${cover(i,p.title)}<small>${p.category}</small><div class="info"><h2>${p.title}</h2><p>${p.summary}</p><time>${p.date.replace('-','年').replace('-','月')}日　·　${p.category}</time><b>↗</b></div></a>`).join('')
writeFileSync(out+'index.html',page(`<div class="hero"><div class="wrap"><div class="water" aria-hidden="true">资源中心</div>
<div class="terminal"><em>~</em>/resources</div><div class="tag">资源中心</div>
<h1>收藏成册， <i>逐章阅读。</i></h1><p>浏览已发布的文章，按目录逐章阅读。</p></div></div>
<div class="wrap shelf">
<label class="query"><span aria-hidden="true">⌕</span><input type="search" placeholder="搜索文章、正文或附件名…" aria-label="筛选资源"><output></output></label>
<div class="grid">${cards}</div>
<section class="attachments"><h2>附件</h2>${fileRows}</section>
<p class="empty" hidden>没有匹配的资源，试试其他关键词。</p></div>`))
for(const [index,p] of posts.entries()){
  const sections=[{title:'书籍介绍',id:'intro',tokens:[]}]
  for(const token of marked.lexer(p.body)){
    if(token.type==='heading' && token.depth===2){
      sections.push({title:escape(token.text),id:'s'+(sections.length-1),tokens:[]})
    }else sections.at(-1).tokens.push(token)
  }
  const toc=sections.map(({id,title},i)=>`<a href="#${id}">${i?`<span>${String(i).padStart(2,'0')}</span>`:''}${title}</a>`).join('')
  const chapters=sections.slice(1).map(s=>`<a href="#${s.id}">${s.title}</a>`).join('')
  const downloads=p.attachments.map(f=>`<a download href="${encodeURIComponent(f)}">↓ ${escape(f)}</a>`).join('')
  const intro=`<a class="resume" hidden></a>
    <div class="meta"><span>${p.category}</span><span>${sections.length-1} 章</span></div>
    ${cover(index,p.title)}
    <div class="chapters">${chapters}</div>
    ${downloads?`<div class="files"><h3>附件</h3>${downloads}</div>`:''}`
  const pages=sections.map(({id,title,tokens},i)=>`<section data-page="${id}" ${i?'hidden':''}>
    <h2>${title}</h2>
    ${i?'':intro}
    ${marked.parser(tokens)}
    ${i?`<div class="pager"><a href="#${sections[i-1].id}">← ${i===1?'书籍介绍':'上一章'}</a>
      <a href="#intro">目录</a>${sections[i+1]?`<a href="#${sections[i+1].id}">下一章 →</a>`:''}</div>`:''}
  </section>`).join('')
  writeFileSync(out+p.slug,page(`<div class="progress"></div>
  <div class="hero book"><div class="wrap">
    <div class="water" aria-hidden="true">资源中心</div>
    <div class="terminal"><em>~</em>/resources/${escape(p.slug.slice(0,-5))}</div>
    <a class="tag" href="../index.html">资源中心</a><h1>${p.title}</h1><p>${p.summary}</p>
  </div></div>
  <a class="wrap return" href="../index.html">←　返回资源中心</a>
  <div class="wrap reader">
    <aside><details open><summary><svg viewBox="0 0 24 24"><path d="M12 6Q8 3 2 5V20Q8 18 12 21Q16 18 22 20V5Q16 3 12 6V21"/></svg>书籍目录</summary>
    <div class="toc">${toc}</div></details></aside>
    <article><div class="paper">
      <button class="bookmark" aria-pressed="false"><svg viewBox="0 0 24 24"><path d="M5 21V5Q5 3 7 3H17Q19 3 19 5V21L12 16Z"/></svg>书签</button>
      ${pages}
    </div></article>
  </div>`,p))
}
