import { saveSolution } from '../core/custom-formulas.js';

export function openFormulaEditor(key, name, base, onSaved) {
  const dialog = document.createElement('dialog');
  dialog.className = 'formula-editor';
  dialog.setAttribute('aria-labelledby', 'editor-title');
  dialog.innerHTML = `<form><h2 id="editor-title"></h2>
    <label>公式<textarea name="formula" rows="3" maxlength="1500" placeholder="例如 x R U R′ x′" required></textarea></label>
    <p class="guide">从当前局面的起点播放。支持 x、y、z 整体旋转，包括反向和半圈。</p>
    <p class="form-error" role="alert"></p>
    <div class="editor-actions"><button type="button">取消</button><button class="primary">保存</button></div>
    </form>`;
  dialog.querySelector('h2').textContent = '为 ' + name + ' 添加解法';
  const form = dialog.querySelector('form');
  form.querySelector('[type=button]').onclick = () => dialog.close();
  form.onsubmit = event => {
    event.preventDefault();
    let id;
    try {
      id = saveSolution(key, form.elements.formula.value, base);
    } catch (e) {
      dialog.querySelector('.form-error').textContent = e instanceof DOMException
        ? '浏览器未能保存公式，请检查本地存储空间或权限。' : e.message;
      return;
    }
    dialog.close();
    onSaved(id);
  };
  dialog.addEventListener('close', () => dialog.remove(), {once: true});
  document.body.append(dialog);
  dialog.showModal();
  return dialog;
}
