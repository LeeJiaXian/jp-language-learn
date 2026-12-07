// 日期一律用當地時間的 'YYYY-MM-DD' 字串（一天從當地午夜開始）。

const pad = (n) => String(n).padStart(2, '0');

/** @param {Date} [date] */
export function localDate(date = new Date()) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function toUtcMs(day) {
  const [y, m, d] = day.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

export function addDays(day, n) {
  const date = new Date(toUtcMs(day) + n * 86400000);
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

/** b − a 的天數 */
export function daysBetween(a, b) {
  return Math.round((toUtcMs(b) - toUtcMs(a)) / 86400000);
}
