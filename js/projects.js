import { cover } from './covers.js';

export function initProjects() {
  const dialog = document.querySelector('#project');
  const cards = document.querySelectorAll('#cards .work');
  const filters = document.querySelectorAll('[data-filter]');

  for (const card of cards) {
    const button = card.querySelector('button');
    const repo = card.dataset.repo;
    cover(card.querySelector('canvas'), repo);
    button.onclick = () => {
      const details = card.querySelector('template').content.cloneNode(true);
      if (document.documentElement.lang === 'en') {
        for (const line of details.querySelectorAll('[data-en]')) line.textContent = line.dataset.en;
      }
      dialog.querySelector('#projectName').textContent = button.textContent;
      dialog.querySelector('.tags').replaceWith(card.querySelector('.tags').cloneNode(true));
      dialog.querySelector('#details').replaceChildren(details);
      dialog.querySelector('#source').href = 'https://github.com/jaysj0226/' + encodeURIComponent(repo);
      cover(dialog.querySelector('#fullArt'), repo);
      dialog.showModal();
      dialog.scrollTop = 0;
    };
  }

  for (const button of filters) {
    button.onclick = () => {
      const filter = button.dataset.filter;
      for (const option of filters) option.setAttribute('aria-pressed', option === button);
      for (const card of cards) {
        card.hidden = filter !== 'all' && !card.dataset.categories.split(' ').includes(filter);
      }
    };
  }

  dialog.querySelector('#closeBtn').onclick = () => dialog.close();
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (
      event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom
    )
      dialog.close();
  });
}
