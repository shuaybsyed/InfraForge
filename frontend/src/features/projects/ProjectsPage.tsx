/**
 * InfraForge — Projects Page
 */

import { useState } from 'react';
import { Plus, Search, Cloud, GitBranch, Rocket, Clock, MoreVertical, ExternalLink } from 'lucide-react';
import { mockProjects } from '../../lib/mock-data';

const providerIcons: Record<string, string> = { aws: '🟠', azure: '🔵', gcp: '🔴' };
const envColors: Record<string, string> = {
  production: 'bg-success-500/15 text-success-400 border-success-500/20',
  staging: 'bg-warning-500/15 text-warning-400 border-warning-500/20',
  development: 'bg-brand-500/15 text-brand-400 border-brand-500/20',
};

export function ProjectsPage() {
  const [search, setSearch] = useState('');
  const projects = mockProjects.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-surface-50">Cloud Projects</h2>
          <p className="text-sm text-surface-400 mt-1">{projects.length} projects across all environments</p>
        </div>
        <button className="flex items-center gap-2 bg-brand-500 hover:bg-brand-600 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-all hover:shadow-lg hover:shadow-brand-500/25 cursor-pointer">
          <Plus className="w-4 h-4" /> New Project
        </button>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-surface-800/60 border border-surface-700/50 rounded-lg pl-10 pr-4 py-2.5 text-surface-200 text-sm placeholder-surface-500 focus:border-brand-500 focus:outline-none transition-all"
            placeholder="Search projects..." />
        </div>
        {['All', 'Production', 'Staging', 'Development'].map((f) => (
          <button key={f} className="px-3 py-2 text-xs font-medium rounded-lg bg-surface-800/60 text-surface-300 hover:bg-surface-700/60 border border-surface-700/50 transition-colors cursor-pointer">
            {f}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {projects.map((project, i) => (
          <div key={project.id} className="glass-card p-5 space-y-4 animate-slide-up cursor-pointer group" style={{ animationDelay: `${i * 80}ms` }}>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="text-2xl">{providerIcons[project.cloud_provider]}</div>
                <div>
                  <h3 className="font-semibold text-surface-100 group-hover:text-brand-400 transition-colors">{project.name}</h3>
                  <p className="text-xs text-surface-400 mt-0.5">{project.description}</p>
                </div>
              </div>
              <button className="p-1 rounded hover:bg-surface-700/50 text-surface-400 cursor-pointer"><MoreVertical className="w-4 h-4" /></button>
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${envColors[project.environment]}`}>{project.environment}</span>
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-surface-800/60 text-surface-300 border border-surface-700/50">{project.cloud_provider}</span>
            </div>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div>
                <p className="text-lg font-bold text-surface-100">{project.resource_count}</p>
                <p className="text-[10px] text-surface-400 uppercase">Resources</p>
              </div>
              <div>
                <p className="text-lg font-bold text-surface-100">{project.deployment_count}</p>
                <p className="text-[10px] text-surface-400 uppercase">Deploys</p>
              </div>
              <div>
                <p className="text-lg font-bold text-success-400">99.9%</p>
                <p className="text-[10px] text-surface-400 uppercase">Uptime</p>
              </div>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-surface-700/30">
              <span className="text-xs text-surface-400 flex items-center gap-1"><Clock className="w-3 h-3" />
                {project.last_deployed_at ? new Date(project.last_deployed_at).toLocaleDateString() : 'Never'}
              </span>
              <button className="text-xs text-brand-400 hover:text-brand-300 flex items-center gap-1 cursor-pointer"><ExternalLink className="w-3 h-3" /> View</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
