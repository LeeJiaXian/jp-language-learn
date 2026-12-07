// 底部 4 分頁導覽列（D-031）：首頁／情境／五十音／設定。練習與跟讀畫面不顯示，讓位給作答按鈕。
import { h } from './dom.js';

const TABS = [
  { key: 'home', href: '#/', icon: '🏠', label: '首頁' },
  { key: 'units', href: '#/units', icon: '🧭', label: '情境' },
  { key: 'kana', href: '#/kana', icon: 'あ', label: '五十音' },
  { key: 'settings', href: '#/settings', icon: '⚙', label: '設定' },
];

/** @param {'home'|'units'|'kana'|'settings'} active */
export function tabBar(active) {
  return h('nav', { class: 'tabbar' }, TABS.map((t) => h('a', { href: t.href, class: t.key === active ? 'active' : '' },
    h('span', { class: 'icon', 'aria-hidden': 'true' }, t.icon), h('span', {}, t.label))));
}

/** 有導覽列的畫面：內容區加上底部留白，再接導覽列 */
export function withTabBar(active, main) {
  main.classList.add('with-tabbar');
  return [main, tabBar(active)];
}
