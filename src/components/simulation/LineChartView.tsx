import { CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export interface ChartSeries {
  key: string;
  label: string;
  color: string;
  dashed?: boolean;
  /** Line shape. Use a step curve for values that jump, like prices of machine sizes. */
  curve?: 'monotone' | 'linear' | 'stepBefore' | 'stepAfter';
}

export interface LineChartViewProps {
  data: Record<string, number>[];
  xKey: string;
  xLabel: string;
  yLabel: string;
  series: ChartSeries[];
  /** Horizontal line, e.g. capacity limit. */
  limit?: { value: number; label: string };
  /** Vertical line at an x value, e.g. the current input. */
  marker?: { x: number; label: string };
  /** Format y-axis ticks and tooltip values. */
  formatY?: (value: number) => string;
  height?: number;
}

/** Recharts line chart with app colors. Loaded lazily through LazyLineChart. */
export default function LineChartView({ data, xKey, xLabel, yLabel, series, limit, marker, formatY, height = 240 }: LineChartViewProps) {
  return (
    <div style={{ height }} role="img" aria-label={`${yLabel} বনাম ${xLabel} chart`}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, bottom: 20, left: 4 }}>
          <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
          <XAxis dataKey={xKey} type="number" domain={['dataMin', 'dataMax']} stroke="var(--muted)" fontSize={12} label={{ value: xLabel, position: 'insideBottom', offset: -12, fill: 'var(--muted)', fontSize: 12 }} />
          <YAxis stroke="var(--muted)" fontSize={12} width={60} tickFormatter={formatY} label={{ value: yLabel, angle: -90, position: 'insideLeft', fill: 'var(--muted)', fontSize: 12 }} />
          <Tooltip formatter={formatY ? (value) => formatY(Number(value)) : undefined} contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text)' }} />
          <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} verticalAlign="top" />
          {limit && <ReferenceLine y={limit.value} stroke="var(--error)" strokeDasharray="6 4" label={{ value: limit.label, fill: 'var(--error)', fontSize: 12, position: 'insideTopRight' }} />}
          {marker && <ReferenceLine x={marker.x} stroke="var(--accent)" strokeWidth={2} label={{ value: marker.label, fill: 'var(--accent)', fontSize: 12, position: 'insideTopLeft' }} />}
          {series.map((s) => (
            <Line key={s.key} type={s.curve ?? 'monotone'} dataKey={s.key} name={s.label} stroke={s.color} strokeWidth={2} strokeDasharray={s.dashed ? '6 4' : undefined} dot={false} isAnimationActive={false} />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
