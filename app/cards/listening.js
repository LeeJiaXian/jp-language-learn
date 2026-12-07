// 聽辨題（需求 8）：聽一個詞 → 從只差一個特徵的兩個寫法選出聽到的。答完並排兩個詞的拍數，各自可播放對照。
import { listeningChoices } from '../engine/choices.js';
import { h } from '../ui/dom.js';
import { play, playButton } from '../ui/player.js';
import { rubyText } from '../ui/ruby.js';
import { moraDots } from '../ui/visual.js';
import { actionBar, barPlayButton, choiceQuestion, continueButton } from './common.js';

const CATEGORY = { voicing: '清音／濁音', long: '長音', sokuon: '促音', youon: '拗音' };

const comparison = (pair) => h('div', { class: 'pair' }, pair.map((p) => h('div', { class: 'example' },
  rubyText(p.text, { size: 'big' }),
  h('p', { class: 'zh' }, p.zh),
  moraDots(p.text),
  playButton(p.audio, '▶ 聽'))));

export const listeningCard = {
  renderIntro(item, done) {
    const { pair, category } = item.data;
    play(pair[0].audio);
    return h('div', { class: 'card' },
      h('p', { class: 'tag' }, `聽辨：${CATEGORY[category]}`),
      h('p', { class: 'hint' }, '這兩個詞只差一點點，各聽幾次比較看看。'),
      comparison(pair),
      actionBar(continueButton(() => done(), '知道了')));
  },

  renderQuestion(item, done) {
    const { target, choices } = listeningChoices(item);
    play(target.audio);
    const bar = actionBar(barPlayButton(target.audio, '🔁 再聽一次'));
    return h('div', { class: 'card' },
      h('p', { class: 'tag' }, `聽辨（${CATEGORY[item.data.category]}）：聽到的是哪一個？`),
      choiceQuestion(choices, done, { bar, lang: 'ja', afterAnswer: () => comparison(item.data.pair) }),
      bar);
  },
};
