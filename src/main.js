import './style.css';
import { renderNotation } from './pages/notation.js';
import { renderAlgs } from './pages/algs.js';

const ROUTES = {
  '#/notation': { nav: 'notation', title: '记号', render: renderNotation },
  '#/f2l': { nav: 'algs', title: 'F2L', render: () => renderAlgs('f2l') },
  '#/oll': { nav: 'algs', title: 'OLL', render: () => renderAlgs('oll') },
  '#/pll': { nav: 'algs', title: 'PLL', render: () => renderAlgs('pll') }
};

const DEFAULT_ROUTE = '#/notation';
const app = document.getElementById('app');
const nav = document.getElementById('nav');
const subnav = document.getElementById('subnav');
const hint = document.getElementById('route-hint');

function currentRoute() {
  const hash = location.hash || DEFAULT_ROUTE;
  return ROUTES[hash] ? hash : DEFAULT_ROUTE;
}

function markNav(activeNav, hash) {
  nav.querySelectorAll('a[data-nav]').forEach((a) => {
    if (a.dataset.nav === activeNav) {
      a.setAttribute('aria-current', 'page');
    } else {
      a.removeAttribute('aria-current');
    }
  });

  subnav.querySelectorAll('a').forEach((a) => {
    const target = '#/' + a.dataset.group;
    if (target === hash) {
      a.setAttribute('aria-current', 'page');
    } else {
      a.removeAttribute('aria-current');
    }
  });

  subnav.hidden = activeNav !== 'algs';
}

let cleanup = null;

function render() {
  const hash = currentRoute();
  const route = ROUTES[hash];

  if (location.hash !== hash) {
    location.replace(hash);
    return;
  }

  markNav(route.nav, hash);

  if (typeof cleanup === 'function') cleanup();
  cleanup = null;

  app.innerHTML = '';
  const page = route.render();
  app.appendChild(page);

  if (typeof page.__cleanup === 'function') cleanup = page.__cleanup;

  if (hint) hint.textContent = hash;
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', render);
window.addEventListener('DOMContentLoaded', render);
render();
