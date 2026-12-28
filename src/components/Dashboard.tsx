import React from 'react';
import { 
  ShieldCheck, 
  ShieldAlert, 
  CheckCircle2, 
  XCircle, 
  Activity, 
  AlertTriangle, 
  Terminal, 
  ArrowUpRight, 
  Clock, 
  Zap, 
  Layers, 
  Database, 
  RefreshCw,
  Server
} from 'lucide-react';
import { SecurityEvent, SystemStats } from '../types/index.ts';

interface DashboardProps {
  stats: SystemStats;
  events: SecurityEvent[];
  onNavigateToDemo: () => void;
  onNavigateToLogs: () => void;
  onNavigateToArchitecture: () => void;
  onQuickSimulate: (type: 'or' | 'union' | 'comment' | 'safe') => void;
  onResetSeed: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  stats,
  events,
  onNavigateToDemo,
  onNavigateToLogs,
  onNavigateToArchitecture,
  onQuickSimulate,
  onResetSeed
}) => {
  const recentEvents = events.slice(0, 6);
  
  // Calculate severity counts
  const criticalCount = events.filter(e => e.severity === 'CRITICAL').length;
  const highCount = events.filter(e => e.severity === 'HIGH').length;
  const mediumCount = events.filter(e => e.severity === 'MEDIUM').length;
  const safeCount = events.filter(e => e.severity === 'SAFE').length;

  const total = stats.totalRequests || 1;
  const safePercentage = Math.round((stats.safeRequests / total) * 100);
  const blockedPercentage = Math.round((stats.blockedRequests / total) * 100);

  return (
    <div className="space-y-8 pb-12">
      {/* Top Banner / Welcome */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950/40 border border-slate-800 shadow-lg">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-wide">
              Security Operations Center (SOC)
            </h1>
          </div>
          <p className="text-xs text-slate-400 font-sans max-w-2xl">
            Live telemetry monitoring cloud ingress traffic, Web Application Firewall (WAF) rule triggers, and automated SQL injection mitigation.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={onResetSeed}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono transition-colors"
            title="Reset telemetry counters and seed synthetic events"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset Demo State</span>
          </button>

          <button
            onClick={onNavigateToDemo}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs font-mono tracking-wider transition-all shadow-md shadow-cyan-950 cursor-pointer"
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>RUN ATTACK DEMO</span>
          </button>
        </div>
      </div>

      {/* Metric Cards - 4 Key Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Requests */}
        <div className="p-5 rounded-xl bg-slate-900/90 border border-slate-800/80 hover:border-cyan-500/30 transition-all shadow-sm">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-mono uppercase tracking-wider">Total Requests</span>
            <Activity className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold font-mono text-white">
              {stats.totalRequests.toLocaleString()}
            </span>
            <span className="text-[11px] text-cyan-400 font-mono">100% Monitored</span>
          </div>
          <div className="mt-3 w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
            <div className="bg-cyan-500 h-full rounded-full" style={{ width: '100%' }} />
          </div>
        </div>

        {/* Safe Requests */}
        <div className="p-5 rounded-xl bg-slate-900/90 border border-slate-800/80 hover:border-emerald-500/30 transition-all shadow-sm">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-mono uppercase tracking-wider">Safe Requests</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold font-mono text-emerald-400">
              {stats.safeRequests.toLocaleString()}
            </span>
            <span className="text-[11px] text-emerald-400/90 font-mono">
              {safePercentage}% Allowed
            </span>
          </div>
          <div className="mt-3 w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
            <div 
              className="bg-emerald-500 h-full rounded-full transition-all duration-500" 
              style={{ width: `${safePercentage}%` }} 
            />
          </div>
        </div>

        {/* Threats Detected */}
        <div className="p-5 rounded-xl bg-slate-900/90 border border-slate-800/80 hover:border-amber-500/30 transition-all shadow-sm">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-mono uppercase tracking-wider">Threats Detected</span>
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold font-mono text-amber-400">
              {stats.threatsDetected.toLocaleString()}
            </span>
            <span className="text-[11px] text-amber-400/90 font-mono">Signatures Matched</span>
          </div>
          <div className="mt-3 w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
            <div 
              className="bg-amber-500 h-full rounded-full transition-all duration-500" 
              style={{ width: `${blockedPercentage}%` }} 
            />
          </div>
        </div>

        {/* Blocked Requests */}
        <div className="p-5 rounded-xl bg-slate-900/90 border border-slate-800/80 hover:border-red-500/30 transition-all shadow-sm glow-red">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-mono uppercase tracking-wider">Blocked Requests</span>
            <XCircle className="w-4 h-4 text-red-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold font-mono text-red-400">
              {stats.blockedRequests.toLocaleString()}
            </span>
            <span className="text-[11px] text-red-400/90 font-mono">100% Intercepted</span>
          </div>
          <div className="mt-3 w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
            <div 
              className="bg-red-500 h-full rounded-full transition-all duration-500" 
              style={{ width: `${blockedPercentage}%` }} 
            />
          </div>
        </div>
      </div>

      {/* Quick Interactive Simulator Bar */}
      <div className="p-4 rounded-xl bg-slate-900/70 border border-cyan-500/20">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-mono font-semibold text-slate-200">
              Interactive Test Injection Trigger:
            </span>
            <span className="text-[11px] text-slate-400 font-sans hidden sm:inline">
              Click to fire a test payload directly through the WAF engine
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => onQuickSimulate('or')}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-red-500/40 text-red-300 text-[11px] font-mono transition-colors"
            >
              + Fire OR Bypass ("' OR 1=1")
            </button>
            <button
              onClick={() => onQuickSimulate('union')}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-purple-500/40 text-purple-300 text-[11px] font-mono transition-colors"
            >
              + Fire UNION Select
            </button>
            <button
              onClick={() => onQuickSimulate('comment')}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-amber-500/40 text-amber-300 text-[11px] font-mono transition-colors"
            >
              + Fire Comment ("--")
            </button>
            <button
              onClick={() => onQuickSimulate('safe')}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-emerald-500/40 text-emerald-300 text-[11px] font-mono transition-colors"
            >
              + Safe Request ("CS-701")
            </button>
          </div>
        </div>
      </div>

      {/* Two Column Layout: Recent Events & Threat Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 cols): Recent Security Events Table */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-cyan-400" />
              <h2 className="font-display text-lg font-bold text-white tracking-wide">
                Recent Security Incidents
              </h2>
            </div>
            <button
              onClick={onNavigateToLogs}
              className="flex items-center gap-1 text-xs font-mono text-cyan-400 hover:text-cyan-300 transition-colors"
            >
              <span>View All Logs</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 font-mono uppercase text-[10px]">
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium">Query / Payload</th>
                  <th className="pb-3 font-medium">Threat Type</th>
                  <th className="pb-3 font-medium">Severity</th>
                  <th className="pb-3 font-medium text-right">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {recentEvents.map((event) => (
                  <tr key={event.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3">
                      {event.status === 'BLOCKED' ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-red-950/80 border border-red-800/60 text-red-300 font-semibold text-[10px]">
                          <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
                          BLOCKED
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-950/80 border border-emerald-800/60 text-emerald-300 font-semibold text-[10px]">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                          SAFE
                        </span>
                      )}
                    </td>
                    <td className="py-3 text-slate-200 max-w-[200px] truncate" title={event.requestQuery}>
                      <code className="text-slate-300 bg-slate-950/60 px-1.5 py-0.5 rounded border border-slate-800">
                        {event.requestQuery}
                      </code>
                    </td>
                    <td className="py-3 text-slate-300">
                      {event.threatType}
                    </td>
                    <td className="py-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        event.severity === 'CRITICAL' ? 'bg-red-950 text-red-300 border border-red-800' :
                        event.severity === 'HIGH' ? 'bg-amber-950 text-amber-300 border border-amber-800' :
                        event.severity === 'MEDIUM' ? 'bg-yellow-950 text-yellow-300 border border-yellow-800' :
                        'bg-slate-800 text-slate-300'
                      }`}>
                        {event.severity}
                      </span>
                    </td>
                    <td className="py-3 text-right text-slate-400 text-[11px]">
                      {new Date(event.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column (1 col): Threat Severity & Cloud Posture */}
        <div className="space-y-6">
          {/* Threat Severity Breakdown Card */}
          <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md space-y-4">
            <h3 className="font-display text-lg font-bold text-white tracking-wide">
              Threat Severity Distribution
            </h3>

            <div className="space-y-3 font-mono text-xs">
              <div>
                <div className="flex justify-between text-slate-300 mb-1">
                  <span className="text-red-400 font-semibold">Critical (UNION / Stacked)</span>
                  <span>{criticalCount}</span>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-red-500 h-full rounded-full transition-all" 
                    style={{ width: `${events.length ? (criticalCount / events.length) * 100 : 0}%` }} 
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-slate-300 mb-1">
                  <span className="text-amber-400 font-semibold">High (OR / Tautology / Blind)</span>
                  <span>{highCount}</span>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-amber-500 h-full rounded-full transition-all" 
                    style={{ width: `${events.length ? (highCount / events.length) * 100 : 0}%` }} 
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-slate-300 mb-1">
                  <span className="text-yellow-400 font-semibold">Medium (Comments / Meta)</span>
                  <span>{mediumCount}</span>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-yellow-500 h-full rounded-full transition-all" 
                    style={{ width: `${events.length ? (mediumCount / events.length) * 100 : 0}%` }} 
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-slate-300 mb-1">
                  <span className="text-emerald-400 font-semibold">Safe (Verified Clean)</span>
                  <span>{safeCount}</span>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-emerald-500 h-full rounded-full transition-all" 
                    style={{ width: `${events.length ? (safeCount / events.length) * 100 : 0}%` }} 
                  />
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-400">
              Total Recorded Events in Buffer: <span className="font-mono text-cyan-400 font-bold">{events.length}</span>
            </div>
          </div>

          {/* Cloud System Health Card */}
          <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-950 border border-cyan-900/50 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-white tracking-wide">
                Cloud Architecture Health
              </h3>
              <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-950 text-emerald-400 border border-emerald-800 font-mono">
                ALL SYSTEMS OPERATIONAL
              </span>
            </div>

            <div className="space-y-2.5 text-xs font-mono">
              <div className="flex items-center justify-between p-2 rounded-lg bg-slate-950/60 border border-slate-800/80">
                <span className="text-slate-300 flex items-center gap-1.5">
                  <Server className="w-3.5 h-3.5 text-cyan-400" />
                  Cloud Run Backend
                </span>
                <span className="text-emerald-400 font-semibold">Online (Active)</span>
              </div>

              <div className="flex items-center justify-between p-2 rounded-lg bg-slate-950/60 border border-slate-800/80">
                <span className="text-slate-300 flex items-center gap-1.5">
                  <Database className="w-3.5 h-3.5 text-indigo-400" />
                  Firestore (NoSQL DB)
                </span>
                <span className="text-emerald-400 font-semibold">Synced</span>
              </div>

              <div className="flex items-center justify-between p-2 rounded-lg bg-slate-950/60 border border-slate-800/80">
                <span className="text-slate-300 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                  WAF Inspection Engine
                </span>
                <span className="text-cyan-400 font-semibold">Heuristic v2.4</span>
              </div>
            </div>

            <button
              onClick={onNavigateToArchitecture}
              className="w-full py-2 px-3 rounded-lg bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-slate-200 text-xs font-mono text-center block transition-colors"
            >
              Explore Cloud Architecture Diagram →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
