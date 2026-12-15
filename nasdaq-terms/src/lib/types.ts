export type TermId = 't1' | 't2';

/** [날짜 YYYY-MM-DD, 종가] */
export type DailyRow = [string, number];

export interface CrossCheck {
  source: string;
  status: 'ok' | 'unavailable';
  detail: string;
  checkedAt: string;
}

export interface Dataset {
  meta: {
    index: string;
    symbol: string;
    aliases: string[];
    field: string;
    source: { name: string; page: string; api: string; request: string | null };
    input: 'api' | 'file';
    fetchedAt: string;
    sourceFirstDate: string;
    sourceLastDate: string;
    sourceRows: number;
    crossCheck: CrossCheck | null;
  };
  terms: Record<TermId, DailyRow[]>;
}

export interface TermDef {
  id: TermId;
  name: string;
  short: string;
  /** 취임일 */
  inauguration: string;
  /** 후임(또는 다음 임기) 취임일 — 이 날부터는 임기 밖 */
  nextInauguration: string;
}

export type PointKind = 'base' | 'monthEnd' | 'partial' | 'termEnd';

/** 월 단위 관측점 */
export interface TermPoint {
  /** 경과 월: 0 = 기준(취임 직전 거래일), n = 취임 후 n번째 달력 월 (1 = 취임한 1월) */
  n: number;
  /** 차트 x 좌표. 월말 = n, 월중(최신·임기 종료) = (n-1) + 일/그 달 일수 */
  x: number;
  kind: PointKind;
  date: string;
  close: number;
  /** 기준값 = 100 으로 정규화한 지수 */
  index: number;
  /** 기준값 대비 누적 수익률 (0.25 = +25%) */
  cumRet: number;
  /** 직전 관측점(직전 월말 또는 기준) 대비 수익률. 기준점은 null */
  periodRet: number | null;
  /** 취임일로부터 달력 일수 (기준점은 음수) */
  daysSince: number;
  /** YYYY-MM */
  ym: string;
}

/** 일별 관측점 (급락 구간·일별 기준 지표용) */
export interface DailyPoint {
  date: string;
  close: number;
  index: number;
  cumRet: number;
  daysSince: number;
  x: number;
}

export interface TermSeries {
  term: TermDef;
  base: TermPoint;
  /** 기준점 + 월말들 + (있다면) 마지막 월중 관측점 */
  points: TermPoint[];
  /** 기준일부터 임기 안 마지막 거래일까지 */
  daily: DailyPoint[];
  /** 마지막으로 끝난 월말의 n */
  lastCompleteN: number;
  /** 임기 안 마지막 관측점 (월말 · 최신 월중 · 임기 종료 중 하나) */
  end: TermPoint;
}
