const $ = selector => document.querySelector(selector)
const dialog = $('dialog')
const input = $('dialog input')
const query = $('.query input')
function matches(link,value){
  const text = link.textContent.toLowerCase()+' '+(window.articleText?.[link.dataset.index] || '')
  return value.trim().toLowerCase().split(/\s+/).every(word=>text.includes(word))
}
function openSearch(){
  dialog.showModal()
  input.focus()
}
$('#search').onclick = openSearch
$('dialog button').onclick = ()=>dialog.close()
document.addEventListener('keydown',e=>{
  if(!dialog.open && !e.target.matches('input,textarea') && e.key.toLowerCase()==='k'){
    e.preventDefault()
    openSearch()
  }
})
input.oninput = ()=>{
  for(const link of dialog.querySelectorAll('a')){
    link.hidden = !matches(link,input.value)
  }
  $('dialog p').hidden = !!$('dialog a:not([hidden])')
}
function filter(){
  const tags = [...document.querySelectorAll('[data-tag]')]
  const active = tags.find(a=>a.hash===location.hash) || tags[0]
  tags.forEach(a=>a.classList.toggle('active',a===active))
  if(!query) return
  for(const card of document.querySelectorAll('[data-category]')){
    card.hidden = (!!active.dataset.tag && card.dataset.category!==active.dataset.tag) || !matches(card,query.value)
  }
  $('.grid').hidden = !$('.card:not([hidden])')
  $('.attachments').hidden = !$('.file-row:not([hidden])')
  const count = document.querySelectorAll('[data-category]:not([hidden])').length
  $('.empty').hidden = count>0
  $('output').textContent = count+' 项'
}
if(query) query.oninput=filter
window.onhashchange=filter
filter()
function theme(mode){
  document.documentElement.classList.toggle('dark',mode==='dark')
  $('#theme').textContent=mode==='dark'?'☾':'☼'
}
theme(localStorage.theme || 'light')
$('#theme').onclick=()=>theme(localStorage.theme=document.documentElement.classList.contains('dark')?'light':'dark')
const article = $('.reader article')
if(article){
  const links = [...document.querySelectorAll('.toc a')]
  const pages = [...article.querySelectorAll('[data-page]')]
  const menu = $('aside details')
  const mobile = matchMedia('(max-width:800px)')
  const key = 'reader:'+location.pathname
  const bookmark = $('.bookmark')
  const resume = $('.resume')
  const saved = new Set(JSON.parse(localStorage.getItem(key+':marks') || '[]'))
  let current
  function showMarks(){
    links.forEach((a,i)=>a.classList.toggle('marked',saved.has(pages[i].dataset.page)))
    const marked = saved.has(current.dataset.page)
    bookmark.setAttribute('aria-pressed',marked)
    bookmark.lastChild.textContent = marked?'已加书签':'书签'
  }
  bookmark.onclick = ()=>{
    const id = current.dataset.page
    if(saved.has(id)) saved.delete(id)
    else saved.add(id)
    localStorage.setItem(key+':marks',JSON.stringify([...saved]))
    showMarks()
  }
  function read(){
    current = pages.find(s=>'#'+s.dataset.page===location.hash) || pages[0]
    const index = pages.indexOf(current)
    pages.forEach((s,i)=>{
      s.hidden = i!==index
      links[i].setAttribute('aria-current',i===index?'page':'false')
    })
    if(index) localStorage.setItem(key,current.dataset.page)
    const last = localStorage.getItem(key)
    resume.hidden = !last || !pages.some(s=>s.dataset.page===last)
    resume.href = '#'+last
    resume.textContent = '继续上次阅读'
    if(!index) resume.after(bookmark)
    else current.querySelector('h2').after(bookmark)
    showMarks()
    menu.open = !mobile.matches
    const toc = $('.toc')
    toc.scrollTop = links[index].offsetTop - toc.clientHeight/2
    if(index || location.hash==='#intro') article.scrollIntoView()
    window.onscroll()
  }
  mobile.onchange = ()=>menu.open = !mobile.matches
  window.addEventListener('hashchange',read)
}
window.onscroll=()=>{
  $('header').classList.toggle('compact',scrollY>35)
  if(article) $('.progress').style.transform = 'scaleX('+scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)+')'
}
if(article) window.dispatchEvent(new Event('hashchange'))
window.onscroll()

const water = $('.hero:not(.book) .water')
if (water && matchMedia('(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)').matches) {
  water.dataset.text = water.textContent
  const halo = document.createElement('div')
  halo.className = 'halo'
  document.body.append(halo)
  let x, y, frame
  function paint() {
    frame = 0
    const rect = water.getBoundingClientRect()
    water.style.setProperty('--x', (x - rect.left) + 'px')
    water.style.setProperty('--y', (y - rect.top) + 'px')
    halo.style.transform = `translate3d(${x - 170}px,${y - 170}px,0)`
    halo.classList.add('lit')
    water.classList.add('lit')
  }
  function update() {
    if (x !== undefined && !frame) frame = requestAnimationFrame(paint)
  }
  function hide() {
    cancelAnimationFrame(frame)
    frame = 0
    x = undefined
    halo.classList.remove('lit')
    water.classList.remove('lit')
  }
  document.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return hide()
    x = e.clientX
    y = e.clientY
    update()
  })
  document.documentElement.addEventListener('pointerleave', hide)
  window.addEventListener('blur', hide)
  window.addEventListener('scroll', update, {passive:true})
  window.addEventListener('resize', update)
}
