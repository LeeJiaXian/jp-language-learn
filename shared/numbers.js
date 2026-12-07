// 數字與金額的讀音（需求 15、D-027）。前端（價錢題的選項）與內容工具（驗證價錢題的讀音）共用。
// 只處理 1～999,999：價錢題的範圍是旅途常見的 100～10,000 円，選項最多到 ×10。

export const MAX_AMOUNT = 999999;

const DIGITS = ['', 'いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう'];
// 百、千的音變：3 濁音化，6、8 促音化（さんびゃく、ろっぴゃく、はっぴゃく、さんぜん、はっせん）
const HUNDREDS = ['', 'ひゃく', 'にひゃく', 'さんびゃく', 'よんひゃく', 'ごひゃく', 'ろっぴゃく', 'ななひゃく', 'はっぴゃく', 'きゅうひゃく'];
const THOUSANDS = ['', 'せん', 'にせん', 'さんぜん', 'よんせん', 'ごせん', 'ろくせん', 'ななせん', 'はっせん', 'きゅうせん'];

/** 1～9999 的讀音；ones 是個位數的讀法（接「円」時 4 唸 よ） */
function underTenThousand(n, ones = DIGITS) {
  const th = Math.floor(n / 1000);
  const hu = Math.floor(n / 100) % 10;
  const te = Math.floor(n / 10) % 10;
  const on = n % 10;
  return THOUSANDS[th] + HUNDREDS[hu] + (te === 0 ? '' : (te === 1 ? '' : DIGITS[te]) + 'じゅう') + ones[on];
}

function checkRange(n) {
  if (!Number.isInteger(n) || n < 1 || n > MAX_AMOUNT) throw new RangeError(`只支援 1～${MAX_AMOUNT} 的整數：${n}`);
}

function reading(n, ones) {
  checkRange(n);
  const man = Math.floor(n / 10000);
  const rest = n % 10000;
  return (man > 0 ? `${underTenThousand(man)}まん` : '') + (rest > 0 ? underTenThousand(rest, ones) : '');
}

/** 數字的讀音（4＝よん、7＝なな、9＝きゅう） */
export function numberReading(n) {
  return reading(n, DIGITS);
}

const YEN_ONES = DIGITS.map((d, i) => (i === 4 ? 'よ' : d)); // 4円＝よえん

/** 金額的讀音，例如 800 → はっぴゃくえん */
export function yenReading(n) {
  return `${reading(n, YEN_ONES)}えん`;
}

/** 畫面上的金額，例如 1500 → 1,500円 */
export function formatYen(n) {
  return `${String(n).replace(/\B(?=(\d{3})+$)/g, ',')}円`;
}
