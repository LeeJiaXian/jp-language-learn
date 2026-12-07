// 對話中「對方」的句子（需求 6）：練聽懂。只聽音 → 選中文，答完顯示原文。
import { meaningChoices } from '../engine/choices.js';
import { state } from '../state.js';
import { h } from '../ui/dom.js';
import { play, playButton } from '../ui/player.js';
import { rubyText } from '../ui/ruby.js';
import { choiceQuestion, continueButton } from './common.js';

const transcript = (line) => h('div', {}, h('div', { class: 'jp' }, rubyText(line.text, { size: 'big' })), h('p', { class: 'zh big' }, line.zh));

export const dialogueThemCard = {
  renderIntro(item, done) {
    play(item.data.audio);
    return h('div', { class: 'card' },
      h('p', { class: 'tag' }, `對話：${item.dialogue.title}・對方會說`),
      transcript(item.data),
      playButton(item.data.audio),
      continueButton(() => done(), '知道了'));
  },

  renderQuestion(item, done) {
    play(item.data.audio);
    return h('div', { class: 'card' },
      h('p', { class: 'tag' }, `${item.dialogue.title}：對方說了什麼？`),
      playButton(item.data.audio, '🔁 再聽一次'),
      choiceQuestion(meaningChoices(item, state.items), done, { afterAnswer: () => transcript(item.data) }));
  },
};
