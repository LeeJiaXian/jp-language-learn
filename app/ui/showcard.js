// 全螢幕指讀卡（需求 12、D-036）：把我方要說的句子放大，拿給店員看。
// 只顯示與播放，不寫學習紀錄。注音與羅馬拼音照需求 3（沿用 rubyText）。
//
// 關閉方式：底部「✕ 關閉」或 Android 返回手勢。開卡時 pushState 一筆同網址的紀錄，
// 返回時觸發 popstate 只關卡；網址的 # 沒變，不會觸發 main.js 的 hashchange 換頁。
import { h } from './dom.js';
import { play, stop } from './player.js';
import { rubyText } from './ruby.js';

let open = false;

/** @param {{text: string, zh: string, audio: string}} entry */
export function openShowCard(entry) {
  if (open) return;
  open = true;
  stop();
  let closing = false;
  const closeBtn = h('button', {
    type: 'button', class: 'primary main',
    onclick: () => {
      if (closing) return; // 連按兩下不要多退一頁（會離開情境頁）
      closing = true;
      history.back();
    },
  }, '✕ 關閉');
  const layer = h('div', { class: 'showcard', role: 'dialog', 'aria-modal': 'true', 'aria-label': '指讀卡' },
    h('div', { class: 'showcard-body' },
      rubyText(entry.text, { size: 'big' }),
      h('p', { class: 'zh' }, entry.zh)),
    h('div', { class: 'actions' },
      h('button', { type: 'button', class: 'play', onclick: () => play(entry.audio) }, '▶ 播放'),
      closeBtn));

  function close() {
    window.removeEventListener('popstate', close);
    stop();
    layer.remove();
    document.body.classList.remove('showcard-open');
    open = false;
  }

  history.pushState({ showcard: true }, '');
  window.addEventListener('popstate', close);
  document.body.classList.add('showcard-open');
  document.body.append(layer);
  queueMicrotask(() => closeBtn.focus());
}
