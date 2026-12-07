// 新版提示：有新版時不自動重新載入，顯示「有更新，點此套用」，避免練習到一半被刷新。
import { h } from './ui/dom.js';

// 只有使用者按了更新提示才重新載入（第一次安裝時 clients.claim() 也會觸發 controllerchange）
let accepted = false;

export function watchForUpdates() {
  if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
  navigator.serviceWorker.register('sw.js').then((reg) => {
    const offer = () => {
      if (!reg.waiting || !navigator.serviceWorker.controller) return; // 第一次安裝不用提示
      if (document.querySelector('.update-banner')) return;
      document.body.append(h('button', {
        class: 'update-banner', type: 'button',
        onclick: () => {
          accepted = true;
          reg.waiting?.postMessage('SKIP_WAITING');
        },
      }, '有更新，點此套用'));
    };
    offer();
    reg.addEventListener('updatefound', () => {
      reg.installing?.addEventListener('statechange', offer);
    });
    // 開著 App 時，每次回到前景檢查一次新版
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') reg.update().catch(() => {});
    });
  }).catch((err) => console.warn('service worker', err));

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!accepted) return;
    accepted = false;
    location.reload();
  });
}
