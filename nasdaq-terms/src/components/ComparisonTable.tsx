import { dot, idx, pct, pp, price } from '../lib/format.ts';
import type { Model } from '../lib/model.ts';
import type { TermId, TermPoint } from '../lib/types.ts';
import { isPartialMonth, monthRows, partialNote } from './MonthlyChart.tsx';
import { LineKey, Signed } from './ui.tsx';

const MONTHS = ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'];

function Cells({ p }: { p?: TermPoint }) {
  if (!p) return <td colSpan={5} className="text-center text-ink-3">데이터 없음</td>;
  return (
    <>
      <td className="num text-ink-2" title={isPartialMonth(p) ? partialNote(p) : undefined}>
        {dot(p.date)}{p.kind !== 'monthEnd' && <sup className="ml-0.5 text-ink-3">*</sup>}
      </td>
      <td className="num text-right">{price(p.close)}</td>
      <td className="num text-right">{idx(p.index)}</td>
      <td className="text-right"><Signed v={p.periodRet} text={pct(p.periodRet, 2)} /></td>
      <td className="text-right"><Signed v={p.cumRet} text={pct(p.cumRet)} /></td>
    </>
  );
}

export function ComparisonTable({ model, range, visible }: { model: Model; range: [number, number]; visible: Record<TermId, boolean> }) {
  const rows = monthRows(model, range);
  const { series } = model;
  const cols = ['날짜', '종가', '지수', '월간', '누적'];
  return (
    <div className="flex flex-col gap-3">
      <div className="max-h-[520px] overflow-auto rounded-lg border border-line" tabIndex={0} role="region" aria-label="동일 경과 월별 비교표 (가로로 넘길 수 있습니다)">
        <table className="data-table text-xs">
          <thead>
            <tr>
              <th rowSpan={2} className="sticky-col text-left" style={{ zIndex: 3 }}>경과 월</th>
              {visible.t1 && <th colSpan={5} className="border-l border-line text-left"><span className="inline-flex items-center gap-2"><LineKey term="t1" />트럼프 1기</span></th>}
              {visible.t2 && <th colSpan={5} className="border-l border-line text-left"><span className="inline-flex items-center gap-2"><LineKey term="t2" />트럼프 2기</span></th>}
              {visible.t1 && visible.t2 && <th rowSpan={2} className="border-l border-line text-right">누적 차이<br /><span className="font-normal text-ink-3">2기 − 1기</span></th>}
            </tr>
            <tr>
              {(['t1', 't2'] as TermId[]).filter((id) => visible[id]).flatMap((id) =>
                cols.map((c, i) => (
                  <th key={`${id}-${c}`} className={`${i === 0 ? 'border-l border-line text-left' : 'text-right'}`} style={{ top: 33 }}>{c}</th>
                )),
              )}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const cal = MONTHS[(r.n - 1) % 12];
              const yearEnd = r.n % 12 === 0;
              const comparable = r.p1 && r.p2 && r.p1.kind === 'monthEnd' && r.p2.kind === 'monthEnd';
              return (
                <tr key={r.n} className={yearEnd ? '[&>td]:border-b-axis' : undefined}>
                  <td className="sticky-col">
                    <span className="num font-medium text-ink">{r.n}</span>
                    <span className="ml-2 text-ink-3">{cal} 말{yearEnd ? ` · ${r.n / 12}년차` : ''}</span>
                  </td>
                  {visible.t1 && <Cells p={r.p1} />}
                  {visible.t2 && <Cells p={r.p2} />}
                  {visible.t1 && visible.t2 && (
                    <td className="border-l border-line text-right">
                      {comparable ? <Signed v={r.p2!.cumRet - r.p1!.cumRet} text={pp(r.p2!.cumRet - r.p1!.cumRet)} /> : <span className="text-ink-3">–</span>}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-[11px] leading-relaxed text-ink-3">
        * 월말이 아닌 관측: 2기 {dot(series.t2.end.date)}({series.t2.end.kind === 'partial' ? '진행 중인 달의 최신 종가' : '월말'}),
        1기 {dot(series.t1.end.date)}(임기 종료 전날 종가). 이 행은 기간이 달라 누적 차이를 계산하지 않습니다.
        1번째 달의 월간 수익률은 취임 직전 종가에서 1월 말까지입니다.
      </p>
    </div>
  );
}
