// 假名卡（需求 1）：隨機出「看假名 → 選拼音，答完播放發音」或「聽發音 → 選假名」。
// 發音是「假名、例字」（D-020）。錯誤選項優先從易混淆組抽。
import { kanaChoices } from '../engine/choices.js';
import { state } from '../state.js';
import { h } from '../ui/dom.js';
import { play } from '../ui/player.js';
import { rubyText } from '../ui/ruby.js';
import { actionBar, barPlayButton, choiceQuestion, continueButton } from './common.js';

const scriptName = (k) => (k.script === 'hira' ? '平假名' : '片假名');

export const kanaCard = {
  renderIntro(item, done) {
    const k = item.data;
    play(k.audio);
    return h('div', { class: 'card kana-card' },
      h('p', { class: 'tag' }, `新假名・${scriptName(k)}`),
      h('div', { class: 'kana-big', lang: 'ja' }, k.kana),
      h('p', { class: 'romaji-big' }, k.romaji),
      k.example ? h('div', { class: 'example kana-example' }, h('span', { class: 'label' }, '例字'), rubyText(k.example, { size: 'big' })) : '',
      k.example?.includes('ー') ? h('p', { class: 'hint' }, 'ー＝把前一個音拉長一拍') : '',
      actionBar(barPlayButton(k.audio), continueButton(() => done(), '知道了')));
  },

  renderQuestion(item, done) {
    const k = item.data;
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
