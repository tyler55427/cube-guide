const GROUPS = {
  f2l: {
    label: 'F2L',
    hint: '前两层：角块与棱块配对插入，41 种情况'
  },
  oll: {
    label: 'OLL',
    hint: '顶层朝向：把顶面翻成同一个颜色，57 种情况'
  },
  pll: {
    label: 'PLL',
    hint: '顶层排列：把顶层块排回正确位置，21 种情况'
  }
};

export function renderAlgs(group) {
  const meta = GROUPS[group] || GROUPS.oll;

  const page = document.createElement('div');

  const head = document.createElement('div');
  head.className = 'page-head';
  head.innerHTML = `
    <h1>公式</h1>
    <p>${meta.hint}</p>
  `;

  const tabs = document.createElement('div');
  tabs.className = 'subtabs';
  tabs.innerHTML = Object.entries(GROUPS)
    .map(([key, g]) => {
      const current = key === group ? ' aria-current="page"' : '';
      return `<a href="#/${key}"${current}>${g.label}</a>`;
    })
    .join('');

  const box = document.createElement('div');
  box.className = 'placeholder';
  box.innerHTML = `
    <h2>${meta.label} 情况列表待接入</h2>
    <p>M1 只搭了骨架。后续会在这里显示每个情况的缩略图和对应的 3D 演示。</p>
  `;

  page.append(head, tabs, box);
  return page;
}
