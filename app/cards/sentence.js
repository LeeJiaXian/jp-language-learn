// 句型例句與對話「我方」的句子（需求 6）：練開口，自己評分。
// 對話句會先顯示對方的上一句，當作情境。
import { state } from '../state.js';
import { h } from '../ui/dom.js';
import { play, playButton } from '../ui/player.js';
import { rubyText } from '../ui/ruby.js';
import { actionBar, barPlayButton, continueButton, speakQuestion } from './common.js';

function grammarNotes(s) {
  const patterns = (s.grammar ?? []).map((id) => state.content.grammar.find((g) => g.id === id)).filter(Boolean);
  if (patterns.length === 0) return '';
  // D-041：句型下面加上用法說明（grammar.json 的 note）
  return h('div', { class: 'grammar' }, patterns.map((g) => h('div', { class: 'grammar-item' },
    h('p', {}, h('span', { class: 'pattern', lang: 'ja' }, g.pattern), `　${g.zh}`),
    g.note ? h('p', { class: 'grammar-note' }, g.note) : '')));
}

/** 對話的上一句（對方說的） */
function previousLine(item) {
  if (!item.prev) return '';
  const who = item.prev.speaker === 'me' ? '你' : '對方';
  return h('div', { class: 'prev' },
    h('p', { class: 'tag' }, `${item.dialogue.title}・${who}：`),
    rubyText(item.prev.text, { links: item.prev.links, words: item.prev.words, note: item.prev.note }),
    h('p', { class: 'zh' }, item.prev.zh),
    playButton(item.prev.audio, '▶'));
}

function makeSpeakCard(tagIntro) {
  return {
    renderIntro(item, done) {
      const s = item.data;
      play(s.audio);
      return h('div', { class: 'card' },
        h('p', { class: 'tag' }, tagIntro),
        previousLine(item),
        h('div', { class: 'jp' }, rubyText(s.text, { size: 'big', links: s.links, words: s.words, note: s.note })),
        h('p', { class: 'zh big' }, s.zh),
        grammarNotes(s),
        actionBar(barPlayButton(s.audio), continueButton(() => done(), '知道了')));
    },

    renderQuestion(item, done) {
      const s = item.data;
      if (item.prev) play(item.prev.audio);
      const bar = actionBar();
      return h('div', { class: 'card' },
        previousLine(item),
        speakQuestion({
          prompt: h('div', {}, h('p', { class: 'tag' }, '用日文說：'), h('p', { class: 'zh big' }, s.zh)),
          answer: () => h('div', {}, h('div', { class: 'jp' }, rubyText(s.text, { size: 'big', links: s.links, words: s.words, note: s.note })), grammarNotes(s)),
          audio: s.audio,
          bar,
        }, done),
        bar);
    },
  };
}

export const sentenceCard = makeSpeakCard('新句子');
export const dialogueMeCard = makeSpeakCard('對話：你要說的話');
