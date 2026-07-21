/**
 * InfraForge — AI Infrastructure Assistant
 */

import { useState, useRef, useEffect } from 'react';
import { Bot, Send, User, Sparkles, Cpu, DollarSign, AlertTriangle, Lightbulb } from 'lucide-react';

interface Message {
  id: string; role: 'user' | 'assistant'; content: string; timestamp: Date;
}

const suggestedQueries = [
  { icon: AlertTriangle, text: 'Why did the last deployment fail?', color: 'text-danger-400' },
  { icon: Cpu, text: 'Why is CPU usage high on payment-cluster?', color: 'text-warning-400' },
  { icon: DollarSign, text: 'How can I reduce infrastructure costs?', color: 'text-success-400' },
  { icon: Lightbulb, text: 'Suggest performance improvements', color: 'text-brand-400' },
];

const aiResponses: Record<string, string> = {
  'fail': `## Deployment Failure Analysis

**Deployment v3.1.0** for the Mobile API project failed during the **testing stage**.

### Root Cause
The integration test suite detected a breaking change in the GraphQL schema update. Specifically:
- \`UserProfile.avatar\` field was renamed to \`UserProfile.avatarUrl\` without a deprecation period
- 3 downstream consumer tests failed with \`FieldNotFoundError\`

### Recommended Fix
1. Add a deprecated alias for the old field name
2. Update consumer services to use the new field name
3. Remove the alias after all consumers have migrated

### Prevention
Consider adding **schema compatibility checks** to your CI pipeline using a tool like GraphQL Inspector.`,

  'cpu': `## High CPU Analysis: payment-cluster

**Current CPU: 87%** on node-3 (threshold: 75%)

### Diagnosis
The spike correlates with:
- **3x increase** in payment processing requests (Black Friday preview traffic)
- Memory-intensive fraud detection ML model running alongside payment processing
- Node-3 is handling **disproportionate traffic** due to pod anti-affinity rules

### Recommendations
1. **Immediate**: Scale the node group from 4 → 6 nodes
2. **Short-term**: Move the fraud detection model to a dedicated node pool with GPU support
3. **Long-term**: Implement request-based autoscaling (HPA) with a target CPU of 60%

### Estimated Impact
- Scaling to 6 nodes: +$0.40/hr (~$292/mo)
- Dedicated ML nodes: more efficient GPU utilization, -15% overall cost`,

  'cost': `## Cost Optimization Report

**Current Monthly Spend: $4,827.50**

### Top Savings Opportunities

| Opportunity | Savings | Effort |
|------------|---------|--------|
| Right-size ML inference VMs | $380/mo | Medium |
| Use spot instances for staging | $250/mo | Low |
| Implement auto-scaling for dev envs | $180/mo | Low |
| Switch to reserved instances (1yr) | $420/mo | Low |
| Consolidate Redis clusters | $95/mo | Medium |

### Total Potential Savings: **$1,325/mo (27%)**

### Quick Wins
1. **Dev environment auto-shutdown**: Schedule dev resources to stop outside business hours
2. **Spot instances**: Use spot/preemptible VMs for staging (70% cheaper, acceptable for non-prod)
3. **Reserved pricing**: Commit to 1-year reserved instances for production workloads`,

  'performance': `## Performance Recommendations

Based on your infrastructure metrics and deployment patterns:

### 1. Database Optimization
- **auth-db-primary** has 78% disk usage — consider adding read replicas
- Query analysis shows 3 slow queries (>500ms) — add composite indexes

### 2. Caching Strategy
- Cache hit rate on session-cache is only 62% — review TTL settings
- Add application-level caching for the /api/v1/users endpoint (called 2,400/min)

### 3. CDN & Edge
- Static assets are served from origin — add CloudFront/Cloud CDN
- Expected latency reduction: 60-80% for global users

### 4. Container Optimization
- Payment API container image is 1.2GB — use multi-stage builds to reduce to ~200MB
- Faster deployments, less registry storage cost`,
};

function getAIResponse(query: string): string {
  const lower = query.toLowerCase();
  if (lower.includes('fail') || lower.includes('error')) return aiResponses['fail'];
  if (lower.includes('cpu') || lower.includes('high') || lower.includes('usage')) return aiResponses['cpu'];
  if (lower.includes('cost') || lower.includes('reduce') || lower.includes('cheap') || lower.includes('save')) return aiResponses['cost'];
  if (lower.includes('performance') || lower.includes('improve') || lower.includes('optim') || lower.includes('suggest')) return aiResponses['performance'];
  return `I've analyzed your infrastructure. Here are my observations:\n\n- **5 projects** running across AWS, GCP, and Azure\n- **156 containers** active with 99.94% uptime\n- **3 active alerts** requiring attention\n- Monthly cost trending at **$4,827.50**\n\nCould you be more specific about what you'd like me to analyze? I can help with:\n- Deployment failures\n- Performance issues\n- Cost optimization\n- Security recommendations`;
}

export function AIAssistantPage() {
  const [messages, setMessages] = useState<Message[]>([
    { id: '0', role: 'assistant', content: 'Hello! I\'m your AI Infrastructure Assistant. I can analyze your deployments, diagnose issues, optimize costs, and recommend improvements.\n\nWhat would you like to know?', timestamp: new Date() }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text: string) => {
    if (!text.trim()) return;
    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: text, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    await new Promise(r => setTimeout(r, 1500));
    const aiMsg: Message = { id: (Date.now() + 1).toString(), role: 'assistant', content: getAIResponse(text), timestamp: new Date() };
    setMessages(prev => [...prev, aiMsg]);
    setIsTyping(false);
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col animate-fade-in">
      {/* Suggestions */}
      {messages.length <= 1 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
          {suggestedQueries.map(q => (
            <button key={q.text} onClick={() => sendMessage(q.text)}
              className="glass-card p-4 flex items-center gap-3 text-left hover:border-brand-500/40 transition-all cursor-pointer group">
              <q.icon className={`w-5 h-5 ${q.color} flex-shrink-0`} />
              <span className="text-sm text-surface-300 group-hover:text-surface-100">{q.text}</span>
            </button>
          ))}
        </div>
      )}

      {/* Chat Messages */}
      <div ref={chatRef} className="flex-1 overflow-y-auto space-y-4 pr-2">
        {messages.map(msg => (
          <div key={msg.id} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : ''} animate-slide-up`}>
            {msg.role === 'assistant' && (
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center flex-shrink-0">
                <Bot className="w-5 h-5 text-white" />
              </div>
            )}
            <div className={`max-w-[70%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
              msg.role === 'user' ? 'bg-brand-500 text-white rounded-br-sm' : 'glass-card rounded-bl-sm'
            }`}>
              <div className="whitespace-pre-wrap text-surface-200" style={msg.role === 'user' ? { color: 'white' } : {}}>
                {msg.content}
              </div>
            </div>
            {msg.role === 'user' && (
              <div className="w-8 h-8 rounded-lg bg-surface-700 flex items-center justify-center flex-shrink-0">
                <User className="w-5 h-5 text-surface-300" />
              </div>
            )}
          </div>
        ))}
        {isTyping && (
          <div className="flex gap-3 animate-slide-up">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-5 h-5 text-white animate-pulse" />
            </div>
            <div className="glass-card rounded-2xl rounded-bl-sm px-4 py-3">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-surface-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 bg-surface-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 bg-surface-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="mt-4">
        <form onSubmit={(e) => { e.preventDefault(); sendMessage(input); }} className="flex gap-3">
          <input type="text" value={input} onChange={e => setInput(e.target.value)} placeholder="Ask about your infrastructure..."
            className="flex-1 bg-surface-800/60 border border-surface-700/50 rounded-xl px-4 py-3 text-surface-200 text-sm placeholder-surface-500 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500/30 transition-all" />
          <button type="submit" disabled={!input.trim() || isTyping}
            className="bg-brand-500 hover:bg-brand-600 text-white p-3 rounded-xl transition-all disabled:opacity-50 cursor-pointer">
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  );
}
