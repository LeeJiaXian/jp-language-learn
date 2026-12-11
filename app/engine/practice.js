// 自由練習（需求 12）與跟讀（需求 7）：情境頁的播放清單、跟讀留白。不碰畫面、不碰學習紀錄。

/** 跟讀留白的倍數選項（設定頁），預設 1.5 */
export const SHADOW_MULTIPLIERS = [1, 1.5, 2, 2.5];
export const DEFAULT_SHADOW_MULTIPLIER = 1.5;

/**
 * 跟讀留白（毫秒）＝ 音檔長度（以目前速度計算）× 倍數 ＋ 1 秒
 * @param {number} durationSec 音檔原始長度（秒）
 * @param {number} speed 播放速度（0.75 或 1）
 */
export function shadowGapMs(durationSec, speed, multiplier) {
  return Math.round((durationSec / speed) * multiplier * 1000 + 1000);
}

/**
 * 情境頁的分頁與播放清單：單字（含例句）、句子、對話、告示、價錢。沒有內容的分頁不列出。
 * @returns {Array<{key, title, entries: Array<{text, zh, audio, speaker?, sub?: boolean, heading?: string, swatch?, style?, showable?: boolean, links?, words?, note?}>}>}
 *   links：單字點讀位置（D-041）、words／note：逐詞說明（D-042），只有句子、對話、單字例句有
 *   sub：單字的例句（縮排顯示）；heading：對話標題，放在該段第一句；
 *   showable：可以開全螢幕指讀卡（D-036，句子與對話我方句）
 */
export function practiceTabs(unit) {
  const tabs = [
    {
      key: 'vocab',
      title: '單字',
      entries: (unit.vocab ?? []).flatMap((v) => [
        { text: v.text, zh: v.zh, audio: v.audio, swatch: v.swatch },
        ...v.examples.map((ex) => ({ text: ex.text, zh: ex.zh, audio: ex.audio, links: ex.links, words: ex.words, note: ex.note, sub: true })),
      ]),
    },
    { key: 'sentences', title: '句子', entries: (unit.sentences ?? []).map((s) => ({ text: s.text, zh: s.zh, audio: s.audio, links: s.links, words: s.words, note: s.note, showable: true })) },
    {
      key: 'dialogues',
      title: '對話',
      entries: (unit.dialogues ?? []).flatMap((d) => d.lines.map((line, i) => ({
        text: line.text, zh: line.zh, audio: line.audio, links: line.links, words: line.words, note: line.note, speaker: line.speaker, heading: i === 0 ? d.title : undefined,
        showable: line.speaker === 'me',
      }))),
    },
    { key: 'signs', title: '告示', entries: (unit.signs ?? []).map((s) => ({ text: s.text, zh: s.zh, audio: s.audio, style: s.style })) },
    { key: 'prices', title: '價錢', entries: (unit.prices ?? []).map((p) => ({ text: p.text, zh: p.zh, audio: p.audio })) },
  ];
  return tabs
    .map((t) => ({ ...t, entries: t.entries.filter((e) => e.audio) }))
    .filter((t) => t.entries.length > 0);
}

/** 自由練習的單位：學習路徑上不是假名組、而且有可播放內容的單位 */
export function practiceUnits(content) {
  return content.path
    .map((id) => content.units[id])
    .filter((u) => u && u.kind !== 'kana-group' && practiceTabs(u).length > 0);
}
