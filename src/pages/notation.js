export function renderNotation() {
  const page = document.createElement('div');

  const head = document.createElement('div');
  head.className = 'page-head';
  head.innerHTML = `
    <h1>记号</h1>
    <p>拖拽旋转魔方，点按钮看 R L U D F B 分别对应哪一层的什么方向，以及 x y z 三个整体转动。</p>
  `;

  const box = document.createElement('div');
  box.className = 'placeholder';
  box.innerHTML = `
    <h2>3D 魔方待接入</h2>
    <p>M1 只搭了骨架。下一步（M2）用 three.js 渲染可拖拽的魔方。</p>
  `;

  page.append(head, box);
  return page;
}
