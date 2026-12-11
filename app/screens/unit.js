// 情境頁（需求 7、12，D-034）：分頁列出全部內容，可單句播放，或「依序播放」「跟讀」整個分頁。
// 自由練習不寫入學習紀錄。句子與對話我方句可以開全螢幕指讀卡（D-036）。
import { DEFAULT_SHADOW_MULTIPLIER, practiceTabs, shadowGapMs } from '../engine/practice.js';
import { state } from '../state.js';
import { h, mount } from '../ui/dom.js';
import { playButton, playToEnd, speedToggle, stop } from '../ui/player.js';
import { rubyText } from '../ui/ruby.js';
import { openShowCard } from '../ui/showcard.js';
import { withTabBar } from '../ui/tabbar.js';
import { signBoard, swatch } from '../ui/visual.js';

const SEQUENCE_GAP_MS = 800; // 依序播放時句與句之間的停頓
const speakerLabel = (e) => (e.speaker === 'me' ? '你' : e.speaker === 'them' ? '對方' : '');

function entryRow(e, tabKey) {
  return h('div', { class: e.sub ? 'entry sub' : 'entry' },
    e.heading ? h('p', { class: 'tag' }, e.heading) : '',
    e.speaker ? h('p', { class: `speaker ${e.speaker}` }, speakerLabel(e)) : '',
    tabKey === 'signs' ? signBoard(e) : rubyText(e.text, { size: e.sub ? 'normal' : 'big', links: e.links, words: e.words, note: e.note }),
    swatch(e.swatch),
    h('div', { class: 'entry-foot' }, h('p', { class: 'zh' }, e.zh),
      e.showable ? h('button', { type: 'button', class: 'play show-btn', onclick: () => openShowCard(e) }, '🔍 放大') : '',
      playButton(e.audio, '▶')));
}

/**
 * 依序播放／跟讀畫面。按鈕放在底部（單手操作）：🔁 重播這句、⏸ 暫停、⏭ 下一句。
 * @param {'sequence' | 'shadow'} mode
 */
function playerView(unit, tab, mode, onExit) {
  const entries = tab.entries;
  let index = 0;
  let run = 0; // 每次（重新）開始播放一句就加一，舊的非同步流程看到號碼變了就停
  let timer = null;
  let paused = false;
  let finished = false;
  const counter = h('span', { class: 'status' });
  const stage = h('div', { class: 'card player-card' });
  const status = h('p', { class: 'player-status' });
  const gapBar = h('div', { class: 'gap-bar' }, h('span'));
  // 暫停鍵兼「繼續」與播完後的「從頭」
  const pauseBtn = h('button', {
    type: 'button',
    onclick: () => {
      if (finished) playAt(0);
      else if (paused) playAt(index);
      else pause();
    },
  }, '⏸ 暫停');
  const root = h('main', { class: 'player' },
    h('header', {}, counter, speedToggle(), h('button', { type: 'button', class: 'end link', onclick: () => exit() }, '結束')),
    h('p', { class: 'tag' }, `${unit.title}・${tab.title}・${mode === 'shadow' ? '跟讀' : '依序播放'}`),
    stage, status, gapBar,
    h('div', { class: 'actions' },
      h('button', { type: 'button', onclick: () => playAt(index) }, '🔁 重播'),
      pauseBtn,
      h('button', { type: 'button', class: 'primary', onclick: () => playAt(index + 1) }, '⏭ 下一句')));

  const alive = () => root.isConnected;
  const clearGap = () => {
    clearTimeout(timer);
    gapBar.firstChild.style.transition = 'none';
    gapBar.firstChild.style.width = '0';
  };

  function show(i) {
    const e = entries[i];
    counter.textContent = `${i + 1} / ${entries.length}`;
    mount(stage,
      e.heading ? h('p', { class: 'tag' }, e.heading) : '',
      e.speaker ? h('p', { class: `speaker ${e.speaker}` }, speakerLabel(e)) : '',
      tab.key === 'signs' ? signBoard(e) : rubyText(e.text, { size: 'big' }),
      h('p', { class: 'zh big' }, e.zh));
  }

  async function playAt(i) {
    clearGap();
    if (i >= entries.length) return finish();
    index = i;
    paused = false;
    finished = false;
    pauseBtn.textContent = '⏸ 暫停';
    const mine = ++run;
    show(i);
    status.textContent = '▶ 播放中';
    const { ended, duration } = await playToEnd(entries[i].audio);
    if (mine !== run || !alive() || !ended) return;
    const gap = mode === 'shadow'
      ? shadowGapMs(duration, state.settings.speed, state.settings.shadowMultiplier ?? DEFAULT_SHADOW_MULTIPLIER)
      : SEQUENCE_GAP_MS;
    status.textContent = mode === 'shadow' ? '🗣 換你跟著唸' : '';
    if (mode === 'shadow') {
      const fill = gapBar.firstChild;
      requestAnimationFrame(() => {
        fill.style.transition = `width ${gap}ms linear`;
        fill.style.width = '100%';
      });
    }
    timer = setTimeout(() => {
      if (mine === run && alive()) playAt(i + 1);
    }, gap);
  }

  function pause() {
    run += 1;
    clearGap();
    stop();
    paused = true;
    pauseBtn.textContent = '▶ 繼續';
    status.textContent = '⏸ 已暫停';
  }

  function finish() {
    run += 1;
    stop();
    status.textContent = '全部播完了';
    pauseBtn.textContent = '↺ 從頭';
    finished = true;
  }

  function exit() {
    run += 1;
    clearGap();
    stop();
    onExit();
  }

  queueMicrotask(() => playAt(0));
  return root;
}

export function unitScreen(unitId) {
  const unit = state.content.units[unitId];
  const app = document.getElementById('app');
  if (!unit) return withTabBar('units', h('main', {}, h('p', {}, '找不到這個情境。'), h('a', { href: '#/units' }, '← 情境')));
  const tabs = practiceTabs(unit);
  let current = tabs[0];
  const list = h('div', { class: 'entries' });
  const tabButtons = tabs.map((t) => h('button', {
    type: 'button', class: 'seg-btn',
    onclick: () => select(t),
  }, t.title));

  function select(t) {
    current = t;
    stop();
    tabButtons.forEach((b, i) => b.classList.toggle('selected', tabs[i] === t));
    mount(list, t.entries.map((e) => entryRow(e, t.key)));
  }

  function startPlayer(mode) {
    mount(app, playerView(unit, current, mode, () => mount(app, view)));
  }

  const page = h('main', { class: 'unit-page' },
    h('header', {}, h('a', { href: '#/units' }, '← 情境'), h('h1', {}, unit.title)),
    h('div', { class: 'segmented tabs' }, tabButtons),
    list,
    h('div', { class: 'actions above-tabbar' },
      h('button', { type: 'button', onclick: () => startPlayer('sequence') }, '▶ 依序播放'),
      h('button', { type: 'button', class: 'primary', onclick: () => startPlayer('shadow') }, '🗣 跟讀')));
  if (current) select(current);
  const view = withTabBar('units', page);
  return view;
}
