// 設定：新項目上限、時間上限、預計學完日期（需求 11）
import { localDate } from '../engine/dates.js';
import { projectFinishDate } from '../engine/projection.js';
import { saveSettings, state } from '../state.js';
import { h } from '../ui/dom.js';

function projectionText() {
  const today = localDate();
  const remaining = state.allItems.filter((item) => !state.progress.has(item.id)).length;
  const learnedToday = [...state.progress.values()].filter((p) => p.introducedOn === today).length;
  const date = projectFinishDate({ remaining, newPerDay: state.settings.newPerDay, learnedToday, today });
  if (!date) return '目前的內容都學完了';
  const [, m, d] = date.split('-').map(Number);
  return `照目前的上限，預計 ${m} 月 ${d} 日學完（還有 ${remaining} 個新項目）`;
}

function numberField(label, key, min, max, unit, onSaved) {
  const input = h('input', { type: 'number', min, max, step: 1, value: state.settings[key], inputmode: 'numeric' });
  input.addEventListener('change', async () => {
    const value = Math.min(max, Math.max(min, Math.round(Number(input.value) || state.settings[key])));
    input.value = value;
    await saveSettings({ [key]: value });
    onSaved();
  });
  return h('label', { class: 'field' }, h('span', {}, label), input, h('span', {}, unit));
}

export function settingsScreen() {
  const projection = h('p', { class: 'projection' }, projectionText());
  const refresh = () => { projection.textContent = projectionText(); };
  return h('main', { class: 'settings' },
    h('header', {}, h('a', { href: '#/' }, '← 首頁'), h('h1', {}, '設定')),
    numberField('每天新項目最多', 'newPerDay', 1, 30, '個', refresh),
    numberField('每次學習時間', 'timeLimitMin', 3, 60, '分鐘', refresh),
    h('p', { class: 'hint' }, '超過時間就不再加入新項目，到期的複習照樣全部做完。'),
    projection);
}
