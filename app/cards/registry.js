// 題型清單（需求 14）：項目的 type → 卡片模組。加新題型＝寫一個模組並登記在這裡。
// 沒登記的題型不會被排進每日學習（例如切片 2 才做的告示卡、聽辨題）。
import { dialogueThemCard } from './dialogue-them.js';
import { kanaCard } from './kana.js';
import { priceCard } from './price.js';
import { dialogueMeCard, sentenceCard } from './sentence.js';
import { vocabCard } from './vocab.js';

export const CARD_TYPES = {
  kana: kanaCard,
  vocab: vocabCard,
  sentence: sentenceCard,
  'dialogue-me': dialogueMeCard,
  'dialogue-them': dialogueThemCard,
  price: priceCard,
};
