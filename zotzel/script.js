const $ = selector => document.querySelector(selector);
const menu = $('#menu');
const nav = $('#nav');

function toggleMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.onclick = () => toggleMenu(!nav.classList.contains('open'));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});

const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const slide = $('#slide');
const images = ['#feld1', '#feld0', '#feld2', '#feld3'].map(id => $(id + ' img'));
let current = 0;
function changeSlide(direction) {
  current = (current + direction + images.length) % images.length;
  slide.src = images[current].src;
  slide.alt = images[current].alt;
  $('.controls b').textContent = String(current + 1).padStart(2, '0');
  if (motion.matches) slide.animate([{opacity: .45}, {opacity: 1}], {duration: 350});
}
$('#prev').onclick = () => changeSlide(-1);
$('#next').onclick = () => changeSlide(1);

if ('IntersectionObserver' in window) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.remove('pending');
        reveal.unobserve(entry.target);
      }
    }
  }, {rootMargin:'120px 0px 120px 0px', threshold: 0.01});
  document.querySelectorAll('.reveal').forEach(item => {
    if (item.getBoundingClientRect().top >= innerHeight * 0.95) {
      item.classList.add('pending');
      reveal.observe(item);
    }
  });
}

const desktop = matchMedia('(min-width: 900px)');
const header = $('header');
const frame = $('.hero-frame');
const facts = $('.hero-facts');
const progress = $('.progress');
const links = [...nav.querySelectorAll('a')];
const sections = links.map(link => $(link.hash));
const deck = $('.deck');
const directory = [...document.querySelectorAll('.directory a')];
const cards = directory.map(link => $(link.hash));
const range = $('#geschossfangbau');
const rangeImg = $('.range img');
const buildingImg = $('.building');
const rows = [...range.querySelectorAll('dl > div')];
const clamp = value => Math.max(0, Math.min(1, value));
const smooth = t => t * t * (3 - 2 * t);

// Natural anchor scrolling handles #feld0–#feld3 cleanly.

let queued = false;
let selectedCard = -1;
function update() {
  queued = false;
  const limit = document.documentElement.scrollHeight - innerHeight;
  const bounds = sections.map(section => section.getBoundingClientRect());

  progress.style.transform = `scaleX(${clamp(scrollY / Math.max(1, limit))})`;
  const marker = innerHeight * .4;
  links.forEach((link, i) => {
    link.classList.toggle('active', bounds[i].top <= marker && bounds[i].bottom > marker);
  });

  let activeCard = 0;
  cards.forEach((card, i) => {
    if (card.getBoundingClientRect().top <= innerHeight * .45) activeCard = i;
  });
  if (selectedCard !== activeCard) {
    directory[selectedCard]?.classList.remove('active');
    directory[selectedCard]?.removeAttribute('aria-current');
    directory[activeCard].classList.add('active');
    directory[activeCard].setAttribute('aria-current', 'location');
    selectedCard = activeCard;
  }
}
function schedule() {
  if (!queued) requestAnimationFrame(update);
  queued = true;
}
window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('resize',schedule);
motion.addEventListener('change',schedule);
document.fonts.ready.then(schedule);
window.addEventListener('load',schedule);
update();

const form = $('form');
const {person,email,bereich,nachricht} = form.elements;
document.querySelectorAll('[data-field][href="#anfrage"]').forEach(link => {
  link.onclick = () => { bereich.selectedIndex = Number(link.dataset.field) + 1; };
});
nachricht.oninput = () => nachricht.setCustomValidity(nachricht.value.trim() ? '' : 'Bitte beschreiben Sie Ihr Vorhaben.');
form.onsubmit = event => {
  event.preventDefault();
  const subject = 'Projektanfrage – ' + bereich.selectedOptions[0].text;
  const body = [nachricht.value.trim(), '', person.value.trim(), email.value].join('\r\n');
  $('form small').textContent = 'Bitte senden Sie den Entwurf in Ihrem E-Mail-Programm ab. Falls es sich nicht öffnet, schreiben Sie an ' + bereich.value + '.';
  location.href = 'mailto:' + bereich.value + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
};

// Projektgalerie Filter & Lightbox
const filterBtns = [...document.querySelectorAll('.filter-btn')];
const projectCards = [...document.querySelectorAll('.project-card')];
filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const cat = btn.dataset.cat;
    filterBtns.forEach(b => b.classList.toggle('active', b === btn));
    projectCards.forEach(card => {
      card.classList.toggle('hidden', cat !== 'alle' && card.dataset.cat !== cat);
    });
  });
});
const lb = $('#lightbox');
const lbImg = $('#lb-img');
const lbCap = $('#lb-cap');
if (lb) {
  projectCards.forEach(card => {
    card.addEventListener('click', () => {
      const img = card.querySelector('img');
      lbImg.src = img.src;
      lbImg.alt = img.alt;
      lbCap.textContent = card.querySelector('figcaption').textContent;
      lb.showModal();
    });
  });
  $('#lb-close').addEventListener('click', () => lb.close());
  lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
}
