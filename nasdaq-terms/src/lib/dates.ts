/** 날짜 문자열(YYYY-MM-DD)을 UTC 기준으로만 다룬다 — 시간대에 따라 하루가 밀리지 않게. */

export const toUtc = (d: string): number => Date.parse(`${d}T00:00:00Z`);

export const daysBetween = (from: string, to: string): number => Math.round((toUtc(to) - toUtc(from)) / 86_400_000);

export const ymOf = (d: string): string => d.slice(0, 7);

export const dayOf = (d: string): number => Number(d.slice(8, 10));

export const daysInMonth = (ym: string): number => {
  const [y, m] = ym.split('-').map(Number);
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
};

/** 그 달의 마지막 평일(월~금). 휴장일은 모른다 — 월말 완결 여부를 보수적으로 판단하는 데만 쓴다. */
export const lastWeekdayOfMonth = (ym: string): string => {
  const [y, m] = ym.split('-').map(Number);
  const d = new Date(Date.UTC(y, m, 0));
  while (d.getUTCDay() === 0 || d.getUTCDay() === 6) d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
};
