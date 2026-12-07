// 進入點：載入內容與紀錄、請求持久化儲存、註冊 Service Worker、依網址的 # 切換畫面。
import { backupScreen } from './screens/backup.js';
import { homeScreen } from './screens/home.js';
import { sessionScreen } from './screens/session.js';
import { settingsScreen } from './screens/settings.js';
import { loadState } from './state.js';
import { h, mount } from './ui/dom.js';
import { stop } from './ui/player.js';
import { watchForUpdates } from './update.js';

const ROUTES = {
  '#/': homeScreen,
  '#/session': sessionScreen,
  '#/settings': settingsScreen,
  '#/backup': backupScreen,
};
const app = document.getElementById('app');

function render() {
  stop();
  const screen = ROUTES[location.hash] ?? homeScreen;
  mount(app, screen());
}

async function start() {
  try {
    await loadState();
  } catch (err) {
    mount(app, h('main', {}, h('h1', {}, '無法啟動'), h('p', {}, err.message)));
    return;
  }
  navigator.storage?.persist?.(); // 請求持久化儲存，避免瀏覽器清掉學習紀錄
  window.addEventListener('hashchange', render);
  render();
  watchForUpdates();
}

start();
