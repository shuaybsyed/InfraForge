/**
 * InfraForge — Stat Card Component
 * 
 * Reusable card for displaying key metrics on the dashboard.
 * Uses glassmorphism styling with animated hover effects.
 */

import type { LucideIcon } from 'lucide-react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: number;
    direction: 'up' | 'down' | 'flat';
    label: string;
  };
  accentColor?: string;
  delay?: number;
}

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  accentColor = 'brand',
  delay = 0,
}: StatCardProps) {
  const colorMap: Record<string, string> = {
    brand: 'from-brand-500/20 to-brand-500/5 border-brand-500/20 text-brand-400',
    accent: 'from-accent-500/20 to-accent-500/5 border-accent-500/20 text-accent-400',
    success: 'from-success-500/20 to-success-500/5 border-success-500/20 text-success-400',
    warning: 'from-warning-500/20 to-warning-500/5 border-warning-500/20 text-warning-400',
    danger: 'from-danger-500/20 to-danger-500/5 border-danger-500/20 text-danger-400',
  };

  const iconBgMap: Record<string, string> = {
    brand: 'bg-brand-500/15 text-brand-400',
    accent: 'bg-accent-500/15 text-accent-400',
    success: 'bg-success-500/15 text-success-400',
    warning: 'bg-warning-500/15 text-warning-400',
    danger: 'bg-danger-500/15 text-danger-400',
  };

  const trendColor = trend
    ? trend.direction === 'up'
      ? 'text-success-400'
      : trend.direction === 'down'
      ? 'text-danger-400'
      : 'text-surface-400'
    : '';

  const TrendIcon =
    trend?.direction === 'up'
      ? TrendingUp
      : trend?.direction === 'down'
      ? TrendingDown
      : Minus;

  return (
    <div
      className={`glass-card p-5 bg-gradient-to-br ${colorMap[accentColor]} animate-slide-up`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-3">
          <p className="text-xs font-semibold text-surface-400 uppercase tracking-wider">
            {title}
          </p>
          <p className="text-3xl font-bold text-surface-50 tracking-tight">
            {value}
          </p>
          {trend && (
            <div className={`flex items-center gap-1.5 text-xs font-medium ${trendColor}`}>
              <TrendIcon className="w-3.5 h-3.5" />
              <span>{trend.value}%</span>
              <span className="text-surface-400">{trend.label}</span>
            </div>
          )}
          {subtitle && !trend && (
            <p className="text-xs text-surface-400">{subtitle}</p>
          )}
        </div>
        <div className={`p-3 rounded-xl ${iconBgMap[accentColor]}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  );
}
