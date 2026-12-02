import { moveSpec } from './moves.js';
import cases from './cases.json';
import published from './published-solutions.json';

const PREFIX = 'cube-guide:solution:';

export function normalizeFormula(input) {
  const source = input.normalize('NFKC').replace(/[’′]/g, "'").replace(/[XYZ]/g, c => c.toLowerCase()).trim();
  const tokens = source.match(/[RLUDFBMESrludfbxyz](?:2|')?|\S/g) || [];
  if (!tokens.length) throw new Error('请输入公式。');
  for (const token of tokens) moveSpec(token);
  return tokens.join(' ');
}

export function solutionKey(group, index) {
  // Reuse the original local drafts until the first catalogue has been published.
  const revision = published.revision === 'initial' ? '' : published.revision + ':';
  return PREFIX + revision + group + ':' + (index + 1) + ':';
}

export function publishedSolutions(group, row) {
  return published.cases[group]?.[row.name] ?? row.solutions;
}

export function exportCatalogue() {
  const catalogue = { revision: crypto.randomUUID(), cases: {} };
  for (const [group, rows] of Object.entries(cases)) {
    for (const [index, row] of rows.entries()) {
      const base = publishedSolutions(group, row);
      const formulas = readSolutions(solutionKey(group, index), base, true).map(item => item.formula);
      if (JSON.stringify(formulas) === JSON.stringify(row.solutions)) continue;
      catalogue.cases[group] ??= {};
      catalogue.cases[group][row.name] = formulas;
    }
  }
  const blob = new Blob([JSON.stringify(catalogue, null, 2) + '\n'], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'published-solutions.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function readSolutions(key, builtins, requireStorage = false) {
  const defaults = builtins.map((formula, i) => ({
    id: key + 'default:' + formula, formula, builtin: true, label: '解法 ' + (i + 1)
  }));
  if (!import.meta.env.DEV) return defaults;
  const removed = new Set();
  const items = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const id = localStorage.key(i);
      if (!id?.startsWith(key)) continue;
      if (id.startsWith(key + 'default:')) {
        removed.add(id);
        continue;
      }
      try {
        const formula = normalizeFormula(localStorage.getItem(id));
        items.push({ id, formula });
      } catch { /* Skip an unreadable saved formula. */ }
    }
  } catch (error) {
    if (requireStorage) throw error;
  }
  items.sort((a, b) => a.id.localeCompare(b.id));
  return [
    ...defaults.filter(item => !removed.has(item.id)),
    ...items.map((item, i) => ({ ...item, label: '自定义 ' + (i + 1) }))
  ];
}

export function deleteSolution(item) {
  if (item.builtin) localStorage.setItem(item.id, 'removed');
  else localStorage.removeItem(item.id);
}

export function saveSolution(key, input, builtins) {
  const formula = normalizeFormula(input);
  if (readSolutions(key, builtins).some(item => item.formula === formula)) {
    throw new Error('这个局面已经有相同的解法。');
  }
  const random = crypto.getRandomValues(new Uint32Array(2)).join('-');
  const id = key + Date.now() + '-' + random;
  localStorage.setItem(id, formula);
  return id;
}
