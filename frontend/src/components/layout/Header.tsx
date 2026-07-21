/**
 * InfraForge — Top Header Bar
 * 
 * The header provides:
 * - Breadcrumb-style current page title
 * - Search bar for quick access
 * - Notifications bell with alert count
 * - User profile menu
 * - Organization switcher (preview for Milestone 3)
 */

import {
  Search,
  Bell,
  ChevronDown,
  Plus,
  Command,
} from 'lucide-react';
import { mockAlerts } from '../../lib/mock-data';

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export function Header({ title, subtitle }: HeaderProps) {
  const unacknowledgedAlerts = mockAlerts.filter(a => !a.acknowledged).length;

  return (
    <header className="h-16 bg-surface-900/50 backdrop-blur-xl border-b border-surface-700/50 flex items-center justify-between px-6 sticky top-0 z-30">
      {/* ── Left: Page Title ──────────────────────────────── */}
      <div className="flex items-center gap-4">
        <div>
          <h1 className="text-lg font-semibold text-surface-50">{title}</h1>
          {subtitle && (
            <p className="text-xs text-surface-400 mt-0.5">{subtitle}</p>
          )}
        </div>
      </div>

      {/* ── Center: Search ────────────────────────────────── */}
      <div className="hidden md:flex items-center gap-2 bg-surface-800/60 border border-surface-700/50 rounded-lg px-3 py-2 w-80 hover:border-surface-600 transition-colors">
        <Search className="w-4 h-4 text-surface-400" />
        <input
          type="text"
          placeholder="Search projects, deployments..."
          className="bg-transparent border-none outline-none text-sm text-surface-200 placeholder-surface-500 flex-1"
        />
        <div className="flex items-center gap-0.5 text-[10px] font-medium text-surface-500 bg-surface-700/60 rounded px-1.5 py-0.5">
          <Command className="w-3 h-3" />
          <span>K</span>
        </div>
      </div>

      {/* ── Right: Actions ────────────────────────────────── */}
      <div className="flex items-center gap-3">
        {/* New Deployment Button */}
        <button className="hidden sm:flex items-center gap-2 bg-brand-500 hover:bg-brand-600 text-white text-sm font-medium px-4 py-2 rounded-lg transition-all hover:shadow-lg hover:shadow-brand-500/25 cursor-pointer">
          <Plus className="w-4 h-4" />
          <span>Deploy</span>
        </button>

        {/* Notifications */}
        <button className="relative p-2 rounded-lg text-surface-400 hover:text-surface-200 hover:bg-surface-800/60 transition-colors cursor-pointer">
          <Bell className="w-5 h-5" />
          {unacknowledgedAlerts > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 bg-danger-500 rounded-full text-[10px] font-bold text-white flex items-center justify-center">
              {unacknowledgedAlerts}
            </span>
          )}
        </button>

        {/* User Avatar */}
        <button className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-surface-800/60 transition-colors cursor-pointer">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center text-white text-sm font-bold">
            SC
          </div>
          <div className="hidden lg:block text-left">
            <p className="text-sm font-medium text-surface-200">Sarah Chen</p>
            <p className="text-[10px] text-surface-400">Admin</p>
          </div>
          <ChevronDown className="w-4 h-4 text-surface-400 hidden lg:block" />
        </button>
      </div>
    </header>
  );
}
