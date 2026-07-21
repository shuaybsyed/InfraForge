/**
 * InfraForge — Deployment History Bar Chart
 * 
 * Stacked bar chart showing successful vs failed deployments
 * over the past week. Uses Recharts.
 */

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';

interface DeployHistoryChartProps {
  data: { date: string; successful: number; failed: number }[];
}

export function DeployHistoryChart({ data }: DeployHistoryChartProps) {
  return (
    <div className="glass-card p-4">
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-xs font-semibold text-surface-400 uppercase tracking-wider">
          Deployment Activity
        </h4>
        <span className="text-xs text-surface-400">Last 7 days</span>
      </div>
      <div className="h-[180px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="oklch(0.26 0.02 260 / 0.3)"
              vertical={false}
            />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 11, fill: 'oklch(0.55 0.01 260)' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: 'oklch(0.55 0.01 260)' }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'oklch(0.20 0.02 260)',
                border: '1px solid oklch(0.26 0.02 260)',
                borderRadius: '8px',
                fontSize: '12px',
                color: 'oklch(0.90 0.005 260)',
              }}
            />
            <Bar
              dataKey="successful"
              stackId="a"
              fill="oklch(0.69 0.19 155)"
              radius={[0, 0, 0, 0]}
              name="Successful"
            />
            <Bar
              dataKey="failed"
              stackId="a"
              fill="oklch(0.60 0.20 25)"
              radius={[4, 4, 0, 0]}
              name="Failed"
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
