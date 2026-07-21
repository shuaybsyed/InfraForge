/**
 * InfraForge — Alert Panel Component
 * 
 * Shows active alerts with severity levels.
 * Critical alerts need immediate attention.
 */

import { AlertTriangle, AlertCircle, Info, ArrowUpRight, Check } from 'lucide-react';
import type { Alert } from '../../types';

interface AlertPanelProps {
  alerts: Alert[];
}

const severityConfig = {
  critical: {
    icon: AlertTriangle,
    bg: 'bg-danger-500/10 border-danger-500/20',
    iconColor: 'text-danger-400',
    badge: 'bg-danger-500/20 text-danger-400',
  },
  warning: {
    icon: AlertCircle,
    bg: 'bg-warning-500/10 border-warning-500/20',
    iconColor: 'text-warning-400',
    badge: 'bg-warning-500/20 text-warning-400',
  },
  info: {
    icon: Info,
    bg: 'bg-brand-500/10 border-brand-500/20',
    iconColor: 'text-brand-400',
    badge: 'bg-brand-500/20 text-brand-400',
  },
};

function formatTimeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  return `${hours}h ago`;
}

export function AlertPanel({ alerts }: AlertPanelProps) {
  return (
    <div className="glass-card overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-surface-700/50">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-surface-100">Active Alerts</h3>
          <span className="bg-danger-500/20 text-danger-400 text-[10px] font-bold px-1.5 py-0.5 rounded-full">
            {alerts.filter(a => !a.acknowledged).length}
          </span>
        </div>
        <button className="text-xs text-brand-400 hover:text-brand-300 font-medium flex items-center gap-1 cursor-pointer transition-colors">
          All Alerts <ArrowUpRight className="w-3 h-3" />
        </button>
      </div>
      <div className="p-3 space-y-2">
        {alerts.map((alert, index) => {
          const config = severityConfig[alert.severity];
          const Icon = config.icon;
          return (
            <div
              key={alert.id}
              className={`flex items-start gap-3 p-3 rounded-lg border ${config.bg} animate-slide-up ${
                alert.acknowledged ? 'opacity-50' : ''
              }`}
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <Icon className={`w-4 h-4 mt-0.5 flex-shrink-0 ${config.iconColor}`} />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-surface-200 leading-snug">{alert.message}</p>
                <p className="text-[10px] text-surface-400 mt-1">{formatTimeAgo(alert.created_at)}</p>
              </div>
              {!alert.acknowledged && (
                <button className="p-1 rounded hover:bg-surface-700/50 text-surface-400 hover:text-surface-200 transition-colors cursor-pointer flex-shrink-0">
                  <Check className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
