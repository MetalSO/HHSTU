const water = document.querySelector('.hero:not(.book) .water')
if (
  document.querySelector('.hero:not(.book)') &&
  matchMedia('(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)')
    .matches
) {
  if (water) water.dataset.text = water.textContent
  const halo = document.createElement('div')
  halo.className = 'halo'
  document.body.append(halo)
  let x, y, frame
  function paint() {
    frame = 0
    if (water) {
      const rect = water.getBoundingClientRect()
      water.style.setProperty('--x', x - rect.left + 'px')
      water.style.setProperty('--y', y - rect.top + 'px')
    }
    halo.style.transform = `translate3d(${x - 170}px,${y - 170}px,0)`
    halo.classList.add('lit')
    water?.classList.add('lit')
  }
  function update() {
    if (x !== undefined && !frame) frame = requestAnimationFrame(paint)
  }
  function hide() {
    cancelAnimationFrame(frame)
    frame = 0
    x = undefined
    halo.classList.remove('lit')
    water?.classList.remove('lit')
  }
  document.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return hide()
    x = e.clientX
    y = e.clientY
    update()
  })
  document.documentElement.addEventListener('pointerleave', hide)
  window.addEventListener('blur', hide)
  window.addEventListener('scroll', update, { passive: true })
  window.addEventListener('resize', update)
}
