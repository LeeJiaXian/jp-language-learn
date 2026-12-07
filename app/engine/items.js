// 把建置出的內容（data/content.json）攤平成「學習路徑上依序排列的項目」。
// 單位內順序：假名 → 單字 → 句型例句 → 對話 → 告示 → 聽辨題 → 價錢題。
//
// 內容格式（由 content-tools/build.js 產生）：
//   { version, kana: { kana: [...], confusables }, grammar: [...], path: [unitId],
//     units: { [unitId]: { id, kind, title, description?, kana?, vocab?, sentences?, dialogues?, signs?, listening?, prices? } } }

/**
 * @param {object} content
 * @param {Set<string>} [supportedTypes] 只留下有卡片模組的題型；省略則全部保留
 * @returns {Array<{id, type, unitId, data, dialogue?, prev?}>}
 */
export function buildPathItems(content, supportedTypes) {
  const kanaById = new Map(content.kana.kana.map((k) => [k.id, k]));
  const items = [];
  const push = (item) => {
    if (!supportedTypes || supportedTypes.has(item.type)) items.push(item);
  };
  for (const unitId of content.path) {
    const unit = content.units[unitId];
    if (!unit) continue;
    for (const id of unit.kana ?? []) push({ id, type: 'kana', unitId, data: kanaById.get(id) });
    for (const v of unit.vocab ?? []) push({ id: v.id, type: 'vocab', unitId, data: v });
    for (const s of unit.sentences ?? []) push({ id: s.id, type: 'sentence', unitId, data: s });
    for (const d of unit.dialogues ?? []) {
      d.lines.forEach((line, i) => push({
        id: line.id,
        type: line.speaker === 'me' ? 'dialogue-me' : 'dialogue-them',
        unitId,
        data: line,
        dialogue: { id: d.id, title: d.title },
        prev: i > 0 ? d.lines[i - 1] : null,
      }));
    }
    for (const s of unit.signs ?? []) push({ id: s.id, type: 'sign', unitId, data: s });
    for (const l of unit.listening ?? []) push({ id: l.id, type: 'listening', unitId, data: l });
    for (const p of unit.prices ?? []) push({ id: p.id, type: 'price', unitId, data: p });
  }
  return items;
}

/**
 * 有音檔才排進每日學習（D-026）。聽辨題的音檔在兩個詞上，兩個都要有。
 * @param {{type: string, data: object}} item
 */
export function hasAudio(item) {
  if (item.type === 'listening') return (item.data?.pair ?? []).length > 0 && item.data.pair.every((p) => p.audio);
  return Boolean(item.data?.audio);
}
