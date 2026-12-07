// 學習紀錄的匯出與匯入（需求 13）。匯入＝還原備份：整份覆蓋，不合併。
// 格式改變時：CURRENT_VERSION 加一，並在 MIGRATIONS 加一個「從舊版轉成下一版」的函式。
// 舊的備份永遠都能匯入。
import { validateSchema } from '../../shared/schema.js';

export const APP_ID = 'jp-language-learn';
export const CURRENT_VERSION = 1;

/** { [舊版本]: (data) => 下一版的 data } */
export const MIGRATIONS = {};

const progressSchema = {
  type: 'object',
  required: ['id', 'stage', 'due', 'introducedOn', 'lastAnswered', 'lapses'],
  properties: {
    id: { type: 'string', minLength: 1 },
    stage: { type: 'integer', minimum: 1 },
    due: { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$' },
    introducedOn: { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$' },
    lastAnswered: { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$' },
    lapses: { type: 'integer', minimum: 0 },
  },
};
export const backupSchema = {
  type: 'object',
  required: ['app', 'schemaVersion', 'exportedAt', 'settings', 'progress'],
  properties: {
    app: { enum: [APP_ID] },
    schemaVersion: { type: 'integer', minimum: 1 },
    exportedAt: { type: 'string' },
    settings: { type: 'object' },
    progress: { type: 'array', items: progressSchema },
  },
};

/** @param {{progress: object[], settings: object}} data */
export function createBackup({ progress, settings }, now = new Date()) {
  return { app: APP_ID, schemaVersion: CURRENT_VERSION, exportedAt: now.toISOString(), settings, progress };
}

/**
 * 讀取備份：檢查是不是本 App 的備份、遷移到目前版本、驗證格式。
 * @returns {{ backup: object, summary: {exportedAt: string, count: number} }}
 * @throws 格式不對或版本比 App 新時
 */
export function readBackup(json, { migrations = MIGRATIONS, currentVersion = CURRENT_VERSION } = {}) {
  let data;
  try {
    data = typeof json === 'string' ? JSON.parse(json) : json;
  } catch {
    throw new Error('檔案不是 JSON');
  }
  if (data?.app !== APP_ID) throw new Error('這不是本 App 的備份檔');
  if (!Number.isInteger(data.schemaVersion)) throw new Error('備份檔缺少 schemaVersion');
  if (data.schemaVersion > currentVersion) throw new Error('備份檔比 App 新，請先更新 App');
  while (data.schemaVersion < currentVersion) {
    const migrate = migrations[data.schemaVersion];
    if (!migrate) throw new Error(`缺少從第 ${data.schemaVersion} 版遷移的程式`);
    data = migrate(data);
  }
  const errors = validateSchema(data, backupSchema);
  if (errors.length > 0) throw new Error(`備份檔格式錯誤：${errors.slice(0, 3).map((e) => `${e.path} ${e.message}`).join('；')}`);
  return { backup: data, summary: { exportedAt: data.exportedAt, count: data.progress.length } };
}
