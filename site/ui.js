const $ = selector => document.querySelector(selector)
const dialog = $('dialog')
const input = $('input')
function openSearch(){
  dialog.showModal()
  input.focus()
}
$('#search').onclick = openSearch
$('dialog button').onclick = ()=>dialog.close()
document.addEventListener('keydown',e=>{
  if(!dialog.open && e.key.toLowerCase()==='k'){
    e.preventDefault()
    openSearch()
  }
})
input.oninput = ()=>{
  for(const link of dialog.querySelectorAll('a')){
    link.hidden = !(link.textContent+link.dataset.summary).toLowerCase().includes(input.value.trim().toLowerCase())
  }
  $('dialog p').hidden = !!$('dialog a:not([hidden])')
}
function filter(){
  const tags = [...document.querySelectorAll('[data-tag]')]
  const active = tags.find(a=>a.hash===location.hash) || tags[0]
  tags.forEach(a=>a.classList.toggle('active',a===active))
  for(const card of document.querySelectorAll('.card')){
    card.hidden = !!active.dataset.tag && card.dataset.category!==active.dataset.tag
  }
}
window.onhashchange=filter
filter()
function theme(mode){
  document.documentElement.classList.toggle('dark',mode==='dark')
  $('#theme').textContent=mode==='dark'?'☾':'☼'
}
theme(localStorage.theme || 'light')
$('#theme').onclick=()=>theme(localStorage.theme=document.documentElement.classList.contains('dark')?'light':'dark')
window.onscroll=()=>$('header').classList.toggle('compact',scrollY>35)
window.onscroll()
