import { dot, price } from '../lib/format.ts';
import type { Model } from '../lib/model.ts';

export function Header({ model }: { model: Model }) {
  const { series } = model;
  const facts: [string, string][] = [
    ['데이터 기준일', `${dot(series.t2.end.date)} 종가`],
    ['1기 기준값 (=100)', `${price(series.t1.base.close)} · ${dot(series.t1.base.date)}`],
    ['2기 기준값 (=100)', `${price(series.t2.base.close)} · ${dot(series.t2.base.date)}`],
    ['출처', 'Nasdaq 공식 (COMP 일별 종가)'],
  ];
  return (
    <header className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-ink-3">NASDAQ Composite · 취임 기준 정규화</p>
        <h1 className="text-[24px] font-bold leading-tight sm:text-[30px]">트럼프 1기와 2기, 같은 경과 월에서 본 나스닥</h1>
        <p className="max-w-[70ch] text-ink-2">
          취임일 직전 거래일 종가를 100으로 맞추고, 그 뒤 매월 마지막 거래일 종가를 이어 두 임기를 같은 시간축에 겹쳤습니다.
          2기는 수집한 마지막 거래일까지만 표시합니다.
        </p>
      </div>
      <dl className="grid grid-cols-1 gap-x-8 gap-y-2 border-t border-line pt-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
        {facts.map(([k, v]) => (
          <div key={k} className="flex min-w-0 flex-col gap-0.5">
            <dt className="text-ink-3">{k}</dt>
            <dd className="num text-[13px] text-ink">{v}</dd>
          </div>
        ))}
      </dl>
    </header>
  );
}
