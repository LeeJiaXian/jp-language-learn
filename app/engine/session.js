// 一次每日學習的流程（需求 10、11）。不碰畫面也不碰儲存：呼叫端照 next() 顯示，
// 把 answer() 回傳的紀錄寫進資料庫。
//
// 順序：
//   1. 到期的複習全部排在最前面（不設上限，到期日早的先）
//   2. 複習完開始介紹新項目，直到「今天的新項目數」達上限或經過時間超過設定值
//   3. 最後：新項目的測驗、答錯複習項目的再練一次
// 規則：
//   - 新項目測驗答對才進第 1 階；答錯當場重新介紹，測驗排到最後
//   - 複習答錯退回第 1 階，並在最後再出現一次（這次只是練習，不改紀錄）
//   - 隨時可以結束：已作答的都已回傳寫入；介紹了但還沒測驗的，下次仍是新項目
import { answerReview, enterSrs, isDue } from './srs.js';

/**
 * @param {object} p
 * @param {Array<{id}>} p.items 學習路徑上依序排列的項目（buildPathItems）
 * @param {Map<string, object>} p.progress 目前的學習紀錄
 * @param {string} p.today 'YYYY-MM-DD'
 * @param {{newPerDay: number, timeLimitMin: number}} p.settings
 * @param {number} p.startedAt 開始時間（毫秒）
 */
export function createSession({ items, progress, today, settings, startedAt }) {
  const pathIndex = new Map(items.map((item, i) => [item.id, i]));
  const reviews = items
    .filter((item) => isDue(progress.get(item.id), today))
    .sort((a, b) => progress.get(a.id).due.localeCompare(progress.get(b.id).due) || pathIndex.get(a.id) - pathIndex.get(b.id))
    .map((item) => ({ kind: 'review', item }));
  const learnedToday = [...progress.values()].filter((p) => p.introducedOn === today).length;
  const newQuota = Math.max(0, settings.newPerDay - learnedToday);
  const introduced = new Set();
  const front = []; // 要馬上出現的（答錯後的重新介紹）
  const end = []; // 排在最後的（測驗、再練一次）
  const records = new Map(progress);
  let current = null;
  const stats = { reviewed: 0, learned: 0, wrong: 0 };

  function canAddNew(now) {
    return introduced.size < newQuota && now - startedAt < settings.timeLimitMin * 60000;
  }

  function nextNewItem() {
    return items.find((item) => !records.has(item.id) && !introduced.has(item.id));
  }

  /** @returns {{kind: 'review'|'intro'|'test'|'retest', item} | null} null 代表這次學習結束 */
  function next(now) {
    if (front.length > 0) current = front.shift();
    else if (reviews.length > 0) current = reviews.shift();
    else {
      const item = canAddNew(now) ? nextNewItem() : undefined;
      if (item) {
        introduced.add(item.id);
        end.push({ kind: 'test', item });
        current = { kind: 'intro', item };
      } else {
        current = end.shift() ?? null;
      }
    }
    return current;
  }

  /**
   * 回報作答結果（intro 不用作答）。
   * @returns {object | null} 要寫入資料庫的紀錄；沒有變更時為 null
   */
  function answer(step, correct) {
    if (step.kind === 'review') {
      const updated = answerReview(records.get(step.item.id), correct, today);
      records.set(step.item.id, updated);
      stats.reviewed += 1;
      if (!correct) {
        stats.wrong += 1;
        end.push({ kind: 'retest', item: step.item });
      }
      return updated;
    }
    if (step.kind === 'test') {
      if (correct) {
        const entered = enterSrs(step.item.id, today);
        records.set(step.item.id, entered);
        stats.learned += 1;
        return entered;
      }
      stats.wrong += 1;
      front.push({ kind: 'intro', item: step.item });
      end.push({ kind: 'test', item: step.item });
      return null;
    }
    return null; // retest 只是練習
  }

  /** 還沒開始時就能顯示的數字 */
  const plan = { reviews: reviews.length, newQuota };

  return { next, answer, plan, stats, get current() { return current; } };
}

/** 路徑上還沒學過（沒有紀錄）的項目數 */
export function countRemaining(items, progress) {
  return items.filter((item) => !progress.has(item.id)).length;
}
