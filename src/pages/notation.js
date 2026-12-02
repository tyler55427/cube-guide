import { CubeViewer } from '../core/viewer.js';

export function renderNotation() {
  const page = document.createElement('div');

  const head = document.createElement('div');
  head.className = 'page-head';
  head.innerHTML = `
    <h1>记号</h1>
    <p>先看清楚这个魔方：拖拽旋转，从任意角度观察它。</p>
  `;

  const stage = document.createElement('div');
  stage.className = 'stage';

  const hint = document.createElement('div');
  hint.className = 'stage-hint';
  hint.textContent = '拖动旋转 · 滚轮缩放';

  const reset = document.createElement('button');
  reset.className = 'stage-btn';
  reset.type = 'button';
  reset.textContent = '重置视角';

  stage.append(hint, reset);

  const caption = document.createElement('p');
  caption.className = 'stage-caption';
  caption.textContent = 'R / L / U / D / F / B 六个操作的演示，下一步接在这里。';

  page.append(head, stage, caption);

  const viewer = new CubeViewer(stage);
  reset.addEventListener('click', () => viewer.resetView());

  page.__cleanup = () => viewer.dispose();
  return page;
}
