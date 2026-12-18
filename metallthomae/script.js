const one = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const toggle = one('#toggle');
function menu(open) {
  one('#menu').classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
}
toggle.onclick = () => menu(toggle.getAttribute('aria-expanded') !== 'true');
one('header').addEventListener('click', event => {
  if (event.target.closest('a')) menu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && one('#menu').classList.contains('open')) {
    menu(false);
    toggle.focus();
  }
});
const links = all('nav a, .sticky a').filter(a => one(a.hash));
function update() {
  const range = document.documentElement.scrollHeight - innerHeight;
  one('#progress').style.transform = 'scaleX(' + (range ? scrollY / range : 0) + ')';
  for (const a of links) {
    const rect = one(a.hash).getBoundingClientRect();
    a.classList.toggle('active', rect.top <= 180 && rect.bottom > 140);
  }
}
window.addEventListener('scroll', update, {passive:true});
window.addEventListener('resize', () => { menu(false); update(); });
update();

if (one('.hero')) {
  const machines = [
    ['trulaser', 'TRUMPF TruLaser 5030 classic'],
    ['trubend', 'TRUMPF TruBend 5320'],
    ['laser_cut', 'CNC-Laserschneiden']
  ];
  let slide = 0;
  all('figcaption button').forEach((button, i) => button.onclick = () => {
    slide = (slide + (i ? 1 : -1) + machines.length) % machines.length;
    const [file, title] = machines[slide];
    one('#machine').src = 'assets/' + file + '.webp';
    one('#machine').alt = one('figcaption span').textContent = title;
    one('figcaption b').textContent = '0' + (slide + 1) + ' / 03';
  });

  const filters = all('.filters button');
  const photos = all('.grid button');
  filters.forEach((button, i) => button.onclick = () => {
    filters.forEach(item => item.setAttribute('aria-pressed', String(button === item)));
    photos.forEach(item => item.hidden = !!i && Number(item.dataset.group) !== i);
    update();
  });
  const dialog = one('dialog');
  let current;
  function show(photo) {
    current = photo;
    one('dialog img').src = photo.dataset.file;
    one('dialog img').alt = one('dialog strong').textContent = photo.querySelector('img').alt;
    if (!dialog.open) dialog.showModal();
  }
  function step(direction) {
    const visible = photos.filter(item => !item.hidden);
    show(visible[(visible.indexOf(current) + direction + visible.length) % visible.length]);
  }
  photos.forEach(item => item.onclick = () => show(item));
  one('dialog > button').onclick = () => dialog.close();
  all('dialog div button').forEach((button,i) => button.onclick = () => step(i ? 1 : -1));
  dialog.onkeydown = event => {
    if (event.key === 'ArrowLeft') step(-1);
    if (event.key === 'ArrowRight') step(1);
  };

  one('form').onsubmit = event => {
    event.preventDefault();
    const {person,email,topic,message} = event.currentTarget.elements;
    const to = topic.selectedIndex ? 'metallthomae@aol.com' : 'anfragen.metallthomae@gmail.com';
    const body = [message.value, '', person.value, email.value].join('\r\n');
    location.href = 'mailto:' + to + '?subject=' + encodeURIComponent(topic.value) + '&body=' + encodeURIComponent(body);
  };
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('enter');
      observer.unobserve(entry.target);
    }));
    all('article, .pair, .team, .grid').forEach(item => observer.observe(item));
  }
}
