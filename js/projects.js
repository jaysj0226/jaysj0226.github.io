import { cover } from './covers.js';
import { registerDialog } from './dialogs.js';

export function initProjects() {
  const dialog = document.querySelector('#project');
  dialog.addEventListener('close', () => dialog.querySelector('video')?.pause());
  const cards = [...document.querySelectorAll('#cards .work')];
  const more = document.querySelector('#moreProjects');
  const filters = document.querySelector('#projectFilters');
  const buttons = filters.querySelectorAll('[data-filter]');
  const featured = new Set(cards.filter((card) => !card.hidden));
  const byHash = new Map();
  let expanded = false;
  for (const card of cards) {
    cover(card.querySelector('canvas'), card.dataset.repo);
    byHash.set(card.querySelector('h3 a').hash, card);
  }

  function filter(category) {
    for (const button of buttons) button.setAttribute('aria-pressed', category === button.dataset.filter);
    for (const card of cards) {
      card.hidden = expanded ? category !== 'all' && !card.dataset.categories.split(' ').includes(category)
        : !featured.has(card);
    }
  }
  function expand(open) {
    expanded = open;
    more.setAttribute('aria-expanded', String(open));
    more.children[0].hidden = open;
    more.children[1].hidden = !open;
    filters.hidden = !open;
    filter('all');
  }
  more.hidden = cards.length === featured.size;
  more.onclick = () => expand(!expanded);
  for (const button of buttons) button.onclick = () => filter(button.dataset.filter);

  registerDialog({
    prefix: '#project/', section: 'projects', dialog,
    close: document.querySelector('#closeBtn'), copy: document.querySelector('#projectCopy'),
    show(id) {
      const card = byHash.get('#project/' + id);
      if (!card) return false;
      if (card.hidden) expand(true);
      const content = card.querySelector('template').content.cloneNode(true);
      if (document.documentElement.lang === 'en') {
        for (const el of content.querySelectorAll('[data-en]')) el.textContent = el.dataset.en;
      }
      dialog.querySelector('#details').replaceChildren(content);
      return true;
    },
  });
}
