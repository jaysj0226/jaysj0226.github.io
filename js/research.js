import * as Papers from './papers.js';

const $ = (s) => document.querySelector(s);
let english = false;
// Article links work on first load and with the browser's Back button.
let catalogue, currentPaper;
const studies = $('#study'),
  publications = $('.publications');
function showPaper() {
  if (!catalogue) return;
  const hash = location.hash;
  const selectedPaper = catalogue.find((p) => hash === '#paper/' + p.id);
  if (!selectedPaper) {
    if (studies.open) studies.close();
    if (hash.startsWith('#paper/')) {
      history.replaceState(null, '', '#research');
      $('#research').scrollIntoView({ behavior: 'instant' });
    }
    return;
  }
  currentPaper = selectedPaper;
  const text = Papers.body(currentPaper, english);
  text.querySelector('h2').id = 'paperName';
  $('#studyText').replaceChildren(text);
  $('#studyCopy span').textContent = english ? 'Copy link' : '링크 복사';
  if (!studies.open) studies.showModal();
  studies.scrollTop = 0;
}
function closePaper() {
  if (history.state?.fromResearch) {
    history.back();
    return;
  }
  history.replaceState(null, '', '#research');
  studies.close();
  $('#research').scrollIntoView({ behavior: 'instant' });
}
export function refreshStudies() {
  english = document.documentElement.lang === 'en';
  if (catalogue) Papers.render(publications, catalogue, english);
  $('#studyClose').setAttribute('aria-label', english ? 'Close' : '닫기');
  showPaper();
}
publications.addEventListener('click', (ev) => {
  const link = ev.target.closest('.studyLink');
  if (!link || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
  ev.preventDefault();
  history.pushState({ fromResearch: true }, '', link.hash);
  showPaper();
});
studies.addEventListener('cancel', (ev) => {
  ev.preventDefault();
  closePaper();
});
$('#studyClose').onclick = closePaper;
studies.onclick = (ev) => {
  if (ev.target !== studies) return;
  const r = studies.getBoundingClientRect();
  if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom)
    closePaper();
};
window.addEventListener('hashchange', showPaper);
let copyTimer;
$('#studyCopy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(location.href);
    $('#studyCopy span').textContent = english ? 'Copied' : '복사했어요';
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      $('#studyCopy span').textContent = english ? 'Copy link' : '링크 복사';
    }, 1900);
  } catch {
    window.prompt(english ? 'Copy this link' : '이 링크를 복사하세요', location.href);
  }
};
export async function loadPapers() {
  try {
    catalogue = await Papers.load();
    refreshStudies();
    if (['#projects', '#education', '#experience', '#awards', '#about', '#contact'].includes(location.hash)) {
      document.getElementById(location.hash.slice(1)).scrollIntoView({ behavior: 'instant' });
    }
  } catch {
    const retry = document.createElement('button');
    retry.className = 'notice';
    retry.textContent = english ? 'Reload research' : '연구 목록 다시 불러오기';
    retry.onclick = loadPapers;
    publications.replaceChildren(retry);
  }
}
