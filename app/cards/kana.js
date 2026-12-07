// 假名卡（需求 1）：隨機出「看假名 → 選拼音，答完播放發音」或「聽發音 → 選假名」。
// 發音是「假名、例字」（D-020）。錯誤選項優先從易混淆組抽。
// っ、ッ、ー、助詞 は／へ／を 改用專用出題（D-033）：音檔只唸例字，問「有沒有這一拍」或「這個字唸什麼」。
import { parseRuby } from '../../shared/kana.js';
import { kanaChoices, specialKanaChoices } from '../engine/choices.js';
import { state } from '../state.js';
import { h } from '../ui/dom.js';
import { play } from '../ui/player.js';
import { rubyText } from '../ui/ruby.js';
import { moraDots } from '../ui/visual.js';
import { actionBar, barPlayButton, choiceQuestion, continueButton } from './common.js';

const scriptName = (k) => (k.script === 'hira' ? '平假名' : '片假名');

// 特殊音的說明（介紹畫面與答完後顯示）
const SPECIAL_HINT = {
  sokuon: '小的っ／ッ＝停頓一拍，下一個子音重複（きって＝ki-t-te）',
  chouon: 'ー＝把前一個音拉長一拍',
  particle: (k) => `當助詞時，${k.kana} 唸「${k.romaji}」，不照字面唸`,
};
const hintOf = (k) => {
  const hint = SPECIAL_HINT[k.category];
  return typeof hint === 'function' ? hint(k) : hint;
};

/** 助詞卡的題目：例句只顯示假名、不顯示羅馬拼音（不然答案就寫在下面），助詞標底色 */
function particlePhrase(k) {
  const { segments } = parseRuby(k.example, state.kanaIndex);
  return h('div', { class: 'jp particle-phrase', lang: 'ja' }, segments.map((s) => {
    const isTarget = s.morae.some((m) => m.kanaId === k.id);
    return h('span', { class: isTarget ? 'target' : '' }, s.type === 'ruby' ? s.reading : s.surface);
  }));
}

function renderSpecialQuestion(item, done, special) {
  const k = item.data;
  play(k.audio);
  const bar = actionBar(barPlayButton(k.audio, '🔁 再聽一次'));
  const after = () => h('div', {},
    h('p', { class: 'hint' }, hintOf(k)),
    special.mode === 'contrast' ? moraDots(k.example) : rubyText(k.example, { size: 'big' }));
  if (special.mode === 'contrast') {
    return h('div', { class: 'card kana-card' },
      h('p', { class: 'tag' }, '聽聽看，是哪一個？'),
      choiceQuestion(special.choices, done, { bar, lang: 'ja', afterAnswer: after }),
      bar);
  }
  return h('div', { class: 'card kana-card' },
    h('p', { class: 'tag' }, '聽聽看，標底色的字唸什麼？'),
    particlePhrase(k),
    choiceQuestion(special.choices, done, { bar, afterAnswer: after }),
    bar);
}

export const kanaCard = {
  renderIntro(item, done) {
    const k = item.data;
    play(k.audio);
    const special = hintOf(k);
    return h('div', { class: 'card kana-card' },
      h('p', { class: 'tag' }, k.category === 'particle' ? '新假名・助詞讀音' : `新假名・${scriptName(k)}`),
      h('div', { class: 'kana-big', lang: 'ja' }, k.kana),
      k.romaji ? h('p', { class: 'romaji-big' }, k.romaji) : '',
      k.example ? h('div', { class: 'example kana-example' }, h('span', { class: 'label' }, '例字'), rubyText(k.example, { size: 'big' })) : '',
      special ? h('p', { class: 'hint' }, special) : '',
      !special && k.example?.includes('ー') ? h('p', { class: 'hint' }, 'ー＝把前一個音拉長一拍') : '',
      actionBar(barPlayButton(k.audio), continueButton(() => done(), '知道了')));
  },

  renderQuestion(item, done) {
    const k = item.data;
    const special = specialKanaChoices(k);
    if (special) return renderSpecialQuestion(item, done, special);
    const mode = Math.random() < 0.5 ? 'romaji' : 'kana';
    const choices = kanaChoices(k, state.content.kana, mode);
    if (mode === 'romaji') {
      const bar = actionBar();
      return h('div', { class: 'card kana-card' },
        h('p', { class: 'tag' }, '這個假名怎麼唸？'),
        h('div', { class: 'kana-big', lang: 'ja' }, k.kana),
        choiceQuestion(choices, done, { bar, audio: k.audio }),
        bar);
    }
    play(k.audio);
    const bar = actionBar(barPlayButton(k.audio, '🔁 再聽一次'));
    return h('div', { class: 'card kana-card' },
      h('p', { class: 'tag' }, `聽發音，選出${scriptName(k)}`),
      choiceQuestion(choices, done, { bar, lang: 'ja' }),
      bar);
  },
};
