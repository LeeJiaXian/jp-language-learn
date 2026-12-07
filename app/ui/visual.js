// 小型視覺元件（D-031）：拍數圓點、仿真實看板、油槍色塊。
import { moraeOf } from '../engine/display.js';
import { state } from '../state.js';
import { h } from './dom.js';
import { rubyText } from './ruby.js';

/** 拍數圓點：ビ・ー・ル（3 拍） */
export function moraDots(text) {
  const morae = moraeOf(text, state.kanaIndex);
  return h('p', { class: 'mora-dots', lang: 'ja' },
    morae.flatMap((m, i) => [i > 0 ? h('span', { class: 'dot' }, '・') : '', h('span', {}, m)]),
    h('span', { class: 'count' }, `（${morae.length} 拍）`));
}

/** 告示：依 style 套用店門口木牌／白底紅字警告／藍底白字看板的外觀，省略為一般告示 */
export function signBoard(sign) {
  return h('div', { class: `sign sign-${sign.style ?? 'plain'}` }, rubyText(sign.text, { size: 'big' }));
}

const SWATCH_LABEL = { red: '紅色油槍', yellow: '黃色油槍', green: '綠色油槍' };

/** 加油油槍的顏色（レギュラー紅、ハイオク黃、軽油綠） */
export function swatch(color) {
  if (!color) return '';
  return h('span', { class: `swatch swatch-${color}` }, SWATCH_LABEL[color]);
}
