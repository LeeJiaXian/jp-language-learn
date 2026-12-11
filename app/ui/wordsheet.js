// 逐詞說明（D-042）：點例句裡的詞，從畫面底部滑出說明（單手操作）。只顯示與播放，不寫學習紀錄。
// 說明的來源：w- 是共用詞典（content.json 的 glossary），v- 是單字本身。
// 關閉：✕ 按鈕、點說明框和詞以外的地方、換頁。
import { state } from '../state.js';
import { h } from './dom.js';
import { play } from './player.js';
import { rubyText } from './ruby.js';

let layer = null;
let selected = null;
let vocabIndex = null;
let indexedContent = null;

/** @returns {{text: string, zh: string, note?: string} | undefined} */
function lookup(id) {
  if (id.startsWith('w-')) return state.content.glossary?.[id];
  if (indexedContent !== state.content) {
    vocabIndex = new Map(Object.values(state.content.units).flatMap((u) => (u.vocab ?? []).map((v) => [v.id, v])));
    indexedContent = state.content;
  }
  const v = vocabIndex.get(id);
  return v && { text: v.text, zh: v.zh };
}

function onOutsideClick(ev) {
  if (!ev.target.closest?.('.wordsheet, .gloss')) closeWordSheet();
}

export function closeWordSheet() {
  if (!layer) return;
  layer.remove();
  selected?.classList.remove('selected');
  layer = null;
  selected = null;
  document.body.classList.remove('wordsheet-open');
  document.removeEventListener('click', onOutsideClick, true);
  window.removeEventListener('hashchange', closeWordSheet);
}

/**
 * @param {HTMLElement} el 被點的詞（標成選取）
 * @param {{w: string, here?: string}} word
 * @param {{audio?: string, sentenceNote?: string}} opts audio：已學過的單字才有（D-041 的音檔）
 */
export function openWordSheet(el, word, { audio, sentenceNote } = {}) {
  closeWordSheet();
  const entry = lookup(word.w);
  selected = el;
  el.classList.add('selected');
  layer = h('div', { class: 'wordsheet', role: 'dialog', 'aria-label': '詞的說明' },
    h('div', { class: 'wordsheet-body' },
      h('div', { class: 'wordsheet-head' },
        entry ? rubyText(entry.text) : '',
        h('p', { class: 'zh big' }, entry?.zh ?? '（找不到這個詞的說明）')),
      word.here ? h('p', { class: 'here' }, h('b', {}, '這一句：'), word.here) : '',
      entry?.note ? h('p', { class: 'note' }, entry.note) : '',
      sentenceNote ? h('p', { class: 'sentence-note' }, h('b', {}, '整句：'), sentenceNote) : ''),
    h('div', { class: 'wordsheet-actions' },
      audio ? h('button', { type: 'button', class: 'play', onclick: () => play(audio) }, '▶ 播放') : '',
      h('button', { type: 'button', class: 'primary', onclick: () => closeWordSheet() }, '✕ 關閉')));
  document.body.classList.add('wordsheet-open');
  document.body.append(layer);
  document.addEventListener('click', onOutsideClick, true);
  window.addEventListener('hashchange', closeWordSheet);
  // 被點的詞如果被說明框擋住，往上捲到看得見
  const hidden = el.getBoundingClientRect().bottom - (window.innerHeight - layer.offsetHeight) + 16;
  if (hidden > 0) window.scrollBy({ top: hidden, behavior: 'smooth' });
}
