import { icons } from './icons.js';
import { landscape } from './landscape.js';
import { initProjects } from './projects.js';
import { loadPapers, refreshStudies } from './research.js';

const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
let night = false;

function remember(key, value) {
  try {
    localStorage.setItem('sunjae-' + key, value);
  } catch {}
}
function restore(key) {
  try {
    return localStorage.getItem('sunjae-' + key);
  } catch {}
}

const menuButton = $('#menuBtn');
function setMenu(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  $('#menuBtn use').setAttribute('href', open ? '#close' : '#menuIcon');
}
menuButton.onclick = () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true');
$('#navLinks').onclick = () => setMenu(false);
document.addEventListener('click', (ev) => {
  if (!ev.target.closest('nav')) setMenu(false);
});
document.addEventListener('focusin', (ev) => {
  if (!ev.target.closest('nav')) setMenu(false);
});
document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menuButton.focus();
  }
});
matchMedia('(max-width:880px)').addEventListener?.('change', () => setMenu(false));

function language(lang) {
  const english = lang === 'en';
  document.documentElement.lang = lang;
  $$('[data-en]').forEach((el) => {
    el.dataset.ko ??= el.textContent;
    el.textContent = english ? el.dataset.en : el.dataset.ko;
  });
  $$('[data-lang]').forEach((el) => el.setAttribute('aria-pressed', lang === el.dataset.lang));
  $('#theme').setAttribute('aria-label', english ? 'Night mode' : '야간 모드');
  menuButton.setAttribute('aria-label', english ? 'Menu' : '메뉴');
  $('#closeBtn').setAttribute('aria-label', english ? 'Close' : '닫기');
  refreshStudies();
}
$$('[data-lang]').forEach(
  (el) =>
    (el.onclick = () => {
      language(el.dataset.lang);
      remember('lang', el.dataset.lang);
      landscape();
    }),
);

function theme(isNight) {
  night = isNight;
  document.documentElement.toggleAttribute('data-night', night);
  document.querySelector('meta[name="theme-color"]').content = night ? '#132049' : '#8ad2ff';
  $('#theme').setAttribute('aria-pressed', night);
  $('#theme use').setAttribute('href', night ? '#sun' : '#moon');
  landscape();
}
$('#theme').onclick = () => {
  theme(!night);
  remember('theme', night ? 'night' : 'day');
};

icons();
initProjects();
language(restore('lang') === 'en' ? 'en' : 'ko');
theme(restore('theme') === 'night');
loadPapers();
