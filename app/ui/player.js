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

export async function play(file) {
  if (!file) return;
  lastFile = file;
  const mine = ++token;
  try {
    const src = await sourceOf(file);
    if (mine !== token) return; // 已經改播別的
    audio.src = src;
    audio.playbackRate = state.settings.speed;
    await audio.play();
  } catch (err) {
    console.warn('播放失敗', file, err); // 例如使用者還沒互動時瀏覽器拒絕自動播放
  }
}

export function replay() {
  return play(lastFile);
}

export function stop() {
  token += 1;
  audio.pause();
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
