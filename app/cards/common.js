// 卡片模組共用的畫面片段。
//
// 卡片模組介面（需求 14：加新題型＝寫一個模組並登記到 registry.js）：
//   renderIntro(item, done)      介紹畫面；使用者按「知道了」時呼叫 done()
//   renderQuestion(item, done)   出題畫面；作答並看完回饋後呼叫 done(correct)
//
// 單手操作：播放與主要按鈕（知道了、繼續、看答案、評分）一律放在固定於畫面底部的 actionBar。
import { h } from '../ui/dom.js';
import { play } from '../ui/player.js';

/** 固定在畫面底部的按鈕列 */
export function actionBar(...buttons) {
  return h('div', { class: 'actions' }, buttons);
}

export function continueButton(onclick, label = '繼續') {
  const btn = h('button', { class: 'primary main', type: 'button', onclick }, label);
  queueMicrotask(() => btn.focus());
  return btn;
}

/** 底部列的播放鍵 */
export function barPlayButton(file, label = '▶ 播放') {
  return h('button', { class: 'play bar-play', type: 'button', onclick: () => play(file) }, label);
}

/**
 * 4 選 1：選項放在底部列（拇指範圍內），選了之後標出對錯、可選擇播放音檔，再在底部列顯示「繼續」。
 * 回傳要放在卡片內容區的回饋區塊（答對／答錯、補充說明）。
 * @param {Array<{label: string, correct: boolean}>} choices
 * @param {(correct: boolean) => void} done
 * @param {{bar: HTMLElement, afterAnswer?: (correct: boolean) => Node | null, audio?: string, lang?: string}} opts
 *   bar：這張卡片的底部列；audio：作答後要播放的音檔（並在底部列放播放鍵）
 */
export function choiceQuestion(choices, done, { bar, afterAnswer, audio, lang }) {
  const feedback = h('div', { class: 'feedback' });
  const buttons = choices.map((c, i) => h('button', {
    class: 'choice', type: 'button', lang,
    'data-correct': c.correct, // 給無頭瀏覽器實測（smoke.js）依正解作答用
    onclick: () => {
      for (const b of buttons) b.disabled = true;
      buttons.forEach((b, j) => {
        if (choices[j].correct) b.classList.add('right');
      });
      if (!c.correct) buttons[i].classList.add('wrong');
      if (audio) {
        play(audio);
        if (!bar.querySelector('.bar-play')) bar.append(barPlayButton(audio));
      }
      feedback.replaceChildren(
        h('p', { class: c.correct ? 'ok' : 'ng' }, c.correct ? '答對了' : '答錯了'),
        afterAnswer?.(c.correct) ?? '',
      );
      bar.append(continueButton(() => done(c.correct)));
    },
  }, c.label));
  // 選項文字長（例如整句中文）就一列一個，免得擠成兩欄
  const long = choices.some((c) => [...c.label].length > 8);
  bar.prepend(h('div', { class: long ? 'choices single' : 'choices' }, buttons));
  return feedback;
}

/**
 * 開口題（需求 6）：看中文 → 說出日文 → 顯示答案並播放 → 自己評分。
 * @param {{prompt: Node, answer: () => Node, audio: string, bar: HTMLElement}} p
 */
export function speakQuestion({ prompt, answer, audio, bar }, done) {
  const area = h('div', { class: 'answer' });
  bar.replaceChildren(h('button', {
    class: 'primary main', type: 'button',
    onclick: () => {
      play(audio);
      area.replaceChildren(answer());
      bar.replaceChildren(
        barPlayButton(audio, '🔁 再聽一次'),
        h('button', { class: 'grade-ng', type: 'button', onclick: () => done(false) }, '沒說出來'),
        h('button', { class: 'grade-ok', type: 'button', onclick: () => done(true) }, '說出來了'),
      );
    },
  }, '說完了，看答案'));
  return h('div', { class: 'speak' }, prompt, h('p', { class: 'hint' }, '先試著用日文說出來'), area);
}
