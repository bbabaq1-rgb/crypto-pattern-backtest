import { SOURCE_REVIEW, SOURCE_REVIEW_DATE } from '../data/source-review.ts';
import { dot, price } from '../lib/format.ts';
import type { Model } from '../lib/model.ts';

export function Methodology({ model }: { model: Model }) {
  const { meta, series, sameDay, commonMonth } = model;
  const t1 = series.t1;
  const t2 = series.t2;
  const fetched = meta.fetchedAt.slice(0, 16).replace('T', ' ');
  const rules: [string, string][] = [
    ['지수', `NASDAQ Composite (${meta.symbol}, Yahoo 표기 ${meta.aliases.join(', ')}) · 일별 종가(Close/Last)`],
    ['기준값 (0개월 = 100)', `취임일 직전 거래일 종가 — 1기 ${dot(t1.base.date)} ${price(t1.base.close)}, 2기 ${dot(t2.base.date)} ${price(t2.base.close)} (2025.01.20은 휴장)`],
    ['경과 월 n', '취임 후 n번째 달력 월의 마지막 거래일 종가. 1 = 취임한 1월 말, 12 = 그해 12월 말(1년차 말), 48 = 4년차 12월 말. 두 임기 모두 1월 20일 취임이라 같은 n은 같은 달력 위치입니다.'],
    ['첫 구간', '0 → 1은 취임 직전 종가에서 1월 말까지로 한 달보다 짧습니다(약 11~14일).'],
    ['1기 끝', `후임 취임(2021.01.20) 전날 ${dot(t1.end.date)} 종가 ${price(t1.end.close)}. 월말이 아니므로 48과 49 사이에 따로 표시합니다.`],
    ['2기 끝', `수집한 마지막 거래일 ${dot(t2.end.date)} 종가 ${price(t2.end.close)}. ${t2.end.kind === 'partial' ? '이 달은 아직 끝나지 않아 월말로 세지 않습니다.' : ''}`],
    ['비교 가능한 구간', `두 임기 데이터가 모두 있는 범위는 취임 후 ${sameDay.days}일(마지막으로 끝난 월말은 ${commonMonth.n}번째)까지입니다. 그 뒤는 1기만 있어 음영으로 구분했습니다.`],
    ['급락 구간·MDD', '월말 종가만으로는 고점과 저점을 찾을 수 없어 같은 출처의 일별 종가로 계산했습니다. 고점 대비 −10% 이상 하락을 주요 급락으로 표시합니다.'],
    ['추정값', '보간·추정·임의 입력 값은 없습니다. 선은 실제 관측점을 직선으로 이은 것입니다.'],
  ];
  return (
    <section aria-labelledby="method-h" className="flex flex-col gap-5 border-t border-line pt-6">
      <h2 id="method-h" className="text-[15px] font-semibold">기준과 출처</h2>
      <dl className="grid grid-cols-1 gap-x-10 gap-y-3 md:grid-cols-2">
        {rules.map(([k, v]) => (
          <div key={k} className="flex min-w-0 flex-col gap-0.5">
            <dt className="text-xs font-medium text-ink-2">{k}</dt>
            <dd className="text-xs leading-relaxed text-ink-3">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-col gap-2">
        <h3 className="text-xs font-medium text-ink-2">출처 검토 ({dot(SOURCE_REVIEW_DATE)})</h3>
        <ul className="flex flex-col gap-1.5">
          {SOURCE_REVIEW.map((s) => (
            <li key={s.name} className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 text-xs">
              <span className={`inline-flex h-5 items-center rounded border px-1.5 text-[10.5px] font-medium ${s.status === 'used' ? 'border-up/40 text-up' : 'border-axis text-ink-2'}`}>
                {s.status === 'used' ? '✓ 사용' : '확인 불가'}
              </span>
              <span className="text-ink">{s.name}</span>
              <span className="text-ink-3">{s.note}</span>
            </li>
          ))}
        </ul>
        {meta.crossCheck && (
          <p className="text-xs text-ink-3">자동 교차 검증: {meta.crossCheck.source} — {meta.crossCheck.status === 'ok' ? '일치 확인' : '확인 불가'} ({meta.crossCheck.detail})</p>
        )}
        <p className="num text-[11px] leading-relaxed text-ink-3">
          수집 {fetched} UTC · 출처 범위 {dot(meta.sourceFirstDate)} ~ {dot(meta.sourceLastDate)} ({meta.sourceRows.toLocaleString('en-US')}거래일) ·{' '}
          <a className="underline decoration-axis underline-offset-2 hover:text-ink-2" href={meta.source.page} target="_blank" rel="noreferrer">nasdaq.com Historical Data</a>
        </p>
        <p className="text-[11px] text-ink-3">과거 지수 흐름을 나란히 놓은 자료이며 앞으로의 수익을 뜻하지 않습니다.</p>
      </div>
    </section>
  );
}
