/**
 * InfraForge — Main Application Component
 */

import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';

// Pages
import { DashboardPage } from './features/dashboard/DashboardPage';
import { ProjectsPage } from './features/projects/ProjectsPage';
import { InfrastructurePage } from './features/infrastructure/InfrastructurePage';
import { DeploymentsPage } from './features/deployments/DeploymentsPage';
import { MonitoringPage } from './features/monitoring/MonitoringPage';
import { SecretsPage } from './features/secrets/SecretsPage';
import { AnalyticsPage } from './features/analytics/AnalyticsPage';
import { AIAssistantPage } from './features/ai-assistant/AIAssistantPage';
import { AutoScalingPage } from './features/autoscaling/AutoScalingPage';
import { LoginPage } from './features/auth/LoginPage';
import { RegisterPage } from './features/auth/RegisterPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 2,
      refetchOnWindowFocus: false,
    },
  },
});

const pageTitles: Record<string, { title: string; subtitle: string }> = {
  dashboard: { title: 'Dashboard', subtitle: 'Infrastructure overview at a glance' },
  projects: { title: 'Projects', subtitle: 'Manage your cloud projects' },
  infrastructure: { title: 'Infrastructure', subtitle: 'Cloud resources and provisioning' },
  deployments: { title: 'Deployments', subtitle: 'Application deployment pipeline' },
  autoscaling: { title: 'Auto Scaling', subtitle: 'Scaling rules and events' },
  monitoring: { title: 'Monitoring', subtitle: 'Metrics, logs, and alerts' },
  secrets: { title: 'Secrets', subtitle: 'Environment variables and API keys' },
  security: { title: 'Security', subtitle: 'Access control and audit logs' },
  analytics: { title: 'Analytics', subtitle: 'Usage statistics and cost analysis' },
  'ai-assistant': { title: 'AI Assistant', subtitle: 'Ask questions about your infrastructure' },
  settings: { title: 'Settings', subtitle: 'Account and organization settings' },
};

function AppContent({ onLogout }: { onLogout: () => void }) {
  const [activePage, setActivePage] = useState('dashboard');
  const [sidebarCollapsed] = useState(false);

  const currentPage = pageTitles[activePage] || pageTitles.dashboard;

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard': return <DashboardPage />;
      case 'projects': return <ProjectsPage />;
      case 'infrastructure': return <InfrastructurePage />;
      case 'deployments': return <DeploymentsPage />;
      case 'autoscaling': return <AutoScalingPage />;
      case 'monitoring': return <MonitoringPage />;
      case 'secrets': return <SecretsPage />;
      case 'analytics': return <AnalyticsPage />;
      case 'ai-assistant': return <AIAssistantPage />;
      default:
        return (
          <div className="glass-card p-12 text-center animate-fade-in">
            <div className="w-16 h-16 rounded-2xl bg-brand-500/15 flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">🚧</span>
            </div>
            <h2 className="text-xl font-bold text-surface-100 mb-2">
              {currentPage.title}
            </h2>
            <p className="text-sm text-surface-400 max-w-md mx-auto">
              This section will be built in an upcoming milestone.
            </p>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-surface-950 flex overflow-hidden">
      <Sidebar activeItem={activePage} onNavigate={setActivePage} />
      <div className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${sidebarCollapsed ? 'ml-[68px]' : 'ml-[260px]'}`}>
        <Header title={currentPage.title} subtitle={currentPage.subtitle} />
        <main className="flex-1 p-6 overflow-y-auto">
          {renderPage()}
        </main>
      </div>
    </div>
  );
}

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authView, setAuthView] = useState<'login' | 'register'>('login');

  const handleLogin = async (email: string, password: string) => {
    console.log('Logging in...', { email, password });
    // In Milestone 2, this will call the real API.
    // For now, we simulate a successful login.
    setTimeout(() => setIsAuthenticated(true), 1000);
  };

  const handleRegister = async (email: string, password: string, fullName: string, orgName: string) => {
    console.log('Registering...', { email, password, fullName, orgName });
    setTimeout(() => setIsAuthenticated(true), 1000);
  };

  return (
    <QueryClientProvider client={queryClient}>
      {!isAuthenticated ? (
        authView === 'login' ? (
          <LoginPage onLogin={handleLogin} onSwitchToRegister={() => setAuthView('register')} />
        ) : (
          <RegisterPage onRegister={handleRegister} onSwitchToLogin={() => setAuthView('login')} />
        )
      ) : (
        <AppContent onLogout={() => setIsAuthenticated(false)} />
      )}
    </QueryClientProvider>
  );
}

export default App;
