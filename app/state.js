// App 的共用狀態：內容、假名索引、學習紀錄、設定。畫面只透過這裡讀寫。
import { createKanaIndex } from '../shared/kana.js';
import { buildPathItems, hasAudio } from './engine/items.js';
import { isMastered } from './engine/srs.js';
import { CARD_TYPES } from './cards/registry.js';
import { openDb } from './storage/db.js';

export const DEFAULT_SETTINGS = { newPerDay: 6, timeLimitMin: 10, speed: 1, shadowMultiplier: 1.5 };

export const state = {
  content: null,
  kanaIndex: null,
  /** 有卡片模組、而且有音檔，會被排進每日學習的項目 */
  items: [],
  /** 全部項目（含還沒有卡片模組或音檔的），用來推算學完日期 */
  allItems: [],
  progress: new Map(),
  settings: { ...DEFAULT_SETTINGS },
  lastExportAt: null,
  db: null,
};

export async function loadState() {
  const res = await fetch('data/content.json');
  if (!res.ok) throw new Error(`讀不到內容（${res.status}）`);
  state.content = await res.json();
  state.kanaIndex = createKanaIndex(state.content.kana);
  // 還沒有音檔的項目（例如還沒補例字的假名）先不排進學習，等之後的版本補上
  state.items = buildPathItems(state.content, new Set(Object.keys(CARD_TYPES))).filter(hasAudio);
  state.allItems = buildPathItems(state.content);
  state.db = await openDb();
  state.progress = new Map((await state.db.allProgress()).map((p) => [p.id, p]));
  state.settings = { ...DEFAULT_SETTINGS, ...(await state.db.getMeta('settings')) };
  state.lastExportAt = (await state.db.getMeta('lastExportAt')) ?? null;
}

export async function recordProgress(record) {
  state.progress.set(record.id, record);
  await state.db.putProgress(record);
}

export async function saveSettings(patch) {
  state.settings = { ...state.settings, ...patch };
  await state.db.setMeta('settings', state.settings);
}

export async function markExported(isoTime) {
  state.lastExportAt = isoTime;
  await state.db.setMeta('lastExportAt', isoTime);
}

/** 還原備份：整份覆蓋 */
export async function restoreBackup(backup) {
  const settings = { ...DEFAULT_SETTINGS, ...backup.settings };
  await state.db.replaceAll({ progress: backup.progress, meta: { settings, lastExportAt: backup.exportedAt } });
  state.progress = new Map(backup.progress.map((p) => [p.id, p]));
  state.settings = settings;
  state.lastExportAt = backup.exportedAt;
}

export const isKanaMastered = (kanaId) => isMastered(state.progress.get(kanaId));
