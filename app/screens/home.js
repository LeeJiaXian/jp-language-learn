// 首頁：今日學習、距離上次匯出的天數（需求 13）
import { daysBetween, localDate } from '../engine/dates.js';
import { isDue } from '../engine/srs.js';
import { state } from '../state.js';
import { h } from '../ui/dom.js';
import { withTabBar } from '../ui/tabbar.js';

export const BACKUP_WARN_DAYS = 14;

function backupLine(today) {
  const link = (text) => h('a', { href: '#/backup' }, text);
  if (!state.lastExportAt) return h('p', { class: 'backup-line warn' }, link('還沒匯出過學習紀錄'));
  const days = daysBetween(localDate(new Date(state.lastExportAt)), today);
  return h('p', { class: days > BACKUP_WARN_DAYS ? 'backup-line warn' : 'backup-line' }, link(`距離上次匯出已經 ${days} 天`));
}

export function homeScreen() {
  const today = localDate();
  const due = state.items.filter((item) => isDue(state.progress.get(item.id), today)).length;
  const learnedToday = [...state.progress.values()].filter((p) => p.introducedOn === today).length;
  const remainingNew = state.items.filter((item) => !state.progress.has(item.id)).length;
  const newToday = Math.min(Math.max(0, state.settings.newPerDay - learnedToday), remainingNew);
  const nothing = due === 0 && newToday === 0;
  return withTabBar('home', h('main', { class: 'home' },
    h('h1', {}, '日文學習'),
    h('section', { class: 'today' },
      h('p', {}, `到期複習 ${due} 個・新項目 ${newToday} 個`),
      nothing
        ? h('p', { class: 'done' }, remainingNew === 0 ? '目前的內容都學完了 🎉' : '今天的份量完成了，明天再來！')
        : h('a', { class: 'primary big-button', href: '#/session' }, '開始今日學習')),
    backupLine(today)));
}
