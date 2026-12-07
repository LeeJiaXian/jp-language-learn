// 情境列表（需求 12）：學習路徑上的情境與主題，點進去自由練習。
import { practiceTabs, practiceUnits } from '../engine/practice.js';
import { state } from '../state.js';
import { h } from '../ui/dom.js';
import { withTabBar } from '../ui/tabbar.js';

export function unitsScreen() {
  const units = practiceUnits(state.content);
  return withTabBar('units', h('main', { class: 'units' },
    h('h1', {}, '情境'),
    h('p', { class: 'hint' }, '自由練習：依序播放或跟讀，不影響每日學習的紀錄。'),
    units.length === 0 ? h('p', {}, '還沒有可以練習的情境。') : '',
    units.map((u) => h('a', { class: 'unit-card', href: `#/unit/${u.id}` },
      h('span', { class: 'title' }, u.title),
      u.description ? h('span', { class: 'desc' }, u.description) : '',
      h('span', { class: 'count' }, practiceTabs(u).map((t) => `${t.title} ${t.entries.length}`).join('・'))))));
}
