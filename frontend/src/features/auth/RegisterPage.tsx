/**
 * InfraForge — Register Page
 */

import { useState } from 'react';
import { Zap, Mail, Lock, User, Building2, ArrowRight } from 'lucide-react';

interface RegisterPageProps {
  onRegister: (email: string, password: string, fullName: string, orgName: string) => void;
  onSwitchToLogin: () => void;
}

export function RegisterPage({ onRegister, onSwitchToLogin }: RegisterPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [orgName, setOrgName] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    await onRegister(email, password, fullName, orgName);
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-surface-950 flex items-center justify-center p-8">
      <div className="w-full max-w-md space-y-8 animate-fade-in">
        <div className="flex items-center gap-3 justify-center">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <span className="text-2xl font-bold gradient-text">InfraForge</span>
        </div>

        <div className="text-center">
          <h2 className="text-2xl font-bold text-surface-50">Create your account</h2>
          <p className="text-surface-400 mt-1">Start building cloud infrastructure today</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-surface-300 uppercase tracking-wider">Full Name</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
              <input
                type="text" value={fullName} onChange={(e) => setFullName(e.target.value)}
                className="w-full bg-surface-800/60 border border-surface-700/50 rounded-lg pl-10 pr-4 py-3 text-surface-100 text-sm placeholder-surface-500 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500/30 transition-all"
                placeholder="Jane Doe" required
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-surface-300 uppercase tracking-wider">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
              <input
                type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-surface-800/60 border border-surface-700/50 rounded-lg pl-10 pr-4 py-3 text-surface-100 text-sm placeholder-surface-500 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500/30 transition-all"
                placeholder="you@company.com" required
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-surface-300 uppercase tracking-wider">Organization Name</label>
            <div className="relative">
              <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
              <input
                type="text" value={orgName} onChange={(e) => setOrgName(e.target.value)}
                className="w-full bg-surface-800/60 border border-surface-700/50 rounded-lg pl-10 pr-4 py-3 text-surface-100 text-sm placeholder-surface-500 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500/30 transition-all"
                placeholder="My Company" required
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-surface-300 uppercase tracking-wider">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
              <input
                type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-surface-800/60 border border-surface-700/50 rounded-lg pl-10 pr-4 py-3 text-surface-100 text-sm placeholder-surface-500 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500/30 transition-all"
                placeholder="Min 8 characters" required minLength={8}
              />
            </div>
          </div>
          <button type="submit" disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 bg-brand-500 hover:bg-brand-600 text-white font-semibold py-3 rounded-lg transition-all hover:shadow-lg hover:shadow-brand-500/25 disabled:opacity-50 cursor-pointer">
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>Create Account <ArrowRight className="w-4 h-4" /></>
            )}
          </button>
        </form>
        <p className="text-center text-sm text-surface-400">
          Already have an account?{' '}
          <button onClick={onSwitchToLogin} className="text-brand-400 hover:text-brand-300 font-medium cursor-pointer">Sign in</button>
        </p>
      </div>
    </div>
  );
}
