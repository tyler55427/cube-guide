import cases from '../core/cases.json';
import { caseTitle, orderedCaseIndices } from '../core/case-order.js';
import { CubeViewer } from '../core/viewer.js';
import { caseSetup } from '../core/moves.js';

// All thumbnails use the detail viewer’s geometry, camera and initial state.
const previews = new WeakMap();

export function renderGallery(group) {
  const gallery = document.createElement('div');
  gallery.className = 'case-gallery';
  const pending = new Set();
  let viewer;
  let frame = 0;

  function drawNext() {
    const image = pending.values().next().value;
    pending.delete(image);
    const row = cases[group][Number(image.dataset.index)];
    viewer ??= new CubeViewer(document.createElement('div'), { preview: true, muteLastLayer: group === 'f2l' });
    viewer.setState(caseSetup(row));
    viewer.renderer.render(viewer.scene, viewer.camera);
    const src = viewer.renderer.domElement.toDataURL('image/png');
    previews.set(row, src);
    image.src = src;
    observer.unobserve(image);
    frame = pending.size ? requestAnimationFrame(drawNext) : 0;
  }

  const observer = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (isIntersecting) pending.add(target);
      else pending.delete(target);
    }
    if (pending.size && !frame) frame = requestAnimationFrame(drawNext);
    if (!pending.size && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  }, {rootMargin: '160px'});

  const rows = cases[group];
  for (const index of orderedCaseIndices(group, rows)) {
    const row = rows[index];
    const link = document.createElement('a');
    link.href = '#/' + group + '/' + (index + 1);
    link.title = caseTitle(group, index, row) + ' · ' + row.group;
    link.setAttribute('aria-label', '查看 ' + link.title + ' 的解法');
    const image = document.createElement('img');
    image.alt = '';
    image.width = 288;
    image.height = 240;
    image.dataset.index = index;
    if (previews.has(row)) image.src = previews.get(row);
    else observer.observe(image);
    link.append(image);
    gallery.append(link);
  }

  gallery.__cleanup = () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    viewer?.dispose();
  };
  return gallery;
}
