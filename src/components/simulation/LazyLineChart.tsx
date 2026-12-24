import { lazy, Suspense } from 'react';
import type { LineChartViewProps } from './LineChartView';

const LineChartView = lazy(() => import('./LineChartView'));

export function LazyLineChart(props: LineChartViewProps) {
  return (
    <Suspense fallback={<div style={{ height: props.height ?? 240 }} className="flex items-center justify-center text-muted">Chart load হচ্ছে…</div>}>
      <LineChartView {...props} />
    </Suspense>
  );
}
