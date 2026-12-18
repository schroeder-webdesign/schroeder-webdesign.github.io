const one = selector => document.querySelector(selector)
const all = selector => [...document.querySelectorAll(selector)]
const menuButton = one('#mobile')
function toggleMenu(open) {
  menuButton.setAttribute('aria-expanded', open)
  one('nav').classList.toggle('open', open)
}
menuButton.onclick = () => toggleMenu(menuButton.getAttribute('aria-expanded') !== 'true')
one('nav').onclick = () => toggleMenu(false)
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') toggleMenu(false)
})

if (one('.hero')) {
  const header = one('header')
  const stats = one('.stats')
  const reel = one('.hero-reel')
  const slides = all('.reel-slide')
  const toggle = one('.hero-controls button')
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  let slideIdx = 0
  let paused = motion.matches
  let timer = null

  function nextSlide() {
    slides[slideIdx].classList.remove('active')
    slideIdx = (slideIdx + 1) % slides.length
    void slides[slideIdx].offsetWidth
    slides[slideIdx].classList.add('active')
  }
  function syncPlayback() {
    reel.classList.toggle('paused', paused)
    toggle.textContent = paused ? '▶' : 'Ⅱ'
    toggle.setAttribute('aria-label', paused ? 'Animation abspielen' : 'Animation pausieren')
    clearInterval(timer)
    if (!paused) timer = setInterval(nextSlide, 6500)
  }
  toggle.onclick = () => {
    paused = !paused
    syncPlayback()
  }

  let pending = false
  function updateHero() {
    pending = false
    const top = stats.getBoundingClientRect().top
    header.classList.toggle('scrolled', top <= header.offsetHeight)
    if (motion.matches) reel.style.transform = ''
    else if (top > -64) reel.style.transform = 'translate3d(0,' + Math.max(0, scrollY * .08) + 'px,0)'
  }
  function scheduleUpdate() {
    if (!pending) requestAnimationFrame(updateHero)
    pending = true
  }
  function applyMotionPreference() {
    paused = motion.matches
    syncPlayback()
    updateHero()
  }
  applyMotionPreference()
  motion.addEventListener('change', applyMotionPreference)
  window.addEventListener('scroll', scheduleUpdate, {passive:true})
  window.addEventListener('resize', scheduleUpdate)
  window.addEventListener('pageshow', scheduleUpdate)

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('revealed')
        observer.unobserve(entry.target)
      }
    })
    all('#produkte, #produkte article, #maschinenpark .wrap, #daten, #unternehmen .wrap, .hall').forEach(el => observer.observe(el))
  }

  const gallery = all('.gallery button')
  const filters = all('.filters button')
  filters.forEach((button,i) => button.onclick = () => {
    filters.forEach(b => b.setAttribute('aria-pressed', b === button))
    gallery.forEach(b => b.hidden = i !== 0 && Number(b.dataset.group) !== i)
  })
  const box = one('dialog')
  let collection, current
  function show(step) {
    current = (current + step + collection.length) % collection.length
    const item = collection[current]
    one('dialog img').src = item.querySelector('img').src
    one('dialog img').alt = one('dialog span').textContent = item.getAttribute('aria-label')
  }
  all('.photo').forEach(button => button.onclick = () => {
    collection = button.closest('article') ? gallery : gallery.filter(b => !b.hidden)
    current = collection.findIndex(b => b.querySelector('img').src === button.querySelector('img').src)
    show(0)
    box.showModal()
  })
  box.onclick = e => { if (e.target === box) box.close() }
  one('dialog button').onclick = () => box.close()
  all('dialog div button').forEach((b,i) => b.onclick = () => show(i ? 1 : -1))
  box.onkeydown = e => {
    if (e.key === 'ArrowLeft') show(-1)
    if (e.key === 'ArrowRight') show(1)
  }

  const machines = [
    ['TruLaser 5030 classic','trulaser.webp','TRUMPF TruLaser 5030 classic','Laserleistung|6.000 W','Schneidbereich|3.000 × 1.500 mm','Teilegewicht|bis 630 kg','Oxidfreier Schnitt|Stahl / VA bis 25 mm, Aluminium bis 15 mm'],
    ['TruBend 5320','trubend.webp','TRUMPF TruBend 5320','Presskraft|320 t (3.200 kN)','Biegelänge|4.420 mm','Ständerdurchgang|3.680 mm','Einbauhöhe / Ausladung|615 mm / 420 mm','Geschwindigkeit|25 mm/s Arbeit · 220 mm/s Eilgang'],
    ['Hydraulikpressen','hydraulik.jpg','Ziehen & Pressen','Presskraft|100–630 t','Tischgröße|bis 2.000 × 1.200 mm'],
    ['Exzenterpressen','exzenter_1.gif','Stanzen vom Band','Presskraft|45–315 t','Tischgröße|bis 4.000 × 650 mm','Bandbreite|bis 500 mm'],
    ['CNC-Fräsen & Fügen','haase_cut.jpg','Haase CUT 2000L & Fügetechnik','Arbeitsbereich|1.000 × 580 × 110 mm','Genauigkeit / Vorschub|±0,025 mm · ca. 2.000 mm/min','Außenmaße|1.460 × 920 × 610 mm','Schweißen|Punkt-, Elektro- und Schutzgasschweißen','Nieten|Kalt-, Blind- und Taumelnieten']
  ]
  const list = one('[role=tablist]')
  const panel = one('#daten')
  list.innerHTML = machines.map(([name],i) => `<button role="tab" id="tab${i}" aria-controls="daten">${name}</button>`).join('')
  const tabs = all('[role=tab]')
  function select(i) {
    tabs.forEach((b,j) => {
      b.setAttribute('aria-selected', i === j)
      b.tabIndex = i === j ? 0 : -1
    })
    const [name,file,title,...rows] = machines[i]
    panel.setAttribute('aria-labelledby','tab'+i)
    panel.innerHTML = `<div><img src="assets/${file}" alt="${name}"></div><div><h3>${title}</h3><dl>${rows.map(r=>'<div><dt>'+r.replace('|','</dt><dd>')+'</dd></div>').join('')}</dl></div>`
  }
  tabs.forEach((b,i) => {
    b.onclick = () => select(i)
    b.onkeydown = e => {
      const next = {ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:tabs.length-1}[e.key]
      if (next === undefined) return
      e.preventDefault()
      const target = tabs[(next+tabs.length)%tabs.length]
      target.click()
      target.focus()
    }
  })
  select(0)
  one('form').onsubmit = e => {
    e.preventDefault()
    const {person,email,topic,message} = e.target.elements
    const recipient = topic.selectedIndex === 2 ? 'metallthomae@aol.com' : 'anfragen.metallthomae@gmail.com'
    const body = [message.value,'',person.value,email.value].join('\r\n')
    location.href = 'mailto:'+recipient+'?subject='+encodeURIComponent(topic.value)+'&body='+encodeURIComponent(body)
  }
}
