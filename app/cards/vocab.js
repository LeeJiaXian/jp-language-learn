// 單字卡（需求 6）：只練辨識。隨機出「看日文＋聽音 → 選中文」或「只聽音 → 選中文」。
import { meaningChoices } from '../engine/choices.js';
import { state } from '../state.js';
import { h } from '../ui/dom.js';
import { play, playButton } from '../ui/player.js';
import { rubyText } from '../ui/ruby.js';
import { swatch } from '../ui/visual.js';
import { actionBar, barPlayButton, choiceQuestion, continueButton } from './common.js';

function details(v) {
  return h('div', { class: 'details' },
    swatch(v.swatch),
    h('p', { class: 'context' }, v.context),
    ...v.examples.map((ex) => h('div', { class: 'example' },
      rubyText(ex.text, { links: ex.links, words: ex.words, note: ex.note }),
      h('p', { class: 'zh' }, ex.zh),
      playButton(ex.audio, '▶ 例句'))));
}

export const vocabCard = {
  renderIntro(item, done) {
    const v = item.data;
    play(v.audio);
    return h('div', { class: 'card' },
      h('p', { class: 'tag' }, '新單字'),
      h('div', { class: 'jp' }, rubyText(v.text, { size: 'big' })),
      h('p', { class: 'zh big' }, v.zh),
      details(v),
      actionBar(barPlayButton(v.audio), continueButton(() => done(), '知道了')));
  },

  renderQuestion(item, done) {
    const v = item.data;
    const listenOnly = Math.random() < 0.5;
    play(v.audio);
    const bar = actionBar(barPlayButton(v.audio, '🔁 再聽一次'));
    return h('div', { class: 'card' },
      h('p', { class: 'tag' }, listenOnly ? '聽聽看，這是什麼意思？' : '這是什麼意思？'),
      listenOnly ? '' : h('div', { class: 'jp' }, rubyText(v.text, { size: 'big' })),
      choiceQuestion(meaningChoices(item, state.items), done, {
        bar,
        afterAnswer: () => h('div', {}, listenOnly ? h('div', { class: 'jp' }, rubyText(v.text, { size: 'big' })) : '', details(v)),
      }),
      bar);
  },
};
