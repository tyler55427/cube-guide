import './style.css';
import cases from './core/cases.json';
import { renderNotation } from './pages/notation.js';
import { renderGallery } from './pages/gallery.js';
import { renderAlgs } from './pages/algs.js';

const app = document.querySelector('#app');
const nav = document.querySelector('#navigation');
const groups = nav.querySelector('.groups');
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
  const index = Number(match?.[2]) - 1;
  const row = cases[group]?.[index];
  const gallery = group && !row ? group : null;

  if (previousGallery) galleryScroll.set(previousGallery, window.scrollY);
  page?.__cleanup?.();

  if (row) page = renderAlgs(group, index);
  else if (gallery) page = renderGallery(group);
  else page = renderNotation();
  app.replaceChildren(page);
  previousGallery = gallery;
  window.scrollTo(0, galleryScroll.get(gallery) || 0);

  groups.hidden = !group;
  nav.querySelector('[data-nav="algs"]').classList.toggle('active', Boolean(group));
  markCurrent(nav.querySelector('[data-nav="notation"]'), !group);
  for (const link of groups.querySelectorAll('a')) {
    markCurrent(link, link.dataset.group === group);
  }
  document.title = (row?.name || group?.toUpperCase() || '记号指南') + ' · 魔方图解';
}
window.addEventListener('hashchange', render);
render();
