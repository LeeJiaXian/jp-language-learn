// 固定階梯 SRS（D-004）：間隔 1、3、7、14、30、60 天。
// 學習紀錄 progress：{ id, stage: 1..6, due: 'YYYY-MM-DD', introducedOn, lastAnswered, lapses }
import { addDays } from './dates.js';

export const LADDER = [1, 3, 7, 14, 30, 60];
export const MAX_STAGE = LADDER.length;
/** 假名第 3 階以上（下次間隔 ≥ 7 天）算熟練 */
export const MASTERY_STAGE = 3;

/** 新項目當場測驗答對後進入第 1 階（明天複習） */
export function enterSrs(id, today) {
  return { id, stage: 1, due: addDays(today, LADDER[0]), introducedOn: today, lastAnswered: today, lapses: 0 };
}

/** 複習作答：答對升一階（最高第 6 階），答錯退回第 1 階 */
export function answerReview(progress, correct, today) {
  const stage = correct ? Math.min(progress.stage + 1, MAX_STAGE) : 1;
  return {
    ...progress,
    stage,
    due: addDays(today, LADDER[stage - 1]),
    lastAnswered: today,
    lapses: progress.lapses + (correct ? 0 : 1),
  };
}

export function isDue(progress, today) {
  return Boolean(progress) && progress.due <= today;
}

export function isMastered(progress) {
  return Boolean(progress) && progress.stage >= MASTERY_STAGE;
}
