// 題型清單（需求 14）：項目的 type → 卡片模組。加新題型＝寫一個模組並登記在這裡。
// 沒登記的題型不會被排進每日學習。
import { dialogueThemCard } from './dialogue-them.js';
import { kanaCard } from './kana.js';
import { listeningCard } from './listening.js';
import { priceCard } from './price.js';
import { dialogueMeCard, sentenceCard } from './sentence.js';
import { signCard } from './sign.js';
import { vocabCard } from './vocab.js';

export const CARD_TYPES = {
  kana: kanaCard,
  vocab: vocabCard,
  sentence: sentenceCard,
  'dialogue-me': dialogueMeCard,
  'dialogue-them': dialogueThemCard,
  price: priceCard,
  sign: signCard,
  listening: listeningCard,
};
