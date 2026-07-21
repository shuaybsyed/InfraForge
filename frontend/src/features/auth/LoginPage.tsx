/**
 * InfraForge — Login Page
 */

import { useState } from 'react';
import { Zap, Mail, Lock, ArrowRight, Eye, EyeOff } from 'lucide-react';

interface LoginPageProps {
  onLogin: (email: string, password: string) => void;
  onSwitchToRegister: () => void;
}

export function LoginPage({ onLogin, onSwitchToRegister }: LoginPageProps) {
  const [email, setEmail] = useState('sarah@infraforge.dev');
  const [password, setPassword] = useState('password123');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    await onLogin(email, password);
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-surface-950 flex">
      {/* Left: Brand Panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-brand-900/80 via-surface-950 to-accent-900/30 items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-72 h-72 bg-brand-500 rounded-full blur-[120px]" />
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-accent-500 rounded-full blur-[150px]" />
        </div>
        <div className="relative z-10 max-w-md space-y-8">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center">
              <Zap className="w-7 h-7 text-white" />
            </div>
            <span className="text-3xl font-bold gradient-text">InfraForge</span>
          </div>
          <h1 className="text-4xl font-bold text-surface-50 leading-tight">
            Enterprise Cloud Infrastructure
            <span className="gradient-text"> Automation Platform</span>
          </h1>
          <p className="text-surface-300 text-lg leading-relaxed">
            Provision, deploy, monitor, and scale your cloud infrastructure from a single dashboard.
          </p>
          <div className="grid grid-cols-2 gap-4 pt-4">
            {['Terraform IaC', 'CI/CD Pipelines', 'Auto-Scaling', 'AI Assistant'].map((feature) => (
              <div key={feature} className="flex items-center gap-2 text-sm text-surface-300">
                <div className="w-1.5 h-1.5 rounded-full bg-brand-500" />
                {feature}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right: Login Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md space-y-8 animate-fade-in">
          <div className="lg:hidden flex items-center gap-3 justify-center mb-8">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold gradient-text">InfraForge</span>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-surface-50">Welcome back</h2>
            <p className="text-surface-400 mt-1">Sign in to your account</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-surface-300 uppercase tracking-wider">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-surface-800/60 border border-surface-700/50 rounded-lg pl-10 pr-4 py-3 text-surface-100 text-sm placeholder-surface-500 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500/30 transition-all"
                  placeholder="you@company.com"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-surface-300 uppercase tracking-wider">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-surface-800/60 border border-surface-700/50 rounded-lg pl-10 pr-10 py-3 text-surface-100 text-sm placeholder-surface-500 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500/30 transition-all"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-surface-400 hover:text-surface-200 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 bg-brand-500 hover:bg-brand-600 text-white font-semibold py-3 rounded-lg transition-all hover:shadow-lg hover:shadow-brand-500/25 disabled:opacity-50 cursor-pointer"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>Sign In <ArrowRight className="w-4 h-4" /></>
              )}
            </button>
          </form>

          <p className="text-center text-sm text-surface-400">
            Don&apos;t have an account?{' '}
            <button onClick={onSwitchToRegister} className="text-brand-400 hover:text-brand-300 font-medium cursor-pointer">
              Create one
            </button>
          </p>

          <div className="glass-card p-4 text-xs text-surface-400">
            <p className="font-semibold text-surface-300 mb-1">Demo Credentials</p>
            <p>Email: sarah@infraforge.dev</p>
            <p>Password: password123</p>
          </div>
        </div>
      </div>
    </div>
  );
}
