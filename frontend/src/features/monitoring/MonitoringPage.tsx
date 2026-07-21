/**
 * InfraForge — Monitoring Page
 */

import { useState } from 'react';
import { Activity, AlertTriangle, CheckCircle, Clock, Search, Filter } from 'lucide-react';
import { MetricsChart } from '../../components/charts/MetricsChart';
import { AlertPanel } from '../../components/ui/AlertPanel';
import { mockCpuMetrics, mockMemoryMetrics, mockNetworkMetrics, mockDiskMetrics, mockAlerts } from '../../lib/mock-data';

const logEntries = [
  { time: '16:42:15', level: 'INFO', service: 'payment-cluster', message: 'Health check passed for pod payment-api-7b4d6f-xk2m' },
  { time: '16:42:10', level: 'WARN', service: 'auth-db-primary', message: 'Disk usage at 78% - approaching threshold' },
  { time: '16:41:55', level: 'INFO', service: 'api-gateway', message: 'Scaled to 4 replicas based on CPU metrics' },
  { time: '16:41:30', level: 'ERROR', service: 'payment-cluster', message: 'Connection timeout to downstream service (retry 2/3)' },
  { time: '16:41:15', level: 'INFO', service: 'session-cache', message: 'Redis cluster rebalancing complete' },
  { time: '16:40:50', level: 'DEBUG', service: 'mobile-api', message: 'Request processed in 45ms: GET /api/v1/users' },
  { time: '16:40:30', level: 'INFO', service: 'ml-inference', message: 'Model v2.3 loaded successfully (warm-up: 2.1s)' },
  { time: '16:40:15', level: 'WARN', service: 'payment-cluster', message: 'High memory usage detected on node-3 (87%)' },
];

const levelColors: Record<string, string> = {
  INFO: 'text-brand-400', WARN: 'text-warning-400', ERROR: 'text-danger-400', DEBUG: 'text-surface-400',
};

export function MonitoringPage() {
  const [logFilter, setLogFilter] = useState('');
  const filteredLogs = logEntries.filter(l =>
    l.message.toLowerCase().includes(logFilter.toLowerCase()) || l.service.includes(logFilter.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Health Status Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        {[
          { label: 'Overall Health', value: 'Healthy', icon: CheckCircle, color: 'text-success-400 bg-success-500/15' },
          { label: 'Active Alerts', value: '3', icon: AlertTriangle, color: 'text-danger-400 bg-danger-500/15' },
          { label: 'Avg Response', value: '142ms', icon: Activity, color: 'text-brand-400 bg-brand-500/15' },
          { label: 'Uptime (30d)', value: '99.94%', icon: Clock, color: 'text-accent-400 bg-accent-500/15' },
        ].map(item => (
          <div key={item.label} className="glass-card p-4 flex items-center gap-3">
            <div className={`p-2.5 rounded-xl ${item.color}`}><item.icon className="w-5 h-5" /></div>
            <div>
              <p className="text-xs text-surface-400 uppercase tracking-wider">{item.label}</p>
              <p className="text-lg font-bold text-surface-100">{item.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Metrics Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <MetricsChart title="CPU Usage" data={mockCpuMetrics} color="oklch(0.55 0.18 250)" gradientId="monCpu" warningThreshold={80} />
        <MetricsChart title="Memory Usage" data={mockMemoryMetrics} color="oklch(0.72 0.18 190)" gradientId="monMem" warningThreshold={85} />
        <MetricsChart title="Network I/O" data={mockNetworkMetrics} color="oklch(0.69 0.19 155)" gradientId="monNet" unit=" Mbps" />
        <MetricsChart title="Disk Usage" data={mockDiskMetrics} color="oklch(0.75 0.18 65)" gradientId="monDisk" warningThreshold={80} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Log Viewer */}
        <div className="lg:col-span-2 glass-card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-surface-700/50">
            <h3 className="text-sm font-semibold text-surface-100">Live Logs</h3>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-surface-400" />
                <input type="text" value={logFilter} onChange={e => setLogFilter(e.target.value)}
                  className="bg-surface-800/60 border border-surface-700/50 rounded-lg pl-8 pr-3 py-1.5 text-xs text-surface-200 placeholder-surface-500 focus:border-brand-500 focus:outline-none w-48"
                  placeholder="Filter logs..." />
              </div>
              <button className="p-1.5 rounded-lg hover:bg-surface-700/50 text-surface-400 cursor-pointer"><Filter className="w-3.5 h-3.5" /></button>
            </div>
          </div>
          <div className="divide-y divide-surface-800/50 max-h-80 overflow-y-auto font-mono text-xs">
            {filteredLogs.map((log, i) => (
              <div key={i} className="px-5 py-2.5 hover:bg-surface-800/30 flex items-start gap-3">
                <span className="text-surface-500 flex-shrink-0">{log.time}</span>
                <span className={`font-bold flex-shrink-0 w-12 ${levelColors[log.level]}`}>{log.level}</span>
                <span className="text-accent-400 flex-shrink-0">[{log.service}]</span>
                <span className="text-surface-300">{log.message}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Alerts */}
        <AlertPanel alerts={mockAlerts} />
      </div>
    </div>
  );
}
