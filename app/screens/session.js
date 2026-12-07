// 每日學習畫面：照 engine/session.js 的順序顯示卡片，每次作答立刻寫入資料庫。
import { CARD_TYPES } from '../cards/registry.js';
import { localDate } from '../engine/dates.js';
import { createSession } from '../engine/session.js';
import { recordProgress, state } from '../state.js';
import { h, mount } from '../ui/dom.js';
import { stop, speedToggle } from '../ui/player.js';

const KIND_LABEL = { review: '複習', intro: '新項目', test: '小測驗', retest: '再練一次' };

export function sessionScreen() {
  const session = createSession({
    items: state.items,
    progress: state.progress,
    today: localDate(),
    settings: state.settings,
    startedAt: Date.now(),
  });
  const status = h('span', { class: 'status' });
  const body = h('div', { class: 'card-area' });
  const root = h('main', { class: 'session' },
    h('header', {}, status, speedToggle(), h('a', { class: 'end', href: '#/' }, '結束')),
    body);

  function finish() {
    stop();
    const { reviewed, learned, wrong } = session.stats;
    status.textContent = '完成';
    mount(body, h('div', { class: 'card summary' },
      h('h2', {}, '今天完成了'),
      h('p', {}, `複習 ${reviewed} 個・新學 ${learned} 個・答錯 ${wrong} 次`),
      h('div', { class: 'actions' }, h('a', { class: 'primary main big-button', href: '#/' }, '回首頁'))));
  }

  function show() {
    const step = session.next(Date.now());
    if (!step) return finish();
    status.textContent = KIND_LABEL[step.kind];
    const card = CARD_TYPES[step.item.type];
    const view = step.kind === 'intro'
      ? card.renderIntro(step.item, () => show())
      : card.renderQuestion(step.item, async (correct) => {
        const record = session.answer(step, correct);
        if (record) await recordProgress(record);
        show();
      });
    mount(body, view);
    window.scrollTo(0, 0);
  }

  show();
  return root;
}
