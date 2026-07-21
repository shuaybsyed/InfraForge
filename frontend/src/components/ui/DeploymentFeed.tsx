/**
 * InfraForge — Deployment Activity Feed
 *
 * Shows recent deployments with status indicators,
 * commit info, and timing. Mimics GitHub Actions or
 * Vercel's deployment feed.
 */

import { GitCommit, Clock, User, ArrowUpRight } from 'lucide-react';
import type { Deployment } from '../../types';

interface DeploymentFeedProps {
  deployments: Deployment[];
}

const statusConfig: Record<string, { color: string; label: string; dot: string }> = {
  live: { color: 'text-success-400', label: 'Live', dot: 'bg-success-500 shadow-success-500/50' },
  deploying: { color: 'text-brand-400', label: 'Deploying', dot: 'bg-brand-500 animate-pulse' },
  building: { color: 'text-brand-400', label: 'Building', dot: 'bg-brand-500 animate-pulse' },
  testing: { color: 'text-accent-400', label: 'Testing', dot: 'bg-accent-500 animate-pulse' },
  queued: { color: 'text-surface-400', label: 'Queued', dot: 'bg-surface-500' },
  failed: { color: 'text-danger-400', label: 'Failed', dot: 'bg-danger-500 shadow-danger-500/50' },
  rolled_back: { color: 'text-warning-400', label: 'Rolled Back', dot: 'bg-warning-500' },
  cloning: { color: 'text-brand-400', label: 'Cloning', dot: 'bg-brand-500 animate-pulse' },
  pushing: { color: 'text-brand-400', label: 'Pushing', dot: 'bg-brand-500 animate-pulse' },
  health_check: { color: 'text-accent-400', label: 'Health Check', dot: 'bg-accent-500 animate-pulse' },
};

const strategyLabels: Record<string, string> = {
  rolling: 'Rolling',
  blue_green: 'Blue/Green',
  canary: 'Canary',
};

function formatTimeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export function DeploymentFeed({ deployments }: DeploymentFeedProps) {
  return (
    <div className="glass-card overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-surface-700/50">
        <h3 className="text-sm font-semibold text-surface-100">Recent Deployments</h3>
        <button className="text-xs text-brand-400 hover:text-brand-300 font-medium flex items-center gap-1 cursor-pointer transition-colors">
          View All <ArrowUpRight className="w-3 h-3" />
        </button>
      </div>
      <div className="divide-y divide-surface-800/50">
        {deployments.map((deployment, index) => {
          const status = statusConfig[deployment.status] || statusConfig.queued;
          return (
            <div
              key={deployment.id}
              className="px-5 py-3.5 hover:bg-surface-800/30 transition-colors cursor-pointer animate-slide-up"
              style={{ animationDelay: `${index * 80}ms` }}
            >
              <div className="flex items-center justify-between gap-4">
                {/* Left: Status + Info */}
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-2 h-2 rounded-full flex-shrink-0 shadow-sm ${status.dot}`} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-surface-100 truncate">
                        {deployment.version}
                      </span>
                      <span className={`text-[10px] font-bold uppercase tracking-wider ${status.color}`}>
                        {status.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-xs text-surface-400">
                      <span className="flex items-center gap-1">
                        <GitCommit className="w-3 h-3" />
                        {deployment.commit_hash}
                      </span>
                      <span className="truncate max-w-[200px]">{deployment.commit_message}</span>
                    </div>
                  </div>
                </div>

                {/* Right: Meta */}
                <div className="flex items-center gap-4 flex-shrink-0 text-xs text-surface-400">
                  <span className="hidden sm:flex items-center gap-1">
                    <User className="w-3 h-3" />
                    {deployment.author}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-surface-800/60 text-surface-300 text-[10px] font-medium">
                    {strategyLabels[deployment.strategy]}
                  </span>
                  <span className="flex items-center gap-1 min-w-[60px] justify-end">
                    <Clock className="w-3 h-3" />
                    {formatTimeAgo(deployment.started_at)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
