// 讀音簡寫的解析、拆拍、羅馬拼音、合法性檢查。前端與內容工具共用，不依賴 Node 或瀏覽器 API。
//
// 讀音簡寫：
//   {表記|よみ}  漢字、數字、英文字母一律寫成這種形式，讀音只能是假名
//   ^は ^へ ^を  助詞特殊讀音（wa / e / o）
//   其餘只能是假名與標點

export const PUNCTUATION = new Set([...'。、？！「」『』・〜～…（）：　 ']);
const MARKUP = new Set(['{', '}', '|', '^']);

/** 由 kana.json 的內容建立查詢索引 */
export function createKanaIndex(kanaData) {
  const byId = new Map();
  const byKana = new Map();
  const particles = new Map();
  for (const entry of kanaData.kana) {
    byId.set(entry.id, entry);
    if (entry.category === 'particle') particles.set(entry.kana, entry);
    else byKana.set(entry.kana, entry);
  }
  return { byId, byKana, particles };
}

/** 把一段純假名切成拍（最長比對：拗音、外來語特殊音優先） */
function splitMorae(run, index, errors) {
  const morae = [];
  let i = 0;
  while (i < run.length) {
    const two = index.byKana.get(run.slice(i, i + 2));
    if (two) {
      morae.push({ kanaId: two.id, kana: two.kana, romaji: null });
      i += 2;
      continue;
    }
    const one = index.byKana.get(run[i]);
    if (one) {
      morae.push({ kanaId: one.id, kana: one.kana, romaji: null });
    } else {
      errors.push(`無法辨識的字元「${run[i]}」（漢字、數字、英文字母要寫成 {表記|讀音}）`);
    }
    i += 1;
  }
  return morae;
}

/** 依前後文算出每一拍的羅馬拼音（っ 重複下一拍子音，ー 重複前一拍母音） */
function fillRomaji(morae, index, errors) {
  const base = (m) => index.byId.get(m.kanaId).romaji;
  const categoryOf = (m) => index.byId.get(m.kanaId).category;
  for (let i = 0; i < morae.length; i++) {
    const m = morae[i];
    const category = categoryOf(m);
    if (category === 'sokuon') {
      const next = morae[i + 1];
      const nextRomaji = next ? base(next) : '';
      if (!next || !/^[^aeiou]/.test(nextRomaji) || nextRomaji === 'n' || categoryOf(next) === 'sokuon') {
        errors.push(`「${m.kana}」後面必須接子音開頭的假名`);
        m.romaji = '';
      } else {
        m.romaji = nextRomaji.startsWith('ch') ? 't' : nextRomaji[0];
      }
    } else if (category === 'chouon') {
      const prevRomaji = i > 0 ? morae[i - 1].romaji : '';
      const vowel = prevRomaji && /[aeiou]$/.test(prevRomaji) ? prevRomaji.at(-1) : null;
      if (!vowel) {
        errors.push('「ー」前面必須是母音結尾的假名');
        m.romaji = '';
      } else {
        m.romaji = vowel;
      }
    } else {
      m.romaji = base(m);
    }
  }
}

/**
 * 解析讀音簡寫。
 * @param {{romaji?: boolean}} [opts] romaji: false＝不推算羅馬拼音（逐詞說明的詞是句子的片段，
 *   例如「撮っ」的 っ 要看下一個詞才知道怎麼唸，D-042）
 * @returns {{ segments: Array<{type:'ruby'|'kana'|'punct', surface:string, reading?:string, morae:Array}>, morae: Array<{kanaId,kana,romaji}>, errors: string[] }}
 */
export function parseRuby(text, index, { romaji = true } = {}) {
  const segments = [];
  const errors = [];
  if (typeof text !== 'string' || text.length === 0) {
    return { segments, morae: [], errors: ['內容是空的'] };
  }
  let i = 0;
  while (i < text.length) {
    const ch = text[i];
    if (ch === '{') {
      const close = text.indexOf('}', i);
      if (close < 0) {
        errors.push(`第 ${i + 1} 個字的「{」沒有對應的「}」`);
        break;
      }
      const inner = text.slice(i + 1, close);
      const parts = inner.split('|');
      if (parts.length !== 2 || !parts[0] || !parts[1]) {
        errors.push(`「{${inner}}」要寫成 {表記|讀音}`);
      } else if ([...parts[0]].some((c) => MARKUP.has(c))) {
        errors.push(`「{${inner}}」的表記不能含有標記符號`);
      } else {
        const morae = splitMorae(parts[1], index, errors);
        segments.push({ type: 'ruby', surface: parts[0], reading: parts[1], morae });
      }
      i = close + 1;
      continue;
    }
    if (ch === '}' || ch === '|') {
      errors.push(`第 ${i + 1} 個字是多出來的「${ch}」`);
      i += 1;
      continue;
    }
    if (ch === '^') {
      const particle = index.particles.get(text[i + 1]);
      if (!particle) {
        errors.push(`「^」後面只能接助詞 は、へ、を（第 ${i + 1} 個字）`);
        i += 1;
      } else {
        segments.push({ type: 'kana', surface: particle.kana, morae: [{ kanaId: particle.id, kana: particle.kana, romaji: null }] });
        i += 2;
      }
      continue;
    }
    if (PUNCTUATION.has(ch)) {
      segments.push({ type: 'punct', surface: ch, morae: [] });
      i += 1;
      continue;
    }
    let j = i;
    while (j < text.length && !MARKUP.has(text[j]) && !PUNCTUATION.has(text[j])) j += 1;
    const run = text.slice(i, j);
    segments.push({ type: 'kana', surface: run, morae: splitMorae(run, index, errors) });
    i = j;
  }
  const morae = segments.flatMap((s) => s.morae);
  if (errors.length === 0) {
    if (morae.length === 0) errors.push('沒有任何假名');
    else if (romaji) fillRomaji(morae, index, errors);
  }
  return { segments, morae, errors };
}

/**
 * 單字點讀（D-041）的比對單位，依畫面上的順序：漢字一段（連讀音一起）、一拍假名、一個標點各算一個。
 * 假名用 kanaId，所以助詞讀音 ^は 和一般的 は 不會互相比對到。畫面（app/ui/ruby.js）照同樣順序編號。
 * @returns {string[]}
 */
export function atomKeys(parsed) {
  return parsed.segments.flatMap((s) => {
    if (s.type === 'ruby') return [`{${s.surface}|${s.reading}}`];
    if (s.type === 'punct') return [s.surface];
    return s.morae.map((m) => m.kanaId);
  });
}

/** 和 atomKeys 同順序的顯示文字（報告用） */
export function atomSurfaces(parsed) {
  return parsed.segments.flatMap((s) => (s.type === 'kana' ? s.morae.map((m) => m.kana) : [s.surface]));
}

/** 去掉標記後的表面文字（漢字照原樣），用於語音合成與原文比對 */
export function plainText(text) {
  return text.replace(/\{([^|{}]*)\|[^{}]*\}/g, '$1').replace(/\^/g, '');
}

/** 全部換成假名的讀音 */
export function readingText(text) {
  return text.replace(/\{[^|{}]*\|([^{}]*)\}/g, '$1').replace(/\^/g, '');
}

/** 整句的羅馬拼音（測試與除錯用；畫面顯示請用 parseRuby 的每一拍） */
export function toRomaji(parsed) {
  return parsed.morae.map((m) => m.romaji).join('');
}
