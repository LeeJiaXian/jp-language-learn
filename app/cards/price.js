// 價錢聽力題（需求 15、D-029）：聽「○○円です」→ 4 選 1 選出金額。選項規則見 engine/choices.js 的 priceChoices。
import { priceChoices } from '../engine/choices.js';
import { h } from '../ui/dom.js';
import { play } from '../ui/player.js';
import { rubyText } from '../ui/ruby.js';
import { formatYen } from '../../shared/numbers.js';
import { actionBar, barPlayButton, choiceQuestion, continueButton } from './common.js';

const transcript = (p) => h('div', {},
  h('p', { class: 'price-big' }, formatYen(p.amount)),
  h('div', { class: 'jp' }, rubyText(p.text, { size: 'big' })),
  h('p', { class: 'zh' }, p.zh));

export const priceCard = {
  renderIntro(item, done) {
    const p = item.data;
    play(p.audio);
    return h('div', { class: 'card' },
      h('p', { class: 'tag' }, '新題目：聽價錢'),
      transcript(p),
      actionBar(barPlayButton(p.audio), continueButton(() => done(), '知道了')));
  },

  renderQuestion(item, done) {
    const p = item.data;
    play(p.audio);
    const bar = actionBar(barPlayButton(p.audio, '🔁 再聽一次'));
    const choices = priceChoices(p.amount).map((c) => ({ label: formatYen(c.amount), correct: c.correct }));
    return h('div', { class: 'card' },
      h('p', { class: 'tag' }, '聽聽看，多少錢？'),
      choiceQuestion(choices, done, { bar, afterAnswer: () => transcript(p) }),
      bar);
  },
};
