import cases from '../core/cases.json';
import { caseTitle } from '../core/case-order.js';
import { solutionKey, readSolutions, deleteSolution, publishedSolutions } from '../core/custom-formulas.js';
import { openFormulaEditor } from './formula-editor.js';
import { stageMarkup, mountViewer, icon } from '../core/stage.js';
import { inverse, caseSetup } from '../core/moves.js';

const stages = {
  f2l:['前两层','观察底层角块和对应的中层棱块，跟随公式将它们配对入槽。'],
  oll:['顶层朝向','观察顶面和侧面上排的顶色贴片，跟随公式统一顶层朝向。'],
  pll:['顶层排列','对照侧面中心块，观察顶层角块和棱块如何归位。']
};
export function renderAlgs(group, caseIndex) {
  const row = cases[group][caseIndex];
  const title = caseTitle(group, caseIndex, row);
  const key = solutionKey(group, caseIndex);
  const base = publishedSolutions(group, row);

  const page = document.createElement('div');
  page.innerHTML=`<div class="page-head"><a class="gallery-return" href="#/${group}">返回 ${group.toUpperCase()} 局面</a><h1></h1></div>
    <div class="workbench">${stageMarkup()}<section class="panel"><div class="panelhead"><h2>${icon('layers')}公式练习</h2></div>
    <div class="controls">
    <p class="guide">${row.clue || stages[group][1]}</p><div class="solution-head"><h3>对应解法</h3><div class="variants"></div></div>
    <div class="tokens" aria-label="公式步骤"></div><p class="progress" aria-live="polite"></p>
    <div class="steps"><button class="prev">上一步</button><button class="next">下一步</button><button class="restart">回到起点</button></div><button class="primary play"></button>
    ${import.meta.env.DEV ? `
      <div class="formula-actions">
        <button class="add-solution">添加解法</button>
        <button class="edit-solution">修改解法</button>
        <button class="rename-solution">重命名</button>
        <button class="delete-solution">删除解法</button>
      </div>
      <p class="form-error" role="alert"></p>` : ''}
    </div></section></div>`;
  const viewer = mountViewer(page, { muteLastLayer: group === 'f2l' });
  const el=selector=>page.querySelector(selector);
  el('h1').textContent = title + ' · ' + row.group;
  const setup = caseSetup(row);
  let solutions, editor;
  let tokens, index=0, selected=0, generation=0, busy=false, playing=false;
  function paint(){
    el('.progress').textContent=index===0?'初始局面 · 共 '+tokens.length+' 步':`第 ${index} / ${tokens.length} 步 · ${index===tokens.length?'本组解法完成':tokens[index-1]}`;
    el('.tokens').innerHTML=tokens.map((t,i)=>`<span class="${i+1===index?'current':i<index?'past':''}">${t}</span>`).join('');
    el('.prev').disabled=busy||playing||index===0;
    el('.next').disabled=busy||playing||index===tokens.length;
    el('.play').disabled=busy&&!playing;
    el('.play').innerHTML=playing?'暂停':icon('play')+(index===tokens.length?'重新播放':'播放解法');
    const empty = tokens.length === 0;
    el('.tokens').hidden = empty;
    el('.steps').hidden = empty;
    el('.play').hidden = empty;
    if (empty) el('.progress').textContent = '这个局面暂无解法。';
  }
  function reset(){
    generation++;busy=false;playing=false;index=0;
    viewer.setState(setup);
    paint();
  }
  function choose(solution){
    selected=solution;
    tokens=solutions[selected]?.formula.split(' ') ?? [];
    el('.variants').replaceChildren(...solutions.map((item, i) => {
      const button = document.createElement('button');
      button.textContent = item.label;
      button.setAttribute('aria-pressed', String(i === selected));
      button.onclick = () => choose(i);
      return button;
    }));
    if (import.meta.env.DEV) {
      for (const action of ['edit', 'rename', 'delete']) {
        el('.' + action + '-solution').disabled = !solutions[selected];
      }
    }
    reset();
  }
  async function step(direction){
    const id=generation;
    busy=true;paint();
    await viewer.animate(direction>0?tokens[index]:inverse(tokens[index-1]));
    if(id!==generation)return;
    index+=direction;busy=false;paint();
  }
  el('.prev').onclick=()=>step(-1);
  el('.next').onclick=()=>step(1);
  el('.restart').onclick=reset;
  el('.play').onclick=async()=>{
    if(playing){playing=false;paint();return;}
    if(index===tokens.length) reset();
    const id=generation;
    playing=true;
    while(playing && id===generation && index<tokens.length) await step(1);
    if(id===generation){playing=false;paint();}
  };
  function refresh(selectedId) {
    solutions = readSolutions(key, base);
    choose(Math.max(0, solutions.findIndex(s => s.id === selectedId)));
  }
  if (import.meta.env.DEV) {
    el('.add-solution').onclick = () => {
      reset();
      editor = openFormulaEditor(key, title, base, refresh);
    };
    el('.edit-solution').onclick = () => {
      const item = solutions[selected];
      if (item) editor = openFormulaEditor(key, title, base, refresh, { item });
    };
    el('.rename-solution').onclick = () => {
      const item = solutions[selected];
      if (item) editor = openFormulaEditor(key, title, base, refresh, { item, rename: true });
    };
    el('.delete-solution').onclick = () => {
      const item = solutions[selected];
      if (!item || !window.confirm(`删除「${title}」的${item.label}？`)) return;
      try {
        deleteSolution(item);
      } catch {
        el('.form-error').textContent = '删除失败，请检查浏览器的本地存储权限。';
        return;
      }
      refresh();
    };
  }
  function sync(event) {
    if (event.key === null || event.key.startsWith(key)) refresh(solutions[selected]?.id);
  }
  if (import.meta.env.DEV) window.addEventListener('storage', sync);
  refresh();
  page.__cleanup = () => {
    window.removeEventListener('storage', sync);
    if (editor?.open) editor.close();
    generation++;
    playing = false;
    viewer.dispose();
  };
  return page;
}
