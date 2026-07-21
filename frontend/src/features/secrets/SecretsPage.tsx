/**
 * InfraForge — Secrets Management Page
 */

import { useState } from 'react';
import { KeyRound, Plus, Eye, EyeOff, Trash2, Copy, Check, Shield, Lock } from 'lucide-react';

interface SecretItem {
  id: string; key: string; maskedValue: string; description: string; version: number; updatedAt: string;
}

const mockSecrets: SecretItem[] = [
  { id: '1', key: 'DATABASE_URL', maskedValue: '••••••••••••••', description: 'Primary PostgreSQL connection string', version: 3, updatedAt: '2026-07-20' },
  { id: '2', key: 'REDIS_URL', maskedValue: '••••••••••••••', description: 'Redis cache connection', version: 1, updatedAt: '2026-07-18' },
  { id: '3', key: 'AWS_ACCESS_KEY_ID', maskedValue: '••••••••••••••', description: 'AWS IAM access key', version: 2, updatedAt: '2026-07-15' },
  { id: '4', key: 'AWS_SECRET_ACCESS_KEY', maskedValue: '••••••••••••••', description: 'AWS IAM secret key', version: 2, updatedAt: '2026-07-15' },
  { id: '5', key: 'JWT_SECRET', maskedValue: '••••••••••••••', description: 'JWT signing secret', version: 1, updatedAt: '2026-06-01' },
  { id: '6', key: 'STRIPE_API_KEY', maskedValue: '••••••••••••••', description: 'Stripe payment API key', version: 4, updatedAt: '2026-07-21' },
  { id: '7', key: 'SENDGRID_KEY', maskedValue: '••••••••••••••', description: 'SendGrid email API key', version: 1, updatedAt: '2026-05-10' },
];

export function SecretsPage() {
  const [revealedIds, setRevealedIds] = useState<Set<string>>(new Set());
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  const toggleReveal = (id: string) => {
    setRevealedIds(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const copyKey = (id: string) => {
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-surface-50">Secrets Management</h2>
          <p className="text-sm text-surface-400 mt-1">Encrypted environment variables and API keys</p>
        </div>
        <button onClick={() => setShowAddModal(!showAddModal)}
          className="flex items-center gap-2 bg-brand-500 hover:bg-brand-600 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-all cursor-pointer">
          <Plus className="w-4 h-4" /> Add Secret
        </button>
      </div>

      {/* Security Notice */}
      <div className="glass-card p-4 flex items-start gap-3 border-brand-500/20 bg-brand-500/5">
        <Shield className="w-5 h-5 text-brand-400 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-medium text-surface-200">Secrets are encrypted with AES-256 at rest</p>
          <p className="text-xs text-surface-400 mt-0.5">Values are never logged or exposed in API responses. Only authorized users can reveal secrets.</p>
        </div>
      </div>

      {/* Secrets List */}
      <div className="glass-card overflow-hidden">
        <div className="divide-y divide-surface-800/50">
          {mockSecrets.map((secret, i) => (
            <div key={secret.id} className="px-5 py-4 hover:bg-surface-800/30 transition-colors animate-slide-up" style={{ animationDelay: `${i * 50}ms` }}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-surface-800/60"><Lock className="w-4 h-4 text-surface-300" /></div>
                  <div>
                    <div className="flex items-center gap-2">
                      <code className="text-sm font-semibold font-mono text-surface-100">{secret.key}</code>
                      <span className="text-[10px] font-medium text-surface-400 bg-surface-800/60 px-1.5 py-0.5 rounded">v{secret.version}</span>
                    </div>
                    <p className="text-xs text-surface-400 mt-0.5">{secret.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm text-surface-400 min-w-[120px]">
                    {revealedIds.has(secret.id) ? 'sk_live_abc123...' : secret.maskedValue}
                  </span>
                  <button onClick={() => toggleReveal(secret.id)}
                    className="p-1.5 rounded-lg hover:bg-surface-700/50 text-surface-400 hover:text-surface-200 cursor-pointer">
                    {revealedIds.has(secret.id) ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                  <button onClick={() => copyKey(secret.id)}
                    className="p-1.5 rounded-lg hover:bg-surface-700/50 text-surface-400 hover:text-surface-200 cursor-pointer">
                    {copiedId === secret.id ? <Check className="w-4 h-4 text-success-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                  <button className="p-1.5 rounded-lg hover:bg-danger-500/15 text-surface-400 hover:text-danger-400 cursor-pointer">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
