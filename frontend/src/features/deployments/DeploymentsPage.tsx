/**
 * InfraForge — Deployments Page with Pipeline Visualization
 */

import { useState } from 'react';
import { GitCommit, Clock, User, RotateCcw, Play, CheckCircle, XCircle, Loader, ArrowRight } from 'lucide-react';
import { mockDeployments } from '../../lib/mock-data';
import type { Deployment } from '../../types';

const stageLabels = ['Clone', 'Build', 'Test', 'Push', 'Deploy', 'Health'];
const stageKeys = ['cloning', 'building', 'testing', 'pushing', 'deploying', 'health_check'];

const statusConfig: Record<string, { color: string; bg: string; icon: React.ElementType }> = {
  live: { color: 'text-success-400', bg: 'bg-success-500/15', icon: CheckCircle },
  failed: { color: 'text-danger-400', bg: 'bg-danger-500/15', icon: XCircle },
  deploying: { color: 'text-brand-400', bg: 'bg-brand-500/15', icon: Loader },
  testing: { color: 'text-accent-400', bg: 'bg-accent-500/15', icon: Loader },
  building: { color: 'text-brand-400', bg: 'bg-brand-500/15', icon: Loader },
  queued: { color: 'text-surface-400', bg: 'bg-surface-500/15', icon: Clock },
  rolled_back: { color: 'text-warning-400', bg: 'bg-warning-500/15', icon: RotateCcw },
  cloning: { color: 'text-brand-400', bg: 'bg-brand-500/15', icon: Loader },
  pushing: { color: 'text-brand-400', bg: 'bg-brand-500/15', icon: Loader },
  health_check: { color: 'text-accent-400', bg: 'bg-accent-500/15', icon: Loader },
};

function PipelineVisualizer({ deployment }: { deployment: Deployment }) {
  const currentIdx = stageKeys.indexOf(deployment.status);
  const isLive = deployment.status === 'live';
  const isFailed = deployment.status === 'failed';

  return (
    <div className="flex items-center gap-1 mt-3">
      {stageLabels.map((label, i) => {
        let stageState: 'completed' | 'active' | 'pending' | 'failed' = 'pending';
        if (isLive) stageState = 'completed';
        else if (isFailed && i <= currentIdx) stageState = i === currentIdx ? 'failed' : 'completed';
        else if (i < currentIdx) stageState = 'completed';
        else if (i === currentIdx) stageState = 'active';

        return (
          <div key={label} className="flex items-center gap-1 flex-1">
            <div className={`flex-1 flex flex-col items-center gap-1 p-1.5 rounded-lg text-[9px] font-semibold uppercase tracking-wider ${
              stageState === 'completed' ? 'bg-success-500/15 text-success-400' :
              stageState === 'active' ? 'bg-brand-500/15 text-brand-400' :
              stageState === 'failed' ? 'bg-danger-500/15 text-danger-400' :
              'bg-surface-800/40 text-surface-500'
            }`}>
              <div className={`w-3 h-3 rounded-full ${
                stageState === 'completed' ? 'bg-success-500' :
                stageState === 'active' ? 'bg-brand-500 animate-pulse' :
                stageState === 'failed' ? 'bg-danger-500' : 'bg-surface-600'
              }`} />
              {label}
            </div>
            {i < stageLabels.length - 1 && <ArrowRight className="w-3 h-3 text-surface-600 flex-shrink-0" />}
          </div>
        );
      })}
    </div>
  );
}

export function DeploymentsPage() {
  const [selectedDep, setSelectedDep] = useState<Deployment | null>(null);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-surface-50">Deployment Pipeline</h2>
          <p className="text-sm text-surface-400 mt-1">Track and manage application deployments</p>
        </div>
        <button className="flex items-center gap-2 bg-brand-500 hover:bg-brand-600 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-all cursor-pointer">
          <Play className="w-4 h-4" /> New Deployment
        </button>
      </div>

      {/* Strategy Legend */}
      <div className="flex items-center gap-4 text-xs text-surface-400">
        <span className="font-semibold text-surface-300">Strategies:</span>
        {[
          { name: 'Rolling', desc: 'Gradual replacement' },
          { name: 'Blue/Green', desc: 'Zero-downtime swap' },
          { name: 'Canary', desc: 'Partial traffic shift' },
        ].map(s => (
          <span key={s.name} className="px-2 py-1 rounded-lg bg-surface-800/60 border border-surface-700/50">
            <span className="text-surface-200 font-medium">{s.name}</span> — {s.desc}
          </span>
        ))}
      </div>

      {/* Deployments List */}
      <div className="space-y-3">
        {mockDeployments.map((dep, i) => {
          const config = statusConfig[dep.status] || statusConfig.queued;
          const StatusIcon = config.icon;
          return (
            <div key={dep.id} className="glass-card p-5 animate-slide-up cursor-pointer" style={{ animationDelay: `${i * 60}ms` }}
              onClick={() => setSelectedDep(selectedDep?.id === dep.id ? null : dep)}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`p-2.5 rounded-xl ${config.bg}`}>
                    <StatusIcon className={`w-5 h-5 ${config.color} ${dep.status.includes('ing') || dep.status === 'health_check' ? 'animate-spin' : ''}`} />
                  </div>
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="text-base font-bold text-surface-100">{dep.version}</span>
                      <span className={`text-[10px] font-bold uppercase tracking-wider ${config.color}`}>{dep.status.replace('_', ' ')}</span>
                      <span className="px-2 py-0.5 rounded-full bg-surface-800/60 text-surface-300 text-[10px] font-medium">
                        {dep.strategy.replace('_', '/')}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-xs text-surface-400">
                      <span className="flex items-center gap-1"><GitCommit className="w-3 h-3" />{dep.commit_hash}</span>
                      <span>{dep.commit_message}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-xs text-surface-400">
                  <span className="flex items-center gap-1"><User className="w-3 h-3" />{dep.author}</span>
                  {dep.duration_seconds && (
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{Math.floor(dep.duration_seconds / 60)}m {dep.duration_seconds % 60}s</span>
                  )}
                  {dep.status === 'live' && (
                    <button className="flex items-center gap-1 text-warning-400 hover:text-warning-300 cursor-pointer" onClick={e => e.stopPropagation()}>
                      <RotateCcw className="w-3 h-3" /> Rollback
                    </button>
                  )}
                </div>
              </div>
              {/* Pipeline Visualization */}
              {selectedDep?.id === dep.id && <PipelineVisualizer deployment={dep} />}
            </div>
          );
        })}
      </div>
    </div>
  );
}
