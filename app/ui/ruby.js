// 三層顯示元件（需求 3）：上注音（只有漢字有）、中本文、下羅馬拼音（一拍一格，熟練的拍留白）。
// 純假名的文字只有兩層；全部熟練就沒有羅馬拼音層。
import { buildDisplay } from '../engine/display.js';
import { isKanaMastered, state } from '../state.js';
import { h } from './dom.js';

const romaCell = (m) => h('span', { class: m.show ? 'cell' : 'cell hidden' }, m.romaji || '·');

/**
 * @param {string} text 讀音簡寫
 * @param {{size?: 'big' | 'normal'}} [opts]
 */
export function rubyText(text, { size = 'normal' } = {}) {
  const display = buildDisplay(text, state.kanaIndex, isKanaMastered);
  const hasFuri = display.segments.some((s) => s.type === 'ruby');
  const classes = ['ruby-line', size, hasFuri ? 'has-furi' : '', display.showRomaji ? '' : 'no-romaji'];
  return h('span', { class: classes.filter(Boolean).join(' '), lang: 'ja' },
    display.segments.flatMap((s) => {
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
    }));
}
