import { dot, pct } from '../lib/format.ts';
import type { YearStat } from '../lib/metrics.ts';
import type { Model } from '../lib/model.ts';
import { TERMS, TERM_IDS } from '../lib/terms.ts';
import type { TermId } from '../lib/types.ts';
import { Signed, TERM_COLOR } from './ui.tsx';

interface Group { year: number; items: { id: TermId; y: YearStat }[] }

function note(id: TermId, y: YearStat): string | null {
  if (y.complete) return null;
  return id === 't1' ? `임기 종료 ${dot(y.to.date)}까지` : `진행 중 · ${dot(y.to.date)}까지`;
}

function Panel({ title, basis, groups, pick }: { title: string; basis: string; groups: Group[]; pick: (y: YearStat) => number }) {
  const values = groups.flatMap((g) => g.items.map((i) => pick(i.y)));
  const min = Math.min(0, ...values);
  const max = Math.max(0, ...values);
  const span = max - min || 1;
  const zero = ((0 - min) / span) * 100;
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-col gap-0.5">
        <h3 className="text-[13px] font-semibold">{title}</h3>
        <p className="text-[11px] text-ink-3">{basis}</p>
      </div>
      <ul className="flex flex-col gap-3">
        {groups.map((g) => (
          <li key={g.year} className="flex flex-col gap-1.5">
            <p className="text-xs text-ink-2">
              {g.year <= 4 ? `${g.year}년차` : '임기 마지막 달'} <span className="num text-ink-3">· {g.items.map((i) => i.y.calendarYear).join(' / ')}</span>
            </p>
            {g.items.map(({ id, y }) => {
              const v = pick(y);
              const w = (Math.abs(v) / span) * 100;
              const n = note(id, y);
              return (
                <div key={id} className="grid grid-cols-[2.25rem_minmax(0,1fr)_4.75rem] items-center gap-2" title={`${TERMS[id].name} ${y.calendarYear}: ${dot(y.from.date)} → ${dot(y.to.date)}`}>
                  <span className="text-[11px] text-ink-2">{TERMS[id].short}</span>
                  <div className="relative h-[14px]">
                    <span aria-hidden className="absolute inset-y-[-3px] w-px bg-axis" style={{ left: `${zero}%` }} />
                    <span aria-hidden className="absolute inset-y-0" style={{
                      left: `${v >= 0 ? zero : zero - w}%`, width: `max(${w}%, 2px)`, background: TERM_COLOR[id], opacity: y.complete ? 1 : 0.45,
                      borderRadius: v >= 0 ? '0 4px 4px 0' : '4px 0 0 4px',
                    }} />
                  </div>
                  <Signed v={v} text={pct(v)} className="text-right text-[13px] font-medium" />
                  {n && <p className="col-span-2 col-start-2 -mt-1 text-[10.5px] text-ink-3">{n}</p>}
                </div>
              );
            })}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function YearlyBars({ model, range, visible }: { model: Model; range: [number, number]; visible: Record<TermId, boolean> }) {
  const groups: Group[] = [];
  for (let k = 1; k <= 5; k++) {
    if (!(12 * (k - 1) < range[1] - 1e-6 && 12 * k > range[0] + 1e-6)) continue;
    const items = TERM_IDS.filter((id) => visible[id]).flatMap((id) => {
      const y = model.yearly[id].find((v) => v.year === k);
      return y ? [{ id, y }] : [];
    });
    if (items.length) groups.push({ year: k, items });
  }
  if (groups.length === 0) return <p className="text-xs text-ink-3">표시할 임기를 선택하세요.</p>;
  return (
    <div className="grid grid-cols-1 gap-x-10 gap-y-8 md:grid-cols-2">
      <Panel title="연도별 수익률" basis="전년 12월 말 → 그해 12월 말 (1년차는 취임 직전 종가부터)" groups={groups} pick={(y) => y.ret} />
      <Panel title="연말 기준 취임 후 누적 수익률" basis="취임 직전 종가 → 그해 12월 말" groups={groups} pick={(y) => y.cumRet} />
    </div>
  );
}
