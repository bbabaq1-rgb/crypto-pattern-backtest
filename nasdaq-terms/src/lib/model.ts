/** 수집본(JSON) → 화면이 쓰는 계산 결과 한 벌. 컴포넌트는 여기서 나온 값만 그린다. */
import { dailyAtDays, findDrawdowns, windowStats, yearlyStats, type DrawdownEpisode, type WindowStats, type YearStat } from './metrics.ts';
import { buildTermSeries, mergeRows, type ChartRow } from './series.ts';
import { TERMS } from './terms.ts';
import type { DailyPoint, Dataset, TermId, TermPoint, TermSeries } from './types.ts';

/** 표·차트에 '주요 급락'으로 올리는 기준: 일별 종가 고점 대비 -10% 이상 */
export const DRAWDOWN_THRESHOLD = -0.1;

export interface Model {
  meta: Dataset['meta'];
  series: Record<TermId, TermSeries>;
  rows: ChartRow[];
  /** 일별 종가 기준 -10% 이상 하락 구간 */
  episodes: Record<TermId, DrawdownEpisode[]>;
  stats: {
    /** 2기: 취임 ~ 최신 */
    t2: WindowStats;
    /** 1기: 취임 ~ 2기 최신과 같은 경과일 */
    t1Same: WindowStats;
    /** 1기: 임기 전체 */
    t1Full: WindowStats;
  };
  /** 두 임기 모두 끝난 마지막 월말 */
  commonMonth: { n: number; p1: TermPoint; p2: TermPoint };
  /** 2기 최신과 같은 경과일의 1기 일별 관측점 */
  sameDay: { days: number; d1: DailyPoint; d2: DailyPoint };
  yearly: Record<TermId, YearStat[]>;
  /** 2기 데이터가 있는 마지막 x */
  commonXMax: number;
}

export function buildModel(data: Dataset): Model {
  const s1 = buildTermSeries(data.terms.t1, TERMS.t1);
  const s2 = buildTermSeries(data.terms.t2, TERMS.t2);
  const n = Math.min(s1.lastCompleteN, s2.lastCompleteN);
  const at = (s: TermSeries) => s.points.find((p) => p.n === n && (p.kind === 'monthEnd' || p.kind === 'base'))!;
  const days = Math.min(s1.end.daysSince, s2.end.daysSince);
  const d1 = dailyAtDays(s1, days)!;
  const d2 = dailyAtDays(s2, days)!;
  const big = (s: TermSeries) => findDrawdowns(s.daily).filter((e) => e.depth <= DRAWDOWN_THRESHOLD);
  return {
    meta: data.meta,
    series: { t1: s1, t2: s2 },
    rows: mergeRows(s1, s2),
    episodes: { t1: big(s1), t2: big(s2) },
    stats: { t2: windowStats(s2, days), t1Same: windowStats(s1, days), t1Full: windowStats(s1) },
    commonMonth: { n, p1: at(s1), p2: at(s2) },
    sameDay: { days, d1, d2 },
    yearly: { t1: yearlyStats(s1), t2: yearlyStats(s2) },
    commonXMax: s2.end.x,
  };
}
