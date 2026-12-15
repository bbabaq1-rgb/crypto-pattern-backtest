import type { ReactNode } from 'react';
import { dot, pct, pp } from '../lib/format.ts';
import type { WindowStats } from '../lib/metrics.ts';
import type { Model } from '../lib/model.ts';
import type { TermId } from '../lib/types.ts';
import { LineKey, Signed } from './ui.tsx';

interface Row {
  term?: TermId;
  who: string;
  value: ReactNode;
  detail?: string;
}

function Tile({ label, basis, rows }: { label: string; basis: string; rows: Row[] }) {
  return (
    <div className="flex min-w-0 flex-col gap-3 rounded-xl border border-line bg-surface p-4">
      <div className="flex flex-col gap-0.5">
        <h3 className="text-[13px] font-semibold text-ink">{label}</h3>
        <p className="text-[11px] leading-snug text-ink-3">{basis}</p>
      </div>
      <ul className="flex flex-col gap-2.5">
        {rows.map((r) => (
          <li key={r.who} className="flex flex-col gap-0.5">
            <div className="flex items-baseline justify-between gap-3">
              <span className="flex min-w-0 items-center gap-2 text-xs text-ink-2">
                {r.term && <LineKey term={r.term} />}
                <span className="truncate">{r.who}</span>
              </span>
              <span className="text-[18px] font-semibold leading-none">{r.value}</span>
            </div>
            {r.detail && <p className="num text-right text-[11px] text-ink-3">{r.detail}</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}

const n0 = (v: number) => v.toLocaleString('en-US');

export function KpiGrid({ model }: { model: Model }) {
  const { stats, sameDay, commonMonth, series } = model;
  const { t2, t1Same, t1Full } = stats;
  const days = sameDay.days;
  const sameWho = `1기 · 같은 ${n0(days)}일차까지`;

  const best = (w: WindowStats): Row['detail'] =>
    `${w.bestMonthly.n}번째 월말 ${dot(w.bestMonthly.date)} · 일별 최고 ${pct(w.bestDaily.cumRet)} (${dot(w.bestDaily.date)})`;
  const mdd = (w: WindowStats): Row['detail'] =>
    w.mddDaily ? `${dot(w.mddDaily.peak.date)} → ${dot(w.mddDaily.trough.date)} · 월말 종가 기준 ${pct(w.mddMonthly?.depth ?? 0)}` : '하락 없음';
  const peak = (w: WindowStats): Row['detail'] => `취임 후 ${n0(w.bestDaily.daysSince)}일 · 지수 ${w.bestDaily.index.toFixed(1)}`;

  const dDay = sameDay.d2.cumRet - sameDay.d1.cumRet;
  const dMonth = commonMonth.p2.cumRet - commonMonth.p1.cumRet;

  return (
    <section aria-label="핵심 지표" className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <Tile
        label="취임 후 누적 수익률"
        basis="기준값 대비 · 2기는 현재까지, 1기는 임기 전체 (기간이 다릅니다)"
        rows={[
          { term: 't2', who: '2기 · 현재까지', value: <Signed v={t2.cumRet} text={pct(t2.cumRet)} />, detail: `${dot(t2.end.date)} · 취임 후 ${n0(t2.end.daysSince)}일` },
          { term: 't1', who: '1기 · 임기 전체', value: <Signed v={t1Full.cumRet} text={pct(t1Full.cumRet)} />, detail: `${dot(t1Full.end.date)} · 취임 후 ${n0(t1Full.end.daysSince)}일` },
        ]}
      />
      <Tile
        label="현재까지의 상승률"
        basis={`같은 경과일 기준 · 취임 후 ${n0(days)}일차 종가`}
        rows={[
          { term: 't2', who: '2기', value: <Signed v={sameDay.d2.cumRet} text={pct(sameDay.d2.cumRet)} />, detail: `${dot(sameDay.d2.date)} · 지수 ${sameDay.d2.index.toFixed(1)}` },
          { term: 't1', who: '1기 · 같은 시점', value: <Signed v={sameDay.d1.cumRet} text={pct(sameDay.d1.cumRet)} />, detail: `${dot(sameDay.d1.date)} · 지수 ${sameDay.d1.index.toFixed(1)}` },
        ]}
      />
      <Tile
        label="동일 경과 기간 수익률 차이"
        basis="2기 누적 수익률 − 1기 누적 수익률"
        rows={[
          { who: `같은 경과일 (${n0(days)}일차)`, value: <Signed v={dDay} text={pp(dDay)} />, detail: `2기 ${pct(sameDay.d2.cumRet)} · 1기 ${pct(sameDay.d1.cumRet)}` },
          { who: `같은 월말 (${commonMonth.n}번째 월말)`, value: <Signed v={dMonth} text={pp(dMonth)} />, detail: `2기 ${pct(commonMonth.p2.cumRet)} · 1기 ${pct(commonMonth.p1.cumRet)}` },
        ]}
      />
      <Tile
        label="최고 상승률"
        basis="월말 종가 기준 최고 누적 수익률"
        rows={[
          { term: 't2', who: '2기', value: <Signed v={t2.bestMonthly.cumRet} text={pct(t2.bestMonthly.cumRet)} />, detail: best(t2) },
          { term: 't1', who: sameWho, value: <Signed v={t1Same.bestMonthly.cumRet} text={pct(t1Same.bestMonthly.cumRet)} />, detail: best(t1Same) },
          { term: 't1', who: '1기 · 임기 전체', value: <Signed v={t1Full.bestMonthly.cumRet} text={pct(t1Full.bestMonthly.cumRet)} />, detail: best(t1Full) },
        ]}
      />
      <Tile
        label="최대 낙폭 (MDD)"
        basis="일별 종가 기준 고점 대비 최대 하락 · 월말 기준 병기"
        rows={[
          { term: 't2', who: '2기', value: <Signed v={t2.mddDaily?.depth} text={pct(t2.mddDaily?.depth ?? 0)} />, detail: mdd(t2) },
          { term: 't1', who: sameWho, value: <Signed v={t1Same.mddDaily?.depth} text={pct(t1Same.mddDaily?.depth ?? 0)} />, detail: mdd(t1Same) },
          { term: 't1', who: '1기 · 임기 전체', value: <Signed v={t1Full.mddDaily?.depth} text={pct(t1Full.mddDaily?.depth ?? 0)} />, detail: mdd(t1Full) },
        ]}
      />
      <Tile
        label="최고점 도달 시점"
        basis="일별 종가가 가장 높았던 날"
        rows={[
          { term: 't2', who: '2기', value: <span className="num">{dot(t2.bestDaily.date)}</span>, detail: peak(t2) },
          { term: 't1', who: sameWho, value: <span className="num">{dot(t1Same.bestDaily.date)}</span>, detail: peak(t1Same) },
          { term: 't1', who: '1기 · 임기 전체', value: <span className="num">{dot(t1Full.bestDaily.date)}</span>, detail: peak(t1Full) },
        ]}
      />
      <p className="text-[11px] leading-relaxed text-ink-3 sm:col-span-2 lg:col-span-3">
        2기 데이터는 {series.t2.end.n}번째 {series.t2.end.kind === 'partial' ? '달 중간' : '월말'}({dot(series.t2.end.date)})까지입니다. 그 뒤 구간은 1기만 있으므로 두 임기를 직접 견줄 수 있는 범위는
        취임 후 {n0(days)}일(마지막으로 끝난 월말은 {commonMonth.n}번째)까지입니다.
      </p>
    </section>
  );
}
