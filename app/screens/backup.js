// 備份（需求 13）：匯出 JSON；匯入＝還原備份，整份覆蓋前先確認。
import { createBackup, readBackup } from '../engine/backup.js';
import { localDate } from '../engine/dates.js';
import { markExported, restoreBackup, state } from '../state.js';
import { h } from '../ui/dom.js';
import { withTabBar } from '../ui/tabbar.js';

function download(filename, text) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const a = h('a', { href: url, download: filename });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const formatTime = (iso) => new Date(iso).toLocaleString('zh-TW', { dateStyle: 'medium', timeStyle: 'short' });

export function backupScreen() {
  const message = h('p', { class: 'message' });

  async function exportNow() {
    const backup = createBackup({ progress: [...state.progress.values()], settings: state.settings });
    download(`jp-learn-backup-${localDate()}.json`, JSON.stringify(backup));
    await markExported(backup.exportedAt);
    message.textContent = `已匯出 ${backup.progress.length} 筆紀錄。請把檔案存到雲端硬碟等安全的地方。`;
  }

  const fileInput = h('input', { type: 'file', accept: 'application/json,.json', hidden: true });
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files[0];
    fileInput.value = '';
    if (!file) return;
    try {
      const { backup, summary } = readBackup(await file.text());
      const ok = confirm(`要用這份備份覆蓋目前的學習紀錄嗎？\n\n備份日期：${formatTime(summary.exportedAt)}\n項目數：${summary.count}\n\n目前手機上的 ${state.progress.size} 筆紀錄會被取代，無法復原。`);
      if (!ok) return;
      await restoreBackup(backup);
      message.textContent = `已還原 ${summary.count} 筆紀錄。`;
    } catch (err) {
      message.textContent = `無法匯入：${err.message}`;
    }
  });

  return withTabBar('settings', h('main', { class: 'backup' },
    h('header', {}, h('a', { href: '#/settings' }, '← 設定'), h('h1', {}, '備份')),
    h('p', {}, `學習紀錄只存在這支手機上，目前 ${state.progress.size} 筆。`),
    h('button', { class: 'primary', type: 'button', onclick: exportNow }, '匯出備份'),
    h('button', { type: 'button', onclick: () => fileInput.click() }, '從備份還原'),
    fileInput,
    message,
    h('p', { class: 'hint' }, state.lastExportAt ? `上次匯出：${formatTime(state.lastExportAt)}` : '還沒匯出過')));
}
