/**
 * InfraForge — Main Dashboard Page
 * 
 * This is the landing page after login. It gives engineers a
 * bird's-eye view of their infrastructure in one glance.
 * 
 * DESIGN INSPIRATION:
 * - Vercel's deployment dashboard
 * - Datadog's monitoring overview
 * - AWS Console home page
 * 
 * LAYOUT:
 * - Top row: Key metric stat cards
 * - Middle: Charts (metrics + deployment history)
 * - Bottom: Deployment feed, resource list, alerts
 */

import {
  FolderKanban,
  Rocket,
  Container,
  DollarSign,
  Clock,
  ShieldCheck,
  AlertTriangle,
  Activity,
} from 'lucide-react';
import { StatCard } from '../../components/ui/StatCard';
import { DeploymentFeed } from '../../components/ui/DeploymentFeed';
import { ResourceList } from '../../components/ui/ResourceList';
import { AlertPanel } from '../../components/ui/AlertPanel';
import { MetricsChart } from '../../components/charts/MetricsChart';
import { DeployHistoryChart } from '../../components/charts/DeployHistoryChart';
import {
  mockDashboardStats,
  mockDeployments,
  mockResources,
  mockAlerts,
  mockCpuMetrics,
  mockMemoryMetrics,
  mockNetworkMetrics,
  mockDeploymentHistory,
} from '../../lib/mock-data';

export function DashboardPage() {
  const stats = mockDashboardStats;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* ── Stat Cards ───────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Active Projects"
          value={stats.active_projects}
          icon={FolderKanban}
          trend={{ value: 8, direction: 'up', label: 'vs last month' }}
          accentColor="brand"
          delay={0}
        />
        <StatCard
          title="Total Deployments"
          value={stats.total_deployments.toLocaleString()}
          icon={Rocket}
          trend={{ value: 12, direction: 'up', label: 'this week' }}
          accentColor="accent"
          delay={100}
        />
        <StatCard
          title="Running Containers"
          value={stats.running_containers}
          icon={Container}
          trend={{ value: 3, direction: 'up', label: 'scaled up' }}
          accentColor="success"
          delay={200}
        />
        <StatCard
          title="Monthly Cost"
          value={`$${stats.estimated_monthly_cost.toLocaleString()}`}
          icon={DollarSign}
          trend={{ value: 5, direction: 'down', label: 'optimized' }}
          accentColor="warning"
          delay={300}
        />
      </div>

      {/* ── Secondary Stats Row ──────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Avg Deploy Time"
          value={`${Math.floor(stats.avg_deploy_time_seconds / 60)}m ${stats.avg_deploy_time_seconds % 60}s`}
          icon={Clock}
          subtitle="Target: < 3 minutes"
          accentColor="brand"
          delay={100}
        />
        <StatCard
          title="Uptime"
          value={`${stats.uptime_percentage}%`}
          icon={ShieldCheck}
          subtitle="SLA target: 99.9%"
          accentColor="success"
          delay={200}
        />
        <StatCard
          title="Failed Deploys"
          value={stats.failed_deployments}
          icon={AlertTriangle}
          subtitle="2.7% failure rate"
          accentColor="danger"
          delay={300}
        />
        <StatCard
          title="Active Alerts"
          value={stats.active_alerts}
          icon={Activity}
          subtitle="1 critical, 1 warning"
          accentColor="danger"
          delay={400}
        />
      </div>

      {/* ── Metrics Charts ───────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <MetricsChart
          title="CPU Usage"
          data={mockCpuMetrics}
          color="oklch(0.55 0.18 250)"
          gradientId="cpuGrad"
          warningThreshold={80}
        />
        <MetricsChart
          title="Memory Usage"
          data={mockMemoryMetrics}
          color="oklch(0.72 0.18 190)"
          gradientId="memGrad"
          warningThreshold={85}
        />
        <MetricsChart
          title="Network I/O"
          data={mockNetworkMetrics}
          color="oklch(0.69 0.19 155)"
          gradientId="netGrad"
          unit=" Mbps"
        />
      </div>

      {/* ── Deployment History + Activity ─────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <DeploymentFeed deployments={mockDeployments} />
        </div>
        <div>
          <DeployHistoryChart data={mockDeploymentHistory} />
        </div>
      </div>

      {/* ── Resources + Alerts ───────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <ResourceList resources={mockResources} />
        </div>
        <div>
          <AlertPanel alerts={mockAlerts} />
        </div>
      </div>
    </div>
  );
}
