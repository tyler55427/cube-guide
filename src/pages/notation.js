import { stageMarkup, mountViewer } from '../core/stage.js';

const slices = [
  ['M', '沿左右轴转动中层，与 L 同向'],
  ['E', '沿上下轴转动中层，与 D 同向'],
  ['S', '沿前后轴转动中层，与 F 同向']
];

export function renderNotation() {
  const page = document.createElement('div');
  page.className = 'notation-page';
  page.innerHTML = stageMarkup();
  const viewer = mountViewer(page, { labels: true });
  const controls = document.createElement('div');
  controls.className = 'slice-controls';
  controls.setAttribute('role', 'group');
  controls.setAttribute('aria-label', '中层转动');
  controls.innerHTML = '<span>中层转动</span>';
  const status = document.createElement('span');
  status.className = 'slice-description';
  status.setAttribute('role', 'status');
  const buttons = slices.map(([move, description]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = move;
    button.title = description;
    button.setAttribute('aria-label', move + '：' + description);
    button.onclick = async () => {
      viewer.setState();
      status.textContent = move + ' · ' + description;
      for (const control of buttons) control.disabled = true;
      await viewer.animate(move);
      for (const control of buttons) control.disabled = false;
    };
    controls.append(button);
    return button;
  });
  controls.append(status);
  page.querySelector('.viewerfoot').before(controls);
  page.__cleanup = () => viewer.dispose();
  return page;
}
