import * as Papers from './papers.js';
import { registerDialog } from './dialogs.js';

const $ = (selector) => document.querySelector(selector);
const publications = $('.publications');
let catalogue;
const english = () => document.documentElement.lang === 'en';

function revealEarlierResearch() {
  if (location.hash !== '#earlier-research') return;
  const section = $('#earlier-research')?.closest('details');
  if (!section) return;
  section.open = true;
  section.scrollIntoView({ behavior: 'instant' });
}

window.addEventListener('hashchange', revealEarlierResearch);
window.addEventListener('pageshow', revealEarlierResearch);

export function refreshStudies() {
  if (catalogue) Papers.render(publications, catalogue, english());
  $('#studyClose').setAttribute('aria-label', english() ? 'Close' : '닫기');
}

export async function loadPapers() {
  try {
    catalogue = await Papers.load();
    refreshStudies();
    registerDialog({
      prefix: '#paper/', section: 'research', dialog: $('#study'),
      close: $('#studyClose'), copy: $('#studyCopy'),
      show(id) {
        const paper = catalogue.find((p) => p.id === id);
        if (!paper) return false;
        const text = Papers.body(paper, english(), catalogue);
        text.querySelector('h2').id = 'paperName';
        $('#studyText').replaceChildren(text);
        return true;
      },
    });
    if (['#projects', '#education', '#experience', '#awards', '#about', '#contact'].includes(location.hash)) {
      document.getElementById(location.hash.slice(1)).scrollIntoView({ behavior: 'instant' });
    }
  } catch {
    const retry = document.createElement('button');
    retry.className = 'notice';
    retry.dataset.ko = '연구 목록 다시 불러오기';
    retry.dataset.en = 'Reload research';
    retry.textContent = english() ? retry.dataset.en : retry.dataset.ko;
    retry.onclick = loadPapers;
    publications.replaceChildren(retry);
    if (location.hash.startsWith('#paper/')) $('#research').scrollIntoView({ behavior: 'instant' });
  } finally {
    // Loading publications changes the position of the experience section.
    revealEarlierResearch();
  }
}
