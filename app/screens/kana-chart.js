// 五十音總覽（需求 1、驗收標準 2、D-022、D-032）：平假名／片假名切換，點一下播放。
// 有例字的唸「假名、例字」，沒有例字的只唸假名。已熟練的假名標底色。
import { state, isKanaMastered } from '../state.js';
import { h, mount } from '../ui/dom.js';
import { play } from '../ui/player.js';
import { withTabBar } from '../ui/tabbar.js';

// 版面用平假名寫，片假名由字碼位移得到（ひらがな + 0x60 ＝ カタカナ）。「・」是空格。
const SECTIONS = [
  { title: '清音', cols: 5, rows: ['あいうえお', 'かきくけこ', 'さしすせそ', 'たちつてと', 'なにぬねの', 'はひふへほ', 'まみむめも', 'や・ゆ・よ', 'らりるれろ', 'わ・・・を', 'ん・・・・'] },
  { title: '濁音・半濁音', cols: 5, rows: ['がぎぐげご', 'ざじずぜぞ', 'だぢづでど', 'ばびぶべぼ', 'ぱぴぷぺぽ'] },
  {
    title: '拗音', cols: 3,
    rows: ['き', 'し', 'ち', 'に', 'ひ', 'み', 'り', 'ぎ', 'じ', 'び', 'ぴ'].map((c) => [`${c}ゃ`, `${c}ゅ`, `${c}ょ`]),
  },
  { title: '促音・長音', cols: 5, rows: [['っ', 'ー', '・', '・', '・']] },
];

const toKata = (s) => [...s].map((c) => (c >= 'ぁ' && c <= 'ゖ' ? String.fromCharCode(c.charCodeAt(0) + 0x60) : c)).join('');
const cellsOf = (row) => (Array.isArray(row) ? row : [...row]);

function cell(text, script) {
  if (text === '・') return h('span', { class: 'kana-cell empty' });
  const kana = script === 'kata' ? toKata(text) : text;
  const k = state.kanaIndex.byKana.get(kana);
  if (!k || (text === 'ー' && script === 'hira')) return h('span', { class: 'kana-cell empty' });
  return h('button', {
    type: 'button', lang: 'ja',
    class: isKanaMastered(k.id) ? 'kana-cell mastered' : 'kana-cell',
    disabled: !k.audio,
    onclick: () => play(k.audio),
  }, h('span', { class: 'kana' }, k.kana), h('span', { class: 'romaji' }, k.romaji || (k.category === 'sokuon' ? '（促音）' : '（長音）')));
}

function chart(script) {
  const sections = SECTIONS.map((sec) => h('section', {},
    h('h2', {}, sec.title),
    h('div', { class: `kana-grid cols-${sec.cols}` }, sec.rows.flatMap((row) => cellsOf(row).map((c) => cell(c, script))))));
  if (script === 'kata') {
    const extended = state.content.kana.kana.filter((k) => k.category === 'extended');
    sections.push(h('section', {},
      h('h2', {}, '外來語特殊音'),
      h('div', { class: 'kana-grid cols-4' }, extended.map((k) => cell(k.kana, 'kata')))));
  }
  return sections;
}

export function kanaChartScreen() {
  let script = 'hira';
  const body = h('div', {});
  const buttons = [['hira', '平假名'], ['kata', '片假名']].map(([key, label]) => h('button', {
    type: 'button', class: 'seg-btn',
    onclick: () => select(key),
  }, label));
  function select(key) {
    script = key;
    buttons.forEach((b, i) => b.classList.toggle('selected', ['hira', 'kata'][i] === key));
    mount(body, chart(script));
  }
  select(script);
  return withTabBar('kana', h('main', { class: 'kana-chart' },
    h('h1', {}, '五十音'),
    h('div', { class: 'segmented tabs' }, buttons),
    h('p', { class: 'hint' }, '點一下聽發音。底色＝已經熟練。'),
    body));
}
