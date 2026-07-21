/**
 * InfraForge — Resource List Component
 *
 * Shows infrastructure resources with status, provider badges,
 * and key specs. Designed to look like a real cloud console.
 */

import { 
  Server, 
  Database, 
  HardDrive, 
  Globe, 
  Shield, 
  Container,
  Cpu,
  ArrowUpRight 
} from 'lucide-react';
import type { Resource } from '../../types';

interface ResourceListProps {
  resources: Resource[];
}

const typeIcons: Record<string, React.ElementType> = {
  vm: Server,
  kubernetes: Container,
  database: Database,
  redis: HardDrive,
  storage: HardDrive,
  network: Globe,
  security_group: Shield,
  load_balancer: Globe,
};

const typeLabels: Record<string, string> = {
  vm: 'Virtual Machine',
  kubernetes: 'K8s Cluster',
  database: 'Database',
  redis: 'Redis Cache',
  storage: 'Storage',
  network: 'Network',
  security_group: 'Security Group',
  load_balancer: 'Load Balancer',
};

const providerColors: Record<string, string> = {
  aws: 'bg-[#FF9900]/15 text-[#FF9900] border-[#FF9900]/20',
  azure: 'bg-[#0078D4]/15 text-[#0078D4] border-[#0078D4]/20',
  gcp: 'bg-[#4285F4]/15 text-[#4285F4] border-[#4285F4]/20',
};

const statusStyles: Record<string, { dot: string; text: string }> = {
  running: { dot: 'bg-success-500 shadow-success-500/50 shadow-sm', text: 'text-success-400' },
  provisioning: { dot: 'bg-brand-500 animate-pulse', text: 'text-brand-400' },
  stopped: { dot: 'bg-surface-500', text: 'text-surface-400' },
  failed: { dot: 'bg-danger-500 shadow-danger-500/50 shadow-sm', text: 'text-danger-400' },
  pending: { dot: 'bg-warning-500', text: 'text-warning-400' },
  destroying: { dot: 'bg-danger-500 animate-pulse', text: 'text-danger-400' },
};

export function ResourceList({ resources }: ResourceListProps) {
  return (
    <div className="glass-card overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-surface-700/50">
        <h3 className="text-sm font-semibold text-surface-100">Infrastructure Resources</h3>
        <button className="text-xs text-brand-400 hover:text-brand-300 font-medium flex items-center gap-1 cursor-pointer transition-colors">
          Manage <ArrowUpRight className="w-3 h-3" />
        </button>
      </div>
      <div className="divide-y divide-surface-800/50">
        {resources.map((resource, index) => {
          const Icon = typeIcons[resource.type] || Server;
          const status = statusStyles[resource.status] || statusStyles.pending;
          return (
            <div
              key={resource.id}
              className="px-5 py-3.5 hover:bg-surface-800/30 transition-colors cursor-pointer animate-slide-up"
              style={{ animationDelay: `${index * 80}ms` }}
            >
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-2 rounded-lg bg-surface-800/60">
                    <Icon className="w-4 h-4 text-surface-300" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-surface-100">
                        {resource.name}
                      </span>
                      <div className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-surface-400">
                        {typeLabels[resource.type]}
                      </span>
                      <span className="text-surface-600">·</span>
                      <span className="text-xs text-surface-400">
                        {resource.region}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 flex-shrink-0">
                  {/* Key spec */}
                  <div className="hidden sm:flex items-center gap-1 text-xs text-surface-400">
                    <Cpu className="w-3 h-3" />
                    {Object.entries(resource.specs).slice(0, 1).map(([, val]) => (
                      <span key={String(val)}>{String(val)}</span>
                    ))}
                  </div>
                  {/* Provider badge */}
                  <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${providerColors[resource.provider]}`}>
                    {resource.provider}
                  </span>
                  {/* Cost */}
                  <span className="text-xs text-surface-400 min-w-[60px] text-right">
                    ${resource.cost_per_hour.toFixed(2)}/hr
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
