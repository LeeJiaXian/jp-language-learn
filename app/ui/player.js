// 音訊播放器（需求 7）：0.75／1 倍速、可重複播放。全 App 共用一個 Audio，播新的會停掉舊的。
import { state, saveSettings } from '../state.js';
import { h } from './dom.js';

const audio = new Audio();
let lastFile = null;
let token = 0;
// 先 fetch 成 blob 再播：<audio> 直接載入時會送 Range 請求，
// Service Worker 回傳整份快取時不一定能播，離線時改用 blob 最穩
const blobUrls = new Map();

async function sourceOf(file) {
  if (!blobUrls.has(file)) {
    const res = await fetch(`audio/${file}`);
    if (!res.ok) throw new Error(`音檔讀取失敗 ${res.status}`);
    blobUrls.set(file, URL.createObjectURL(await res.blob()));
  }
  return blobUrls.get(file);
}

// playToEnd 等待中的那一個：播完、被停掉或被別的播放取代時通知
let pendingEnd = null;
function settle(ended) {
  const resolve = pendingEnd;
  pendingEnd = null;
  resolve?.({ ended, duration: audio.duration });
}
audio.addEventListener('ended', () => settle(true));

/** @returns {Promise<boolean>} 是否開始播放 */
export async function play(file) {
  if (!file) return false;
  settle(false);
  lastFile = file;
  const mine = ++token;
  try {
    const src = await sourceOf(file);
    if (mine !== token) return false; // 已經改播別的
    audio.src = src;
    audio.playbackRate = state.settings.speed;
    await audio.play();
    return mine === token;
  } catch (err) {
    console.warn('播放失敗', file, err); // 例如使用者還沒互動時瀏覽器拒絕自動播放
    return false;
  }
}

/**
 * 播放並等到播完（自由練習、跟讀用）。被停掉或改播別的時 ended 為 false。
 * @returns {Promise<{ended: boolean, duration: number}>} duration 是音檔原始長度（秒）
 */
export async function playToEnd(file) {
  const started = await play(file);
  if (!started) return { ended: false, duration: 0 };
  if (audio.ended) return { ended: true, duration: audio.duration };
  return new Promise((resolve) => { pendingEnd = resolve; });
}

export function replay() {
  return play(lastFile);
}

export function stop() {
  token += 1;
  audio.pause();
  settle(false);
}

/** ▶ 按鈕 */
export function playButton(file, label = '▶ 播放') {
  return h('button', { class: 'play', type: 'button', onclick: () => play(file) }, label);
}

/** 速度切換（0.75／1），設定會保存 */
export function speedToggle() {
  const label = () => `速度 ${state.settings.speed === 1 ? '1' : '0.75'}×`;
  const btn = h('button', {
    class: 'speed', type: 'button',
    onclick: async () => {
      await saveSettings({ speed: state.settings.speed === 1 ? 0.75 : 1 });
      audio.playbackRate = state.settings.speed;
      btn.textContent = label();
    },
  }, label());
  return btn;
}
