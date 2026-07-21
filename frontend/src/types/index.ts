/**
 * InfraForge — Core TypeScript Types
 * 
 * WHY TYPESCRIPT?
 * TypeScript adds static type checking to JavaScript. This means:
 * 1. Catch bugs at compile time, not runtime
 * 2. Better IDE autocompletion and refactoring
 * 3. Self-documenting code — types describe the data shape
 * 4. Safer API contracts — frontend/backend agree on data structure
 *
 * INTERVIEW TIP:
 * "We use TypeScript to enforce contracts between the frontend and backend.
 *  Every API response has a corresponding TypeScript type, so if the backend
 *  changes a field name, we catch it at compile time."
 */

// ── Health Check Types ──────────────────────────────────────────
export interface HealthCheck {
  status: string;
  service: string;
  version: string;
  environment?: string;
  checks?: {
    postgresql: boolean;
    redis: boolean;
  };
}

// ── User & Auth Types (Milestone 2 preview) ─────────────────────
export type UserRole = 'admin' | 'developer' | 'devops' | 'viewer';

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  organization_id: string;
  avatar_url?: string;
  created_at: string;
  is_active: boolean;
}

// ── Organization Types (Milestone 3 preview) ────────────────────
export interface Organization {
  id: string;
  name: string;
  slug: string;
  plan: 'free' | 'team' | 'enterprise';
  member_count: number;
  created_at: string;
}

// ── Project Types ───────────────────────────────────────────────
export type CloudProvider = 'aws' | 'azure' | 'gcp';
export type Environment = 'development' | 'staging' | 'production';
export type ProjectStatus = 'active' | 'archived' | 'provisioning';

export interface Project {
  id: string;
  name: string;
  description: string;
  cloud_provider: CloudProvider;
  environment: Environment;
  status: ProjectStatus;
  organization_id: string;
  resource_count: number;
  deployment_count: number;
  last_deployed_at?: string;
  created_at: string;
}

// ── Infrastructure Types ────────────────────────────────────────
export type ResourceType = 
  | 'vm' 
  | 'kubernetes' 
  | 'database' 
  | 'redis' 
  | 'storage' 
  | 'network' 
  | 'security_group' 
  | 'load_balancer';

export type ResourceStatus = 
  | 'pending' 
  | 'provisioning' 
  | 'running' 
  | 'stopped' 
  | 'failed' 
  | 'destroying';

export interface Resource {
  id: string;
  name: string;
  type: ResourceType;
  status: ResourceStatus;
  provider: CloudProvider;
  region: string;
  specs: Record<string, string | number>;
  cost_per_hour: number;
  created_at: string;
  project_id: string;
}

// ── Deployment Types ────────────────────────────────────────────
export type DeploymentStatus = 
  | 'queued' 
  | 'cloning' 
  | 'building' 
  | 'testing' 
  | 'pushing' 
  | 'deploying' 
  | 'health_check' 
  | 'live' 
  | 'failed' 
  | 'rolled_back';

export type DeploymentStrategy = 'rolling' | 'blue_green' | 'canary';

export interface Deployment {
  id: string;
  version: string;
  commit_hash: string;
  commit_message: string;
  author: string;
  status: DeploymentStatus;
  strategy: DeploymentStrategy;
  started_at: string;
  completed_at?: string;
  duration_seconds?: number;
  project_id: string;
  logs?: string[];
}

// ── Monitoring Types ────────────────────────────────────────────
export interface MetricPoint {
  timestamp: string;
  value: number;
}

export interface ResourceMetrics {
  cpu_usage: MetricPoint[];
  memory_usage: MetricPoint[];
  disk_usage: MetricPoint[];
  network_in: MetricPoint[];
  network_out: MetricPoint[];
}

export interface Alert {
  id: string;
  severity: 'info' | 'warning' | 'critical';
  message: string;
  resource_id: string;
  created_at: string;
  acknowledged: boolean;
}

// ── Dashboard Stats ─────────────────────────────────────────────
export interface DashboardStats {
  active_projects: number;
  total_deployments: number;
  failed_deployments: number;
  running_containers: number;
  avg_deploy_time_seconds: number;
  estimated_monthly_cost: number;
  uptime_percentage: number;
  active_alerts: number;
}

// ── Navigation Types ────────────────────────────────────────────
export interface NavItem {
  label: string;
  path: string;
  icon: string;
  badge?: number;
}
