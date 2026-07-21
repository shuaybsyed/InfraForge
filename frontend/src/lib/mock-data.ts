/**
 * InfraForge — Mock Data
 * 
 * WHY MOCK DATA?
 * Before the backend is fully connected, mock data lets us:
 * 1. Build and test the UI independently
 * 2. Demo the app without a running backend
 * 3. Develop frontend and backend in parallel
 * 
 * In production, this would be replaced by real API calls.
 * The mock data is realistic to make the dashboard feel authentic.
 */

import type { 
  DashboardStats, 
  Project, 
  Deployment, 
  Resource, 
  Alert,
  MetricPoint 
} from '../types';

// ── Dashboard Statistics ────────────────────────────────────────
export const mockDashboardStats: DashboardStats = {
  active_projects: 12,
  total_deployments: 847,
  failed_deployments: 23,
  running_containers: 156,
  avg_deploy_time_seconds: 142,
  estimated_monthly_cost: 4_827.50,
  uptime_percentage: 99.94,
  active_alerts: 3,
};

// ── Projects ────────────────────────────────────────────────────
export const mockProjects: Project[] = [
  {
    id: 'proj-001',
    name: 'Payment Gateway',
    description: 'Core payment processing microservice',
    cloud_provider: 'aws',
    environment: 'production',
    status: 'active',
    organization_id: 'org-001',
    resource_count: 8,
    deployment_count: 234,
    last_deployed_at: '2026-07-21T14:30:00Z',
    created_at: '2026-01-15T10:00:00Z',
  },
  {
    id: 'proj-002',
    name: 'User Authentication',
    description: 'OAuth2 and identity management service',
    cloud_provider: 'gcp',
    environment: 'production',
    status: 'active',
    organization_id: 'org-001',
    resource_count: 5,
    deployment_count: 189,
    last_deployed_at: '2026-07-20T09:15:00Z',
    created_at: '2026-02-01T08:00:00Z',
  },
  {
    id: 'proj-003',
    name: 'Data Pipeline',
    description: 'ETL pipeline for analytics data processing',
    cloud_provider: 'aws',
    environment: 'staging',
    status: 'active',
    organization_id: 'org-001',
    resource_count: 12,
    deployment_count: 67,
    last_deployed_at: '2026-07-19T16:45:00Z',
    created_at: '2026-03-10T12:00:00Z',
  },
  {
    id: 'proj-004',
    name: 'Mobile API',
    description: 'REST API for iOS and Android apps',
    cloud_provider: 'azure',
    environment: 'production',
    status: 'active',
    organization_id: 'org-001',
    resource_count: 6,
    deployment_count: 312,
    last_deployed_at: '2026-07-21T11:20:00Z',
    created_at: '2026-01-20T09:00:00Z',
  },
  {
    id: 'proj-005',
    name: 'ML Model Server',
    description: 'Machine learning model inference service',
    cloud_provider: 'gcp',
    environment: 'development',
    status: 'provisioning',
    organization_id: 'org-001',
    resource_count: 3,
    deployment_count: 12,
    last_deployed_at: '2026-07-18T13:00:00Z',
    created_at: '2026-06-01T14:00:00Z',
  },
];

// ── Recent Deployments ──────────────────────────────────────────
export const mockDeployments: Deployment[] = [
  {
    id: 'dep-001',
    version: 'v2.4.1',
    commit_hash: 'a3f8b2c',
    commit_message: 'Fix payment timeout handling',
    author: 'Sarah Chen',
    status: 'live',
    strategy: 'rolling',
    started_at: '2026-07-21T14:25:00Z',
    completed_at: '2026-07-21T14:30:00Z',
    duration_seconds: 300,
    project_id: 'proj-001',
  },
  {
    id: 'dep-002',
    version: 'v1.12.0',
    commit_hash: 'b7e4d1a',
    commit_message: 'Add multi-factor authentication support',
    author: 'Marcus Rivera',
    status: 'deploying',
    strategy: 'blue_green',
    started_at: '2026-07-21T14:50:00Z',
    duration_seconds: undefined,
    project_id: 'proj-002',
  },
  {
    id: 'dep-003',
    version: 'v0.8.3',
    commit_hash: 'c2a9f5e',
    commit_message: 'Optimize Spark job partitioning',
    author: 'Elena Volkov',
    status: 'testing',
    strategy: 'canary',
    started_at: '2026-07-21T14:55:00Z',
    duration_seconds: undefined,
    project_id: 'proj-003',
  },
  {
    id: 'dep-004',
    version: 'v3.1.0',
    commit_hash: 'd8f2e7b',
    commit_message: 'Update GraphQL schema for v3 API',
    author: 'James Park',
    status: 'failed',
    strategy: 'rolling',
    started_at: '2026-07-21T13:10:00Z',
    completed_at: '2026-07-21T13:15:00Z',
    duration_seconds: 300,
    project_id: 'proj-004',
  },
  {
    id: 'dep-005',
    version: 'v2.4.0',
    commit_hash: 'e1b3c4d',
    commit_message: 'Refactor payment validation logic',
    author: 'Sarah Chen',
    status: 'live',
    strategy: 'rolling',
    started_at: '2026-07-21T10:00:00Z',
    completed_at: '2026-07-21T10:04:00Z',
    duration_seconds: 240,
    project_id: 'proj-001',
  },
];

// ── Infrastructure Resources ────────────────────────────────────
export const mockResources: Resource[] = [
  {
    id: 'res-001',
    name: 'api-gateway-prod',
    type: 'load_balancer',
    status: 'running',
    provider: 'aws',
    region: 'us-east-1',
    specs: { type: 'ALB', connections: 2400 },
    cost_per_hour: 0.025,
    created_at: '2026-01-15T10:00:00Z',
    project_id: 'proj-001',
  },
  {
    id: 'res-002',
    name: 'payment-cluster',
    type: 'kubernetes',
    status: 'running',
    provider: 'aws',
    region: 'us-east-1',
    specs: { nodes: 4, pods: 24, cpu: '16 vCPU', memory: '64 GB' },
    cost_per_hour: 0.80,
    created_at: '2026-01-15T10:30:00Z',
    project_id: 'proj-001',
  },
  {
    id: 'res-003',
    name: 'auth-db-primary',
    type: 'database',
    status: 'running',
    provider: 'gcp',
    region: 'us-central1',
    specs: { engine: 'PostgreSQL 16', storage: '500 GB', iops: 3000 },
    cost_per_hour: 0.35,
    created_at: '2026-02-01T08:00:00Z',
    project_id: 'proj-002',
  },
  {
    id: 'res-004',
    name: 'ml-inference-vm',
    type: 'vm',
    status: 'provisioning',
    provider: 'gcp',
    region: 'us-central1',
    specs: { type: 'n1-highmem-8', gpu: 'T4', memory: '52 GB' },
    cost_per_hour: 1.20,
    created_at: '2026-07-21T13:00:00Z',
    project_id: 'proj-005',
  },
  {
    id: 'res-005',
    name: 'session-cache',
    type: 'redis',
    status: 'running',
    provider: 'aws',
    region: 'us-east-1',
    specs: { type: 'r6g.large', memory: '13 GB', cluster: 'true' },
    cost_per_hour: 0.15,
    created_at: '2026-02-15T09:00:00Z',
    project_id: 'proj-002',
  },
];

// ── Alerts ──────────────────────────────────────────────────────
export const mockAlerts: Alert[] = [
  {
    id: 'alert-001',
    severity: 'critical',
    message: 'CPU usage exceeded 90% on payment-cluster node-3',
    resource_id: 'res-002',
    created_at: '2026-07-21T14:45:00Z',
    acknowledged: false,
  },
  {
    id: 'alert-002',
    severity: 'warning',
    message: 'Disk usage at 78% on auth-db-primary',
    resource_id: 'res-003',
    created_at: '2026-07-21T12:30:00Z',
    acknowledged: false,
  },
  {
    id: 'alert-003',
    severity: 'info',
    message: 'Auto-scaling triggered: added 2 pods to payment-cluster',
    resource_id: 'res-002',
    created_at: '2026-07-21T14:20:00Z',
    acknowledged: true,
  },
];

// ── Generate realistic time-series metrics ──────────────────────
function generateMetrics(hours: number, baseValue: number, variance: number): MetricPoint[] {
  const points: MetricPoint[] = [];
  const now = new Date();
  for (let i = hours * 4; i >= 0; i--) {
    const timestamp = new Date(now.getTime() - i * 15 * 60 * 1000);
    const noise = (Math.random() - 0.5) * variance;
    const trend = Math.sin(i / 8) * (variance / 3);
    points.push({
      timestamp: timestamp.toISOString(),
      value: Math.max(0, Math.min(100, baseValue + noise + trend)),
    });
  }
  return points;
}

export const mockCpuMetrics = generateMetrics(6, 45, 30);
export const mockMemoryMetrics = generateMetrics(6, 62, 15);
export const mockNetworkMetrics = generateMetrics(6, 35, 25);
export const mockDiskMetrics = generateMetrics(6, 55, 10);

// ── Deployment History for Recharts ─────────────────────────────
export const mockDeploymentHistory = [
  { date: 'Mon', successful: 12, failed: 1 },
  { date: 'Tue', successful: 18, failed: 2 },
  { date: 'Wed', successful: 15, failed: 0 },
  { date: 'Thu', successful: 22, failed: 3 },
  { date: 'Fri', successful: 19, failed: 1 },
  { date: 'Sat', successful: 8, failed: 0 },
  { date: 'Sun', successful: 5, failed: 0 },
];

export const mockCostBreakdown = [
  { name: 'Compute', value: 2400, color: '#6366f1' },
  { name: 'Database', value: 1200, color: '#06b6d4' },
  { name: 'Storage', value: 450, color: '#10b981' },
  { name: 'Network', value: 380, color: '#f59e0b' },
  { name: 'Other', value: 397.5, color: '#8b5cf6' },
];
