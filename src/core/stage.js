import { CubeViewer } from './viewer.js';

export const icons = {
  reset:'<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/>',
  orbit:'<ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-32 12 12)"/><circle cx="12" cy="12" r="6"/>',
  play:'<path d="m8 5 11 7-11 7Z" fill="currentColor" stroke="none"/>',
  cube:'<path d="m12 2 9 5v10l-9 5-9-5V7Zm-9 5 9 5 9-5M12 12v10"/>',
  layers:'<path d="m12 3 10 5-10 5L2 8Zm-9 10 9 5 9-5M3 17l9 5 9-5"/>',
  axis:'<path d="M10 14V3m0 11 10 5m-10-5-7 5M7 6l3-3 3 3"/>'
};
export const icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>';
export function stageMarkup() {
  return `<section class="viewer-card"><div class="panelhead"><h2>${icon('cube')}三维视图</h2><span class="model">3 × 3 × 3</span></div>
    <div class="stage"><div class="shadow"></div><div class="viewport"></div></div>
    <div class="viewerfoot"><span>${icon('orbit')}拖拽观察 · 滚轮缩放</span><button class="reset">${icon('reset')}重置视角</button></div></section>`;
}
export function mountViewer(page, options) {
  const viewer = new CubeViewer(page.querySelector('.viewport'), options);
  page.querySelector('.reset').onclick = () => viewer.resetView();
  return viewer;
}
