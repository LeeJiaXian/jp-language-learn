// 告示卡（需求 9）：看告示 → 選意思，不要求會說。答完播放發音並顯示補充說明。
import { meaningChoices } from '../engine/choices.js';
import { state } from '../state.js';
import { h } from '../ui/dom.js';
import { play } from '../ui/player.js';
import { signBoard } from '../ui/visual.js';
import { actionBar, barPlayButton, choiceQuestion, continueButton } from './common.js';

const meaning = (s) => h('div', {}, h('p', { class: 'zh big' }, s.zh), s.note ? h('p', { class: 'hint' }, s.note) : '');

export const signCard = {
  renderIntro(item, done) {
    const s = item.data;
    play(s.audio);
    return h('div', { class: 'card' },
      h('p', { class: 'tag' }, '新告示'),
      signBoard(s),
      meaning(s),
      actionBar(barPlayButton(s.audio), continueButton(() => done(), '知道了')));
  },

  renderQuestion(item, done) {
    const s = item.data;
    const bar = actionBar();
    return h('div', { class: 'card' },
      h('p', { class: 'tag' }, '這個告示是什麼意思？'),
      signBoard(s),
      choiceQuestion(meaningChoices(item, state.items), done, { bar, audio: s.audio, afterAnswer: () => meaning(s) }),
      bar);
  },
};
