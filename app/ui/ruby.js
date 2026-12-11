// 三層顯示元件（需求 3）：上注音（只有漢字有）、中本文、下羅馬拼音（一拍一格，熟練的拍留白）。
// 純假名的文字只有兩層；全部熟練就沒有羅馬拼音層。
import { buildDisplay } from '../engine/display.js';
import { isKanaMastered, state } from '../state.js';
import { h } from './dom.js';
import { play } from './player.js';
import { openWordSheet } from './wordsheet.js';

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
 * 逐詞說明（D-042）：一個詞包成一格（換行只發生在詞與詞之間），點了打開底部說明框；
 * 已學過的單字（有 D-041 的音檔）同時播放。不寫學習紀錄。
 */
function glossWord(children, word, audio, sentenceNote) {
  const el = h('span', {
    class: audio ? 'gloss has-audio' : 'gloss', role: 'button', tabindex: '0', 'data-w': word.w, 'data-audio': audio,
    onclick: (ev) => {
      ev.stopPropagation();
      if (audio) play(audio);
      openWordSheet(el, word, { audio, sentenceNote });
    },
  }, children);
  return el;
}

/** 照 ranges 把 atoms 包起來；位置和內容對不上的那一段不包 */
function wrapRanges(atoms, ranges, wrap) {
  const children = [];
  let i = 0;
  for (const r of [...ranges].sort((a, b) => a.from - b.from)) {
    if (r.from < i || r.to > atoms.length) continue;
    children.push(...atoms.slice(i, r.from), wrap(atoms.slice(r.from, r.to), r));
    i = r.to;
  }
  children.push(...atoms.slice(i));
  return children;
}

/**
 * @param {string} text 讀音簡寫
 * @param {{size?: 'big' | 'normal', links?: Array<{from: number, to: number, audio: string}>,
 *   words?: Array<{from: number, to: number, w: string, here?: string}>, note?: string}} [opts]
 *   links：建置時算好的單字點讀位置（content-tools/lib/links.js）；省略就不畫線
 *   words：逐詞說明的切詞位置（content-tools/lib/words.js，D-042）；有的話以詞為單位，取代 links 的底線
 *   note：整句的補充說明，點任何一個詞都會顯示
 */
export function rubyText(text, { size = 'normal', links = [], words, note } = {}) {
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
  let children;
  if (words?.length) {
    // 驗證保證每條底線都剛好是一個詞（D-042），用位置找出這個詞的音檔
    const audioAt = new Map(links.map((l) => [`${l.from}-${l.to}`, l.audio]));
    children = wrapRanges(atoms, words, (inner, w) => glossWord(inner, w, audioAt.get(`${w.from}-${w.to}`), note));
  } else {
    children = wrapRanges(atoms, links, (inner, l) => wordLink(inner, l.audio));
  }
  return h('span', { class: classes.filter(Boolean).join(' '), lang: 'ja' }, children);
}
