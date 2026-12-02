import cases from '../core/cases.json';
import { solutionKey, readSolutions, deleteSolution, publishedSolutions, exportCatalogue } from '../core/custom-formulas.js';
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
  const key = solutionKey(group, caseIndex);
  const base = publishedSolutions(group, row);

  const page = document.createElement('div');
  page.innerHTML=`<div class="page-head"><a class="gallery-return" href="#/${group}">返回 ${group.toUpperCase()} 局面</a><h1></h1></div>
    <div class="workbench">${stageMarkup()}<section class="panel"><div class="panelhead"><h2>${icon('layers')}公式练习</h2></div>
    <div class="controls">
    <p class="guide">${row.clue || stages[group][1]}</p><div class="solution-head"><h3>对应解法</h3><div class="variants"></div></div>
    <div class="tokens" aria-label="公式步骤"></div><p class="progress" aria-live="polite"></p>
    <div class="steps"><button class="prev">上一步</button><button class="next">下一步</button><button class="restart">回到起点</button></div><button class="primary play"></button>
    ${import.meta.env.DEV ? `<div class="formula-actions"><button class="add-solution">添加解法</button><button class="delete-solution" hidden>删除此解法</button><button class="export-catalogue">导出待发布公式库</button></div><p class="guide">修改保存在本机草稿中。导出后，将文件替换到 src/core 并提交到 main 发布。</p><p class="form-error" role="alert"></p>` : ''}
    </div></section></div>`;
  const viewer = mountViewer(page, { muteLastLayer: group === 'f2l' });
  const el=selector=>page.querySelector(selector);
  el('h1').textContent = row.name + ' · ' + row.group;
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
    el('.variants').innerHTML = solutions.map((item, i) => {
      return `<button aria-pressed="${i === selected}" data-index="${i}">${item.label}</button>`;
    }).join('');
    if (import.meta.env.DEV) el('.delete-solution').hidden = !solutions[selected];
    el('.variants').querySelectorAll('button').forEach(b=>b.onclick=()=>choose(Number(b.dataset.index)));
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
    el('.export-catalogue').onclick = () => {
      try { exportCatalogue(); } catch {
        el('.form-error').textContent = '导出失败，请检查浏览器的本地存储和下载权限。';
      }
    };
    el('.add-solution').onclick = () => {
      reset();
      editor = openFormulaEditor(key, row.name, base, refresh);
    };
    el('.delete-solution').onclick = () => {
      const item = solutions[selected];
      if (!item || !window.confirm(`删除「${row.name}」的${item.label}？`)) return;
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
