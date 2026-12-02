import { stageMarkup, mountViewer } from '../core/stage.js';

export function renderNotation() {
  const page = document.createElement('div');
  page.className = 'notation-page';
  page.innerHTML = stageMarkup();
  const viewer = mountViewer(page, { labels: true });
  page.__cleanup = () => viewer.dispose();
  return page;
}
