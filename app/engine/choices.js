// 選擇題的選項（4 選 1）。rng 可注入，方便測試。

export function shuffle(list, rng = Math.random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * 從候選中挑出 count 個「顯示值」和答案不同、彼此也不同的干擾項，依候選順序優先。
 * @param {Array<Array<T>>} tiers 依優先順序分組的候選（同一組內會先打亂）
 * @param {(x: T) => string} keyOf 顯示值（相同顯示值視為同一個選項）
 */
function pickDistinct(answerKey, tiers, keyOf, count, rng) {
  const used = new Set([answerKey]);
  const picked = [];
  for (const tier of tiers) {
    for (const x of shuffle(tier, rng)) {
      if (picked.length >= count) return picked;
      const key = keyOf(x);
      if (!used.has(key)) {
        used.add(key);
        picked.push(x);
      }
    }
  }
  return picked;
}

/**
 * 假名卡的選項（需求 1）：錯誤選項優先從易混淆組抽，再從同文字、同類別抽，最後同文字任意。
 * @param {'romaji' | 'kana'} mode romaji＝看假名選拼音；kana＝聽發音選假名
 * @returns {Array<{kanaId, label, correct}>}
 */
export function kanaChoices(kana, kanaData, mode, rng = Math.random) {
  const all = kanaData.kana.filter((k) => k.script === kana.script && k.romaji && k.category !== 'particle');
  const group = kanaData.confusables.find((g) => g.includes(kana.id)) ?? [];
  const byId = new Map(all.map((k) => [k.id, k]));
  const tiers = [
    group.filter((id) => id !== kana.id).map((id) => byId.get(id)).filter(Boolean),
    all.filter((k) => k.category === kana.category && k.id !== kana.id),
    all.filter((k) => k.id !== kana.id),
  ];
  const label = (k) => (mode === 'romaji' ? k.romaji : k.kana);
  const distractors = pickDistinct(label(kana), tiers, label, 3, rng);
  return shuffle([kana, ...distractors], rng).map((k) => ({ kanaId: k.id, label: label(k), correct: k.id === kana.id }));
}

// 價錢題的錯誤選項範圍：旅途常見 100～10,000 円，再留 ×10 的空間
const PRICE_MIN = 100;
const PRICE_MAX = 100000;
// 百、千有音變而容易聽混的數字（さんびゃく／ろっぴゃく／はっぴゃく、さんぜん／はっせん）
const SOUND_CHANGE_DIGITS = [3, 6, 8];

/**
 * 價錢聽力題的選項（需求 15、D-030）。錯誤選項依優先順序：
 *   1. 位數錯：×10、÷10（800 → 8,000、80 不在範圍內就略過）
 *   2. 音變易混：任一位的 3／6／8 互換（800 → 600、300；1,800 → 1,600）
 *   3. 最高位 ±1（800 → 700、900）
 *   4. 保底：×100、÷100
 * 只取 100～100,000 的整數。
 * @returns {Array<{amount: number, correct: boolean}>} 畫面上的文字由卡片用 formatYen 產生
 */
export function priceChoices(amount, rng = Math.random) {
  const digits = String(amount).split('').map(Number);
  const withDigit = (i, d) => Number(digits.map((x, j) => (j === i ? d : x)).join(''));
  const tiers = [
    [amount * 10, amount / 10],
    digits.flatMap((d, i) => (SOUND_CHANGE_DIGITS.includes(d) ? SOUND_CHANGE_DIGITS.filter((x) => x !== d).map((x) => withDigit(i, x)) : [])),
    [digits[0] - 1, digits[0] + 1].filter((d) => d >= 1 && d <= 9).map((d) => withDigit(0, d)),
    [amount * 100, amount / 100],
  ].map((tier) => tier.filter((n) => Number.isInteger(n) && n >= PRICE_MIN && n <= PRICE_MAX));
  const distractors = pickDistinct(String(amount), tiers, String, 3, rng);
  return shuffle([amount, ...distractors], rng).map((n) => ({ amount: n, correct: n === amount }));
}

/**
 * 意思的選項：干擾項優先取同單位、同題型的中文，再取其他項目。
 * @param {{id, type, unitId, data: {zh}}} item
 * @param {Array<{id, type, unitId, data: {zh}}>} pool
 * @returns {Array<{label, correct}>}
 */
export function meaningChoices(item, pool, rng = Math.random) {
  const others = pool.filter((x) => x.id !== item.id && x.data?.zh);
  const tiers = [
    others.filter((x) => x.unitId === item.unitId && x.type === item.type),
    others.filter((x) => x.unitId === item.unitId),
    others,
  ];
  const distractors = pickDistinct(item.data.zh, tiers, (x) => x.data.zh, 3, rng);
  return shuffle([item, ...distractors], rng).map((x) => ({ label: x.data.zh, correct: x.id === item.id }));
}
