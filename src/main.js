import './style.css';
import cases from './core/cases.json';
import { caseIndexForRoute, caseTitle } from './core/case-order.js';
import { exportCatalogue } from './core/custom-formulas.js';
import { renderNotation } from './pages/notation.js';
import { renderGallery } from './pages/gallery.js';
import { renderAlgs } from './pages/algs.js';

const app = document.querySelector('#app');
const nav = document.querySelector('#navigation');
const groups = nav.querySelector('.groups');
let catalogueToolbar;
if (import.meta.env.DEV) {
  catalogueToolbar = document.createElement('div');
  catalogueToolbar.className = 'catalogue-toolbar';
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'export-catalogue';
  button.textContent = '导出待发布公式库';
  const status = document.createElement('p');
  status.className = 'form-error';
  status.setAttribute('role', 'alert');
  button.onclick = () => {
    status.textContent = '';
    try { exportCatalogue(); } catch {
      status.textContent = '导出失败，请检查本地存储和下载权限。';
    }
  };
  catalogueToolbar.append(button, status);
}
const galleryScroll = new Map();
const menu = document.querySelector('.menu-toggle');
let previousGallery;
let page;

function markCurrent(link, current) {
  if (current) link.setAttribute('aria-current', 'page');
  else link.removeAttribute('aria-current');
}

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}

menu.onclick = () => setMenu(menu.getAttribute('aria-expanded') === 'false');
nav.addEventListener('click', event => {
  if (event.target.closest('a') && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});

function render() {
  const match = /^#\/(f2l|oll|pll)(?:\/([1-9]\d*))?$/.exec(location.hash);
  const group = match?.[1];
  const requestedIndex = Number(match?.[2]) - 1;
  const index = caseIndexForRoute(group, requestedIndex);
  if (index !== requestedIndex && match?.[2]) {
    history.replaceState(history.state, '', '#/' + group + '/' + (index + 1));
  }
  const row = cases[group]?.[index];
  const gallery = group && !row ? group : null;

  if (previousGallery) galleryScroll.set(previousGallery, window.scrollY);
  page?.__cleanup?.();

  if (row) page = renderAlgs(group, index);
  else if (gallery) page = renderGallery(group);
  else page = renderNotation();
  app.replaceChildren(page);
  if (gallery && catalogueToolbar) app.prepend(catalogueToolbar);
  previousGallery = gallery;
  window.scrollTo(0, galleryScroll.get(gallery) || 0);

  groups.hidden = !group;
  nav.querySelector('[data-nav="algs"]').classList.toggle('active', Boolean(group));
  markCurrent(nav.querySelector('[data-nav="notation"]'), !group);
  for (const link of groups.querySelectorAll('a')) {
    markCurrent(link, link.dataset.group === group);
  }
  const title = row ? caseTitle(group, index, row) : group?.toUpperCase() || '记号指南';
  document.title = title + ' · 魔方图解';
}
window.addEventListener('hashchange', render);
render();
