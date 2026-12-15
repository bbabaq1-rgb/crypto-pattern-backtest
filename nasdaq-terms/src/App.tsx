import { useMemo, useState } from 'react';
import { ComparisonTable } from './components/ComparisonTable.tsx';
import { Controls, type Preset } from './components/Controls.tsx';
import { DrawdownTable } from './components/DrawdownTable.tsx';
import { Header } from './components/Header.tsx';
import { KpiGrid } from './components/KpiGrid.tsx';
import { MainChart } from './components/MainChart.tsx';
import { Methodology } from './components/Methodology.tsx';
import { MonthlyChart } from './components/MonthlyChart.tsx';
import { Card, useIsNarrow } from './components/ui.tsx';
import { YearlyBars } from './components/YearlyBars.tsx';
import raw from './data/ixic-daily.json';
import { buildModel } from './lib/model.ts';
import { X_MAX } from './lib/terms.ts';
import type { Dataset, TermId } from './lib/types.ts';

const dataset = raw as unknown as Dataset;

export default function App() {
  const model = useMemo(() => buildModel(dataset), []);
  const narrow = useIsNarrow();

  const presets = useMemo<Preset[]>(() => {
    const common = Math.ceil(model.commonXMax);
    return [
      { id: 'all', label: '전체 (1기 임기)', range: [0, X_MAX] },
      { id: 'common', label: `공통 구간 0–${common}`, range: [0, common] },
      { id: 'y1', label: '1년차', range: [0, 12] },
      { id: 'y2', label: '2년차', range: [12, 24] },
      { id: 'y3', label: '3년차', range: [24, 36] },
      { id: 'y4', label: '4년차', range: [36, X_MAX] },
    ];
  }, [model]);

  const [range, setRange] = useState<[number, number]>([0, X_MAX]);
  const [chartKey, setChartKey] = useState(0);
  const [visible, setVisible] = useState<Record<TermId, boolean>>({ t1: true, t2: true });
  const [showBands, setShowBands] = useState(true);

  const applyPreset = (p: Preset) => {
    setRange(p.range);
    setChartKey((k) => k + 1); // 확대 막대를 새 구간으로 다시 그린다
  };
  const toggle = (id: TermId) =>
    setVisible((v) => {
      const next = { ...v, [id]: !v[id] };
      return next.t1 || next.t2 ? next : v; // 둘 다 끄지는 않는다
    });

  return (
    <div className="gutter mx-auto flex max-w-[1180px] flex-col gap-5 py-6 sm:gap-6 sm:py-10">
      <Header model={model} />
      <KpiGrid model={model} />

      <Controls presets={presets} range={range} onPreset={applyPreset} visible={visible} onToggle={toggle} showBands={showBands} onBands={setShowBands} />

      <Card id="main" title="취임 후 나스닥 종합지수 — 1기와 2기 겹쳐 보기"
        sub="취임 직전 종가를 100으로 맞춘 월말 지수입니다. 선 위에 올리면 그 달의 지수와 누적 수익률이 나옵니다.">
        <MainChart model={model} range={range} onRange={setRange} visible={visible} showBands={showBands} chartKey={chartKey} narrow={narrow} />
      </Card>

      <Card id="monthly" title="월별 수익률 비교" sub="같은 경과 월끼리 나란히 놓은 월간 수익률(전월 말 대비). 옅은 막대는 한 달을 다 채우지 못한 구간입니다.">
        <MonthlyChart model={model} range={range} visible={visible} narrow={narrow} />
      </Card>

      <Card id="yearly" title="연도별 수익률과 누적 수익률" sub="달력 연도 기준. 옅은 막대는 끝나지 않은 해(2기)와 임기가 끝난 2021년 1월(1기)입니다.">
        <YearlyBars model={model} range={range} visible={visible} />
      </Card>

      <Card id="table" title="동일 경과 월별 비교표" sub="차트에 쓴 값 전부입니다. 지수는 취임 직전 종가 = 100, 월간은 전월 말 대비, 누적은 기준값 대비입니다.">
        <ComparisonTable model={model} range={range} visible={visible} />
      </Card>

      <Card id="drawdowns" title="주요 급락과 반등 구간" sub="일별 종가 기준으로 고점 대비 10% 이상 내린 구간과, 그 저점에서 전고점을 되찾기까지입니다. 위 차트의 색 띠와 같은 구간입니다.">
        <DrawdownTable model={model} range={range} visible={visible} />
      </Card>

      <Methodology model={model} />
    </div>
  );
}
