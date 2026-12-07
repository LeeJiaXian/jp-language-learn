// 「照目前的上限，預計 X 月 X 日學完」（需求 11）
import { addDays } from './dates.js';

/**
 * 假設每天都學滿新項目上限；今天還有額度的話，今天也算一天。
 * @returns {string | null} 'YYYY-MM-DD'；已經學完時為 null
 */
export function projectFinishDate({ remaining, newPerDay, learnedToday, today }) {
  if (remaining <= 0) return null;
  if (newPerDay <= 0) return null;
  const leftToday = Math.max(0, newPerDay - learnedToday);
  if (remaining <= leftToday) return today;
  return addDays(today, Math.ceil((remaining - leftToday) / newPerDay));
}
