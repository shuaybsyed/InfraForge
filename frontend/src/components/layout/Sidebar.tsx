/**
 * InfraForge — Sidebar Navigation
 * 
 * The sidebar is the primary navigation element in dashboard-style apps.
 * We use a collapsible sidebar pattern — common in tools like
 * Vercel, AWS Console, and Grafana.
 */

import { useState } from 'react';
import {
  LayoutDashboard,
  FolderKanban,
  Server,
  Rocket,
  Activity,
  KeyRound,
  BarChart3,
  Bot,
  Settings,
  ChevronLeft,
  ChevronRight,
  Zap,
  Shield,
} from 'lucide-react';

interface SidebarProps {
  activeItem: string;
  onNavigate: (path: string) => void;
}

interface NavSection {
  title: string;
  items: {
    id: string;
    label: string;
    icon: React.ElementType;
    badge?: number;
    badgeColor?: string;
  }[];
}

const navSections: NavSection[] = [
  {
    title: 'OVERVIEW',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'projects', label: 'Projects', icon: FolderKanban },
    ],
  },
  {
    title: 'INFRASTRUCTURE',
    items: [
      { id: 'infrastructure', label: 'Resources', icon: Server },
      { id: 'deployments', label: 'Deployments', icon: Rocket, badge: 2 },
      { id: 'autoscaling', label: 'Auto Scaling', icon: Zap },
    ],
  },
  {
    title: 'OPERATIONS',
    items: [
      { id: 'monitoring', label: 'Monitoring', icon: Activity, badge: 3, badgeColor: 'danger' },
      { id: 'secrets', label: 'Secrets', icon: KeyRound },
      { id: 'security', label: 'Security', icon: Shield },
    ],
  },
  {
    title: 'INTELLIGENCE',
    items: [
      { id: 'analytics', label: 'Analytics', icon: BarChart3 },
      { id: 'ai-assistant', label: 'AI Assistant', icon: Bot },
    ],
  },
];

export function Sidebar({ activeItem, onNavigate }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={`fixed left-0 top-0 h-screen bg-surface-900/80 backdrop-blur-xl border-r border-surface-700/50 z-40 flex flex-col transition-all duration-300 ${
        collapsed ? 'w-[68px]' : 'w-[260px]'
      }`}
    >
      {/* ── Logo ────────────────────────────────────────────── */}
      <div className="flex items-center gap-3 px-5 h-16 border-b border-surface-700/50">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center flex-shrink-0">
          <Zap className="w-5 h-5 text-white" />
        </div>
        {!collapsed && (
          <span className="text-lg font-bold gradient-text tracking-tight">
            InfraForge
          </span>
        )}
      </div>

      {/* ── Navigation ──────────────────────────────────────── */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-6">
        {navSections.map((section) => (
          <div key={section.title}>
            {!collapsed && (
              <p className="text-[10px] font-semibold tracking-widest text-surface-400 uppercase mb-2 px-2">
                {section.title}
              </p>
            )}
            <div className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeItem === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => onNavigate(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group cursor-pointer ${
                      isActive
                        ? 'bg-brand-500/15 text-brand-400 shadow-sm shadow-brand-500/10'
                        : 'text-surface-300 hover:bg-surface-800/60 hover:text-surface-100'
                    }`}
                    title={collapsed ? item.label : undefined}
                  >
                    <Icon
                      className={`w-[18px] h-[18px] flex-shrink-0 transition-colors ${
                        isActive
                          ? 'text-brand-400'
                          : 'text-surface-400 group-hover:text-surface-200'
                      }`}
                    />
                    {!collapsed && (
                      <>
                        <span className="flex-1 text-left">{item.label}</span>
                        {item.badge && (
                          <span
                            className={`text-[10px] font-bold min-w-[20px] h-5 flex items-center justify-center rounded-full px-1.5 ${
                              item.badgeColor === 'danger'
                                ? 'bg-danger-500/20 text-danger-400'
                                : 'bg-brand-500/20 text-brand-400'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* ── Collapse Toggle ─────────────────────────────────── */}
      <div className="border-t border-surface-700/50 p-3">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-surface-400 hover:text-surface-200 hover:bg-surface-800/60 transition-all text-sm cursor-pointer"
        >
          {collapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <>
              <ChevronLeft className="w-4 h-4" />
              <span>Collapse</span>
            </>
          )}
        </button>
      </div>

      {/* ── Settings ────────────────────────────────────────── */}
      <div className="border-t border-surface-700/50 p-3">
        <button
          onClick={() => onNavigate('settings')}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all cursor-pointer ${
            activeItem === 'settings'
              ? 'bg-brand-500/15 text-brand-400'
              : 'text-surface-400 hover:text-surface-200 hover:bg-surface-800/60'
          }`}
        >
          <Settings className="w-[18px] h-[18px]" />
          {!collapsed && <span>Settings</span>}
        </button>
      </div>
    </aside>
  );
}
