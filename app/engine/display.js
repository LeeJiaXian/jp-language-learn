// 三層顯示（需求 3）：上為注音（只有漢字有）、中為本文、下為羅馬拼音（一拍一格，熟練的拍留白）。
import { parseRuby } from '../../shared/kana.js';

/**
 * @param {string} text 讀音簡寫
 * @param {object} kanaIndex createKanaIndex 的結果
 * @param {(kanaId: string) => boolean} isKanaMastered
 * @returns {{ segments: Array<{type, surface, reading?, morae: Array<{kana, romaji, show}>}>, showRomaji: boolean }}
 *   showRomaji 為 false 代表整段的拍都熟練了，不需要羅馬拼音那一層
 */
export function buildDisplay(text, kanaIndex, isKanaMastered) {
  const parsed = parseRuby(text, kanaIndex);
  if (parsed.errors.length > 0) throw new Error(`讀音格式錯誤「${text}」：${parsed.errors.join('；')}`);
  let showRomaji = false;
  const segments = parsed.segments.map((s) => ({
    type: s.type,
    surface: s.surface,
    reading: s.reading,
    morae: s.morae.map((m) => {
      const show = !isKanaMastered(m.kanaId);
      if (show) showRomaji = true;
      return { kana: m.kana, romaji: m.romaji, show };
    }),
  }));
  return { segments, showRomaji };
}

/**
 * 拍數圓點（D-031）：把讀音切成拍，例如 ビール → ['ビ', 'ー', 'ル']。聽辨題與特殊假名卡顯示用。
 * @returns {string[]}
 */
export function moraeOf(text, kanaIndex) {
  const parsed = parseRuby(text, kanaIndex);
  if (parsed.errors.length > 0) throw new Error(`讀音格式錯誤「${text}」：${parsed.errors.join('；')}`);
  return parsed.morae.map((m) => m.kana);
}
