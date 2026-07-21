/**
 * InfraForge — Auto-Scaling Page
 */

import { useState } from 'react';
import { Zap, Plus, Play, Pause, TrendingUp, Server, Clock, ArrowRight } from 'lucide-react';

interface ScalingRule {
  id: string; name: string; metric: string; threshold: number; action: string; cooldown: number; enabled: boolean; lastTriggered?: string;
}

const scalingRules: ScalingRule[] = [
  { id: '1', name: 'CPU Scale Out', metric: 'CPU Usage', threshold: 75, action: 'Add 2 replicas', cooldown: 300, enabled: true, lastTriggered: '14 min ago' },
  { id: '2', name: 'Memory Scale Out', metric: 'Memory Usage', threshold: 85, action: 'Add 1 replica', cooldown: 600, enabled: true, lastTriggered: '2h ago' },
  { id: '3', name: 'CPU Scale In', metric: 'CPU Usage', threshold: 25, action: 'Remove 1 replica', cooldown: 900, enabled: true, lastTriggered: '6h ago' },
  { id: '4', name: 'Request Rate', metric: 'Requests/sec', threshold: 1000, action: 'Add 3 replicas', cooldown: 120, enabled: false },
];

const scalingEvents = [
  { time: '16:28', type: 'scale_out', service: 'payment-cluster', from: 4, to: 6, reason: 'CPU > 75% for 5 minutes', metric: 'CPU: 82%' },
  { time: '14:15', type: 'scale_out', service: 'mobile-api', from: 3, to: 4, reason: 'Memory > 85%', metric: 'Memory: 87%' },
  { time: '10:30', type: 'scale_in', service: 'data-pipeline', from: 8, to: 5, reason: 'CPU < 25% for 15 minutes', metric: 'CPU: 18%' },
  { time: '08:45', type: 'scale_out', service: 'auth-service', from: 2, to: 4, reason: 'CPU > 75% (morning traffic surge)', metric: 'CPU: 79%' },
  { time: 'Yesterday', type: 'scale_in', service: 'payment-cluster', from: 6, to: 4, reason: 'CPU < 25% for 15 minutes', metric: 'CPU: 22%' },
];

export function AutoScalingPage() {
  const [rules, setRules] = useState(scalingRules);

  const toggleRule = (id: string) => {
    setRules(prev => prev.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r));
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-surface-50">Auto-Scaling Rules</h2>
          <p className="text-sm text-surface-400 mt-1">Configure automatic scaling based on metrics</p>
        </div>
        <button className="flex items-center gap-2 bg-brand-500 hover:bg-brand-600 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-all cursor-pointer">
          <Plus className="w-4 h-4" /> Add Rule
        </button>
      </div>

      {/* How it works */}
      <div className="glass-card p-5 border-brand-500/20 bg-brand-500/5">
        <h3 className="text-sm font-semibold text-surface-200 mb-3 flex items-center gap-2"><Zap className="w-4 h-4 text-brand-400" /> How Auto-Scaling Works</h3>
        <div className="flex items-center gap-2 text-xs text-surface-300">
          {['Monitor Metrics', 'Check Thresholds', 'Trigger Scaling', 'Update Load Balancer', 'Redistribute Traffic'].map((step, i) => (
            <div key={step} className="flex items-center gap-2">
              <span className="px-3 py-1.5 rounded-lg bg-surface-800/60 border border-surface-700/50 text-surface-200 font-medium">{step}</span>
              {i < 4 && <ArrowRight className="w-3 h-3 text-surface-500" />}
            </div>
          ))}
        </div>
      </div>

      {/* Rules */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {rules.map((rule, i) => (
          <div key={rule.id} className={`glass-card p-5 animate-slide-up ${!rule.enabled ? 'opacity-60' : ''}`} style={{ animationDelay: `${i * 80}ms` }}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-surface-100">{rule.name}</h3>
              <button onClick={() => toggleRule(rule.id)}
                className={`p-1.5 rounded-lg cursor-pointer transition-colors ${rule.enabled ? 'bg-success-500/15 text-success-400' : 'bg-surface-800/60 text-surface-400'}`}>
                {rule.enabled ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
              </button>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-surface-400">Metric:</span><span className="text-surface-200 font-medium">{rule.metric}</span></div>
              <div className="flex justify-between"><span className="text-surface-400">Threshold:</span><span className="text-warning-400 font-bold">{rule.threshold}%</span></div>
              <div className="flex justify-between"><span className="text-surface-400">Action:</span><span className="text-brand-400 font-medium">{rule.action}</span></div>
              <div className="flex justify-between"><span className="text-surface-400">Cooldown:</span><span className="text-surface-200">{rule.cooldown}s</span></div>
              {rule.lastTriggered && (
                <div className="flex justify-between"><span className="text-surface-400">Last triggered:</span><span className="text-surface-300">{rule.lastTriggered}</span></div>
              )}
            </div>
            {/* Visual threshold bar */}
            <div className="mt-3 relative h-2 bg-surface-800 rounded-full">
              <div className="absolute h-full bg-gradient-to-r from-success-500 via-warning-500 to-danger-500 rounded-full" style={{ width: '100%', opacity: 0.3 }} />
              <div className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full border-2 border-warning-500 shadow-lg" style={{ left: `${rule.threshold}%` }} />
            </div>
          </div>
        ))}
      </div>

      {/* Scaling Events Timeline */}
      <div className="glass-card overflow-hidden">
        <div className="px-5 py-4 border-b border-surface-700/50">
          <h3 className="text-sm font-semibold text-surface-100 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-brand-400" /> Recent Scaling Events
          </h3>
        </div>
        <div className="divide-y divide-surface-800/50">
          {scalingEvents.map((event, i) => (
            <div key={i} className="px-5 py-3.5 hover:bg-surface-800/30 transition-colors flex items-center gap-4 animate-slide-up" style={{ animationDelay: `${i * 60}ms` }}>
              <span className="text-xs text-surface-400 w-16 flex-shrink-0">{event.time}</span>
              <div className={`w-2 h-2 rounded-full flex-shrink-0 ${event.type === 'scale_out' ? 'bg-brand-500' : 'bg-accent-500'}`} />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-surface-200">{event.service}</span>
                  <span className={`text-[10px] font-bold uppercase ${event.type === 'scale_out' ? 'text-brand-400' : 'text-accent-400'}`}>
                    {event.type.replace('_', ' ')}
                  </span>
                </div>
                <p className="text-xs text-surface-400 mt-0.5">{event.reason}</p>
              </div>
              <div className="flex items-center gap-1 text-sm text-surface-300 flex-shrink-0">
                <Server className="w-3.5 h-3.5" />
                {event.from} <ArrowRight className="w-3 h-3" /> {event.to}
              </div>
              <span className="text-xs text-surface-400 flex-shrink-0">{event.metric}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
