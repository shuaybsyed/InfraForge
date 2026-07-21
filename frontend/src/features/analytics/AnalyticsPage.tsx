/**
 * InfraForge — Analytics Dashboard
 */

import { BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';
import { DollarSign, TrendingUp, TrendingDown, Activity } from 'lucide-react';
import { mockDeploymentHistory, mockCostBreakdown, mockDashboardStats } from '../../lib/mock-data';

const utilizationData = [
  { name: 'Payment Gateway', cpu: 72, memory: 65, cost: 1200 },
  { name: 'User Auth', cpu: 45, memory: 58, cost: 800 },
  { name: 'Data Pipeline', cpu: 88, memory: 72, cost: 1500 },
  { name: 'Mobile API', cpu: 35, memory: 42, cost: 650 },
  { name: 'ML Server', cpu: 92, memory: 85, cost: 2100 },
];

const monthlyTrend = [
  { month: 'Jan', cost: 3200, deployments: 95 },
  { month: 'Feb', cost: 3450, deployments: 110 },
  { month: 'Mar', cost: 3800, deployments: 125 },
  { month: 'Apr', cost: 4100, deployments: 140 },
  { month: 'May', cost: 4500, deployments: 135 },
  { month: 'Jun', cost: 4300, deployments: 155 },
  { month: 'Jul', cost: 4828, deployments: 142 },
];

const tooltipStyle = {
  backgroundColor: 'oklch(0.20 0.02 260)',
  border: '1px solid oklch(0.26 0.02 260)',
  borderRadius: '8px',
  fontSize: '12px',
  color: 'oklch(0.90 0.005 260)',
};

export function AnalyticsPage() {
  const stats = mockDashboardStats;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        {[
          { label: 'Monthly Cost', value: `$${stats.estimated_monthly_cost.toLocaleString()}`, trend: '-5%', icon: DollarSign, color: 'text-success-400', trendDir: 'down' as const },
          { label: 'Cost per Deploy', value: '$5.70', trend: '-12%', icon: TrendingDown, color: 'text-success-400', trendDir: 'down' as const },
          { label: 'Avg CPU Usage', value: '64%', trend: '+8%', icon: Activity, color: 'text-warning-400', trendDir: 'up' as const },
          { label: 'Deploy Frequency', value: '142/mo', trend: '+15%', icon: TrendingUp, color: 'text-brand-400', trendDir: 'up' as const },
        ].map(s => (
          <div key={s.label} className="glass-card p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs text-surface-400 uppercase tracking-wider">{s.label}</p>
              <s.icon className={`w-4 h-4 ${s.color}`} />
            </div>
            <p className="text-2xl font-bold text-surface-100 mt-2">{s.value}</p>
            <p className={`text-xs mt-1 ${s.trendDir === 'down' ? 'text-success-400' : s.color}`}>{s.trend} vs last month</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Monthly Cost Trend */}
        <div className="glass-card p-4">
          <h3 className="text-xs font-semibold text-surface-400 uppercase tracking-wider mb-4">Monthly Cost & Deploy Trend</h3>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyTrend} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.26 0.02 260 / 0.3)" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'oklch(0.55 0.01 260)' }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="left" tick={{ fontSize: 11, fill: 'oklch(0.55 0.01 260)' }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: 'oklch(0.55 0.01 260)' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend />
                <Line yAxisId="left" type="monotone" dataKey="cost" stroke="oklch(0.55 0.18 250)" strokeWidth={2} dot={{ r: 3 }} name="Cost ($)" />
                <Line yAxisId="right" type="monotone" dataKey="deployments" stroke="oklch(0.69 0.19 155)" strokeWidth={2} dot={{ r: 3 }} name="Deployments" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Cost Breakdown Pie */}
        <div className="glass-card p-4">
          <h3 className="text-xs font-semibold text-surface-400 uppercase tracking-wider mb-4">Cost Breakdown</h3>
          <div className="h-[250px] flex items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={mockCostBreakdown} cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value" nameKey="name" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  {mockCostBreakdown.map((entry) => (<Cell key={entry.name} fill={entry.color} />))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} formatter={(value: number) => [`$${value}`, '']} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Resource Utilization Table */}
      <div className="glass-card overflow-hidden">
        <div className="px-5 py-4 border-b border-surface-700/50">
          <h3 className="text-sm font-semibold text-surface-100">Resource Utilization by Project</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-surface-700/50">
                <th className="text-left px-5 py-3 text-xs font-semibold text-surface-400 uppercase">Project</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-surface-400 uppercase">CPU Usage</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-surface-400 uppercase">Memory</th>
                <th className="text-right px-5 py-3 text-xs font-semibold text-surface-400 uppercase">Monthly Cost</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-800/50">
              {utilizationData.map(row => (
                <tr key={row.name} className="hover:bg-surface-800/30">
                  <td className="px-5 py-3 font-medium text-surface-200">{row.name}</td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-surface-800 rounded-full max-w-[120px]">
                        <div className={`h-full rounded-full ${row.cpu > 80 ? 'bg-danger-500' : row.cpu > 60 ? 'bg-warning-500' : 'bg-success-500'}`} style={{ width: `${row.cpu}%` }} />
                      </div>
                      <span className="text-xs text-surface-300 w-10">{row.cpu}%</span>
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-surface-800 rounded-full max-w-[120px]">
                        <div className={`h-full rounded-full ${row.memory > 80 ? 'bg-danger-500' : row.memory > 60 ? 'bg-warning-500' : 'bg-success-500'}`} style={{ width: `${row.memory}%` }} />
                      </div>
                      <span className="text-xs text-surface-300 w-10">{row.memory}%</span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-right font-semibold text-surface-200">${row.cost.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
