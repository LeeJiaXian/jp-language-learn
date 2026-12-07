// 卡片模組共用的畫面片段。
//
// 卡片模組介面（需求 14：加新題型＝寫一個模組並登記到 registry.js）：
//   renderIntro(item, done)      介紹畫面；使用者按「知道了」時呼叫 done()
//   renderQuestion(item, done)   出題畫面；作答並看完回饋後呼叫 done(correct)
import { h } from '../ui/dom.js';
import { play } from '../ui/player.js';

export function continueButton(onclick, label = '繼續') {
  const btn = h('button', { class: 'primary', type: 'button', onclick }, label);
  queueMicrotask(() => btn.focus());
  return btn;
}

/**
 * 4 選 1：選了之後標出對錯、可選擇播放音檔，再顯示「繼續」。
 * @param {Array<{label: string, correct: boolean}>} choices
 * @param {(correct: boolean) => void} done
 * @param {{afterAnswer?: (correct: boolean) => Node | null, audio?: string, lang?: string}} [opts]
 */
export function choiceQuestion(choices, done, { afterAnswer, audio, lang } = {}) {
  const feedback = h('div', { class: 'feedback' });
  const buttons = choices.map((c) => h('button', {
    class: 'choice', type: 'button', lang,
    onclick: () => {
      for (const b of buttons) b.disabled = true;
      buttons.forEach((b, i) => {
        if (choices[i].correct) b.classList.add('right');
      });
      if (!c.correct) buttonOf(c).classList.add('wrong');
      if (audio) play(audio);
      feedback.replaceChildren(
        h('p', { class: c.correct ? 'ok' : 'ng' }, c.correct ? '答對了' : '答錯了'),
        afterAnswer?.(c.correct) ?? '',
        continueButton(() => done(c.correct)),
      );
    },
  }, c.label));
  const buttonOf = (c) => buttons[choices.indexOf(c)];
  return h('div', { class: 'choices-wrap' }, h('div', { class: 'choices' }, buttons), feedback);
}

/**
 * 開口題（需求 6）：看中文 → 說出日文 → 顯示答案並播放 → 自己評分。
 * @param {{prompt: Node, answer: () => Node, audio: string}} p
 */
export function speakQuestion({ prompt, answer, audio }, done) {
  const area = h('div', { class: 'answer' });
  const reveal = h('button', {
    class: 'primary', type: 'button',
    onclick: () => {
      play(audio);
      area.replaceChildren(
        answer(),
        h('div', { class: 'grade' },
          h('button', { class: 'grade-ok', type: 'button', onclick: () => done(true) }, '說出來了'),
          h('button', { class: 'grade-ng', type: 'button', onclick: () => done(false) }, '沒說出來')),
      );
    },
  }, '說完了，看答案');
  area.append(reveal);
  return h('div', { class: 'speak' }, prompt, h('p', { class: 'hint' }, '先試著用日文說出來'), area);
}
