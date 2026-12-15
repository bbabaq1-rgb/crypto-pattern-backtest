/** KPI · 낙폭 · 연도별 집계 (순수 함수 — 화면 코드와 분리) */
import type { DailyPoint, TermPoint, TermSeries } from './types.ts';

export interface PricePoint { date: string; close: number }

export interface MaxDrawdown<T extends PricePoint> { depth: number; peak: T; trough: T }

/** 고점 대비 최대 낙폭 (음수). 점이 2개 미만이거나 하락이 없으면 null */
export function maxDrawdown<T extends PricePoint>(points: T[]): MaxDrawdown<T> | null {
  let peak = points[0];
  let best: MaxDrawdown<T> | null = null;
  for (const p of points) {
    if (p.close >= peak.close) { peak = p; continue; }
    const depth = p.close / peak.close - 1;
    if (!best || depth < best.depth) best = { depth, peak, trough: p };
  }
  return best;
}

export interface DrawdownEpisode {
  peak: DailyPoint;
  trough: DailyPoint;
  /** 전고점을 종가로 다시 넘은 첫 거래일. 창 안에서 회복하지 못했으면 null */
  recovery: DailyPoint | null;
  /** 창의 마지막 거래일 (미회복일 때 '지금까지'의 기준) */
  last: DailyPoint;
  depth: number;
  daysDown: number;
  daysToRecover: number | null;
  /** 저점 → 회복일(또는 미회복이면 마지막 거래일) 수익률 */
  rebound: number;
}

/** 일별 종가 기준: 고점 → 저점 → 전고점 회복까지를 한 구간으로 묶는다 */
export function findDrawdowns(daily: DailyPoint[]): DrawdownEpisode[] {
  const out: DrawdownEpisode[] = [];
  if (daily.length === 0) return out;
  const last = daily[daily.length - 1];
  let peak = daily[0];
  let trough: DailyPoint | null = null;
  const push = (recovery: DailyPoint | null) => {
    if (!trough) return;
    out.push({
      peak, trough, recovery, last,
      depth: trough.close / peak.close - 1,
      daysDown: trough.daysSince - peak.daysSince,
      daysToRecover: recovery ? recovery.daysSince - trough.daysSince : null,
      rebound: (recovery ?? last).close / trough.close - 1,
    });
  };
  for (const p of daily.slice(1)) {
    if (p.close >= peak.close) { push(p); peak = p; trough = null; }
    else if (!trough || p.close < trough.close) trough = p;
  }
  push(null);
  return out;
}

export interface WindowStats {
  /** 창의 끝 (같은 경과일로 자른 경우 그날의 일별 종가) */
  end: DailyPoint;
  cumRet: number;
  /** 월말 종가 기준 최고 누적 수익률과 그 시점 */
  bestMonthly: TermPoint;
  /** 일별 종가 기준 최고 누적 수익률과 그 시점 */
  bestDaily: DailyPoint;
  mddMonthly: MaxDrawdown<TermPoint> | null;
  mddDaily: MaxDrawdown<DailyPoint> | null;
}

/**
 * 취임부터 maxDays(취임 후 달력 일수)까지의 지표. maxDays 를 주지 않으면 임기 안 전체.
 * 월말 기준 지표는 그 창 안에서 끝난 월말(+기준점)만 쓴다.
 */
export function windowStats(s: TermSeries, maxDays?: number): WindowStats {
  const daily = maxDays == null ? s.daily : s.daily.filter((d) => d.daysSince <= maxDays);
  const end = daily[daily.length - 1];
  const monthly = s.points.filter((p) => (p.kind === 'base' || p.kind === 'monthEnd') && p.daysSince <= end.daysSince);
  return {
    end,
    cumRet: end.cumRet,
    bestMonthly: monthly.reduce((a, b) => (b.cumRet > a.cumRet ? b : a)),
    bestDaily: daily.reduce((a, b) => (b.cumRet > a.cumRet ? b : a)),
    mddMonthly: maxDrawdown(monthly),
    mddDaily: maxDrawdown(daily),
  };
}

export interface YearStat {
  /** 임기 n년차 (5 = 1기의 2021년 1월 1~19일) */
  year: number;
  calendarYear: number;
  from: TermPoint;
  to: TermPoint;
  /** 그 해 수익률 (1년차는 기준값부터) */
  ret: number;
  /** 그 해 끝의 취임 후 누적 수익률 */
  cumRet: number;
  /** 12월 말까지 끝난 해인가 */
  complete: boolean;
}

/** 달력 연도별: 1년차 = 기준값 → 그해 12월 말, 2년차 = 12월 말 → 12월 말 … */
export function yearlyStats(s: TermSeries): YearStat[] {
  const byN = new Map(s.points.filter((p) => p.kind !== 'partial' && p.kind !== 'termEnd').map((p) => [p.n, p]));
  const out: YearStat[] = [];
  const y0 = Number(s.term.inauguration.slice(0, 4));
  for (let k = 1; ; k++) {
    const from = byN.get(12 * (k - 1));
    if (!from) break;
    const full = byN.get(12 * k);
    const to = full ?? (s.end.n > 12 * (k - 1) ? s.end : undefined);
    if (!to || to === from) break;
    out.push({ year: k, calendarYear: y0 + k - 1, from, to, ret: to.close / from.close - 1, cumRet: to.cumRet, complete: !!full });
    if (!full) break;
  }
  return out;
}

/** 취임 후 같은 달력 일수에 해당하는 일별 관측점 (그날이 휴장이면 그 직전 거래일) */
export function dailyAtDays(s: TermSeries, days: number): DailyPoint | null {
  let hit: DailyPoint | null = null;
  for (const d of s.daily) { if (d.daysSince <= days) hit = d; else break; }
  return hit;
}
