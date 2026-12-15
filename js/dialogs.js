// A project can link to a paper or the reverse. Only one modal is open at a time.
const registry = new Map();
let current;
const english = () => document.documentElement.lang === 'en';

function followHash() {
  const hash = location.hash;
  const route = [...registry.values()].find((entry) => hash.startsWith(entry.prefix));
  if (current && current !== route) {
    current.dialog.close();
    current = undefined;
  }
  if (!route) return;
  const id = hash.slice(route.prefix.length);
  if (!route.show(id)) {
    if (route.dialog.open) route.dialog.close();
    history.replaceState(null, '', '#' + route.section);
    document.getElementById(route.section).scrollIntoView({ behavior: 'instant' });
    current = undefined;
    return;
  }
  current = route;
  if (!route.dialog.open) route.dialog.showModal();
  route.dialog.scrollTop = 0;
}

window.addEventListener('hashchange', followHash);
document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (!/^#(project|paper)\//.test(link.hash)) return;
  event.preventDefault();
  if (location.hash !== link.hash) history.pushState({ fromPortfolio: true }, '', link.hash);
  followHash();
});

export function registerDialog({ prefix, section, dialog, close, copy, show }) {
  const route = { prefix, section, dialog, show };
  registry.set(prefix, route);
  function dismiss() {
    if (history.state?.fromPortfolio) {
      history.back();
      return;
    }
    history.replaceState(null, '', '#' + section);
    followHash();
    document.getElementById(section).scrollIntoView({ behavior: 'instant' });
  }
  close.onclick = dismiss;
  dialog.oncancel = (event) => {
    event.preventDefault();
    dismiss();
  };
  dialog.onclick = (event) => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dismiss();
  };
  const label = copy.querySelector('span');
  const reset = () => { label.textContent = english() ? 'Copy link' : '링크 복사'; };
  let timer;
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      label.textContent = english() ? 'Copied' : '복사했습니다';
      clearTimeout(timer);
      timer = setTimeout(reset, 1800);
    } catch {
      window.prompt(english() ? 'Copy this link' : '이 링크를 복사하세요', location.href);
    }
  };
  dialog.addEventListener('close', reset);
  if (location.hash.startsWith(prefix)) followHash();
}
