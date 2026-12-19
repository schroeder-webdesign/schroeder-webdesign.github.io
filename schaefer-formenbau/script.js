const one = s => document.querySelector(s)
const all = s => [...document.querySelectorAll(s)]
const menu = one('nav')
const toggle = one('.toggle')
function setMenu(open) {
  menu.classList.toggle('open', open)
  toggle.setAttribute('aria-expanded', open)
}
toggle.onclick = () => setMenu(!menu.classList.contains('open'))
document.addEventListener('click', e => {
  if (!toggle.contains(e.target)) setMenu(false)
})
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false)
    toggle.focus()
  }
})
function switcher(selector, change) {
  const buttons = all(selector + ' button')
  buttons.forEach((button, i) => button.onclick = () => {
    buttons.forEach(b => b.setAttribute('aria-pressed', b === button))
    change(i)
  })
}
switcher('.tabs', i => all('.panel').forEach((p,n) => p.hidden = n !== i))
all('[data-step]').forEach(a => a.onclick = () => all('.tabs button')[a.dataset.step].click())
switcher('.filters', i => all('.gallery button').forEach(b => b.hidden = !!i && +b.dataset.cat !== i))

const dialog = one('dialog')
if (dialog) {
  const [close, prev, next] = all('dialog button')
  let items, index
  function show(delta) {
    index = (index + delta + items.length) % items.length
    const item = items[index]
    const pic = one('dialog img')
    pic.src = item.querySelector('img')?.src || 'assets/iso9001_2026.jpg'
    pic.alt = item.getAttribute('aria-label')?.replace(/ vergrößern$/, '') || 'DIN EN ISO 9001:2015'
    one('dialog span').textContent = pic.alt
    prev.hidden = next.hidden = items.length === 1
  }
  all('[data-pic]').forEach(item => item.onclick = () => {
    const area = item.closest('.gallery,.mosaic,.cards,.route')
    items = area ? [...area.querySelectorAll('[data-pic]:not([hidden])')] : [item]
    index = items.indexOf(item)
    show(0)
    dialog.showModal()
  })
  prev.onclick = () => show(-1)
  next.onclick = () => show(1)
  close.onclick = () => dialog.close()
  dialog.onclick = e => { if (e.target === dialog) dialog.close() }
  dialog.onkeydown = e => {
    if (e.key === 'ArrowRight') show(1)
    if (e.key === 'ArrowLeft') show(-1)
  }
  one('form').onsubmit = e => {
    e.preventDefault()
    const body = [...new FormData(e.target)].filter(([,v]) => v.trim()).map(([k,v]) => k + ': ' + v).join('\r\n')
    one('output').textContent = 'Kein E-Mail-Programm geöffnet? Schreiben Sie direkt an info@schaefer-formenbau.de.'
    location.href = e.target.action + '?subject=Projektanfrage&body=' + encodeURIComponent(body)
  }
}

