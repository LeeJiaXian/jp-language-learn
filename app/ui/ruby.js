// 三層顯示元件（需求 3）：上注音（只有漢字有）、中本文、下羅馬拼音（一拍一格，熟練的拍留白）。
// 純假名的文字只有兩層；全部熟練就沒有羅馬拼音層。
import { buildDisplay } from '../engine/display.js';
import { isKanaMastered, state } from '../state.js';
import { h } from './dom.js';
import { play } from './player.js';

const romaCell = (m) => h('span', { class: m.show ? 'cell' : 'cell hidden' }, m.romaji || '·');

/**
 * 單字點讀（D-041）：底線包住一段比對單位，點了只播放那個單字。不寫學習紀錄。
 * 比對單位的順序與 shared/kana.js 的 atomKeys 相同：漢字一段、一拍假名、一個標點各算一個。
 */
function wordLink(children, audio) {
  const el = h('span', {
    class: 'word', role: 'button', tabindex: '0', 'data-audio': audio,
    onclick: (ev) => {
      ev.stopPropagation();
      el.classList.add('tapped');
      setTimeout(() => el.classList.remove('tapped'), 400);
      play(audio);
    },
  }, children);
  return el;
}

/**
 * @param {string} text 讀音簡寫
 * @param {{size?: 'big' | 'normal', links?: Array<{from: number, to: number, audio: string}>}} [opts]
 *   links：建置時算好的單字點讀位置（content-tools/lib/links.js）；省略就不畫線
 */
export function rubyText(text, { size = 'normal', links = [] } = {}) {
  const display = buildDisplay(text, state.kanaIndex, isKanaMastered);
  const hasFuri = display.segments.some((s) => s.type === 'ruby');
  const classes = ['ruby-line', size, hasFuri ? 'has-furi' : '', display.showRomaji ? '' : 'no-romaji'];
  const atoms = display.segments.flatMap((s) => {
    if (s.type === 'ruby') {
      return [h('span', { class: 'seg kanji' },
        h('span', { class: 'furi' }, s.reading),
        h('span', { class: 'base' }, s.surface),
        h('span', { class: 'roma' }, s.morae.map(romaCell)))];
    }
    if (s.type === 'punct') {
      return [h('span', { class: 'seg punct' }, h('span', { class: 'furi' }), h('span', { class: 'base' }, s.surface), h('span', { class: 'roma' }))];
    }
    // 假名：一拍一欄，羅馬拼音對齊在那一拍正下方
    return s.morae.map((m) => h('span', { class: 'seg' },
      h('span', { class: 'furi' }),
      h('span', { class: 'base' }, m.kana),
      h('span', { class: 'roma' }, romaCell(m))));
  });
  const children = [];
  let i = 0;
  for (const link of [...links].sort((a, b) => a.from - b.from)) {
    if (link.from < i || link.to > atoms.length) continue; // 內容和位置對不上就不畫線
    children.push(...atoms.slice(i, link.from), wordLink(atoms.slice(link.from, link.to), link.audio));
    i = link.to;
  }
  children.push(...atoms.slice(i));
  return h('span', { class: classes.filter(Boolean).join(' '), lang: 'ja' }, children);
}
