import type { TermDef, TermId } from './types.ts';

export const TERMS: Record<TermId, TermDef> = {
  t1: { id: 't1', name: '트럼프 1기', short: '1기', inauguration: '2017-01-20', nextInauguration: '2021-01-20' },
  t2: { id: 't2', name: '트럼프 2기', short: '2기', inauguration: '2025-01-20', nextInauguration: '2029-01-20' },
};

export const TERM_IDS: TermId[] = ['t1', 't2'];

/** 차트 x축의 끝: 48번째 월말(4년차 12월 말) 뒤 임기 종료(1월 19일)까지 */
export const X_MAX = 49;
