/**
 * InfraForge — Metrics Chart Component
 * 
 * Interactive area charts using Recharts for displaying
 * time-series infrastructure metrics (CPU, Memory, etc.)
 */

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import type { MetricPoint } from '../../types';

interface MetricsChartProps {
  title: string;
  data: MetricPoint[];
  color: string;
  gradientId: string;
  unit?: string;
  warningThreshold?: number;
}

export function MetricsChart({
  title,
  data,
  color,
  gradientId,
  unit = '%',
  warningThreshold,
}: MetricsChartProps) {
  // Transform data for Recharts
  const chartData = data.map((point) => ({
    time: new Date(point.timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    }),
    value: Math.round(point.value * 10) / 10,
  }));

  const currentValue = chartData[chartData.length - 1]?.value ?? 0;
  const isWarning = warningThreshold !== undefined && currentValue > warningThreshold;

  return (
    <div className="glass-card p-4">
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-xs font-semibold text-surface-400 uppercase tracking-wider">
          {title}
        </h4>
        <span
          className={`text-lg font-bold ${
            isWarning ? 'text-danger-400' : 'text-surface-100'
          }`}
        >
          {currentValue}{unit}
        </span>
      </div>
      <div className="h-[140px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                <stop offset="95%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="oklch(0.26 0.02 260 / 0.3)"
              vertical={false}
            />
            <XAxis
              dataKey="time"
              tick={{ fontSize: 10, fill: 'oklch(0.55 0.01 260)' }}
              axisLine={false}
              tickLine={false}
              interval="preserveStartEnd"
            />
            <YAxis
              tick={{ fontSize: 10, fill: 'oklch(0.55 0.01 260)' }}
              axisLine={false}
              tickLine={false}
              domain={[0, 100]}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'oklch(0.20 0.02 260)',
                border: '1px solid oklch(0.26 0.02 260)',
                borderRadius: '8px',
                fontSize: '12px',
                color: 'oklch(0.90 0.005 260)',
              }}
              formatter={(value: number) => [`${value}${unit}`, title]}
            />
            {warningThreshold && (
              <CartesianGrid
                y={warningThreshold}
                stroke="oklch(0.60 0.20 25)"
                strokeDasharray="5 5"
              />
            )}
            <Area
              type="monotone"
              dataKey="value"
              stroke={color}
              strokeWidth={2}
              fill={`url(#${gradientId})`}
              dot={false}
              activeDot={{
                r: 4,
                stroke: color,
                strokeWidth: 2,
                fill: 'oklch(0.16 0.02 260)',
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
