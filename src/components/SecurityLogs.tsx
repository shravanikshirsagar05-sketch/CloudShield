import React, { useState } from 'react';
import { 
  FileText, 
  Search, 
  Filter, 
  Download, 
  RefreshCw, 
  Trash2, 
  CheckCircle2, 
  XCircle, 
  Eye, 
  X, 
  Code, 
  AlertTriangle,
  Clock,
  ShieldAlert,
  Database
} from 'lucide-react';
import { RequestStatus, SecurityEvent, ThreatSeverity } from '../types/index.ts';

interface SecurityLogsProps {
  logs: SecurityEvent[];
  onClearLogs: () => void;
  onResetSeed: () => void;
}

export const SecurityLogs: React.FC<SecurityLogsProps> = ({
  logs,
  onClearLogs,
  onResetSeed
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | RequestStatus>('ALL');
  const [severityFilter, setSeverityFilter] = useState<'ALL' | ThreatSeverity>('ALL');
  const [selectedEvent, setSelectedEvent] = useState<SecurityEvent | null>(null);

  // Filter logs
  const filteredLogs = logs.filter((log) => {
    // Status filter
    if (statusFilter !== 'ALL' && log.status !== statusFilter) {
      return false;
    }
    // Severity filter
    if (severityFilter !== 'ALL' && log.severity !== severityFilter) {
      return false;
    }
    // Search query
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      return (
        log.requestQuery.toLowerCase().includes(q) ||
        log.threatType.toLowerCase().includes(q) ||
        log.actionTaken.toLowerCase().includes(q) ||
        (log.ip && log.ip.includes(q)) ||
        (log.endpoint && log.endpoint.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const handleExportCSV = () => {
    if (filteredLogs.length === 0) return;

    const headers = ['ID', 'Timestamp', 'Status', 'Severity', 'Threat Type', 'Query', 'Endpoint', 'Method', 'Action Taken', 'IP'];
    const rows = filteredLogs.map((l) => [
      l.id,
      `"${l.timestamp}"`,
      l.status,
      l.severity,
      `"${l.threatType}"`,
      `"${l.requestQuery.replace(/"/g, '""')}"`,
      l.endpoint || '',
      l.method || '',
      `"${l.actionTaken.replace(/"/g, '""')}"`,
      l.ip || ''
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `cloudshield_security_logs_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950/30 border border-slate-800 shadow-md">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <FileText className="w-6 h-6 text-cyan-400" />
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-wide">
              Security Audit Event Logs
            </h1>
          </div>
          <p className="text-xs text-slate-400 font-sans max-w-2xl">
            Real-time immutable audit trail recording ingress queries, heuristic evaluations, matched SQLi patterns, and WAF responses stored in Cloud Firestore.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={onResetSeed}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset Demo</span>
          </button>

          <button
            onClick={onClearLogs}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 hover:bg-red-950/40 border border-slate-800 hover:border-red-700/50 text-slate-400 hover:text-red-300 text-xs font-mono transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search query string, threat type, IP address, endpoint..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-950 border border-slate-800 focus:border-cyan-500 text-xs font-mono text-slate-200 placeholder:text-slate-600 outline-none"
          />
        </div>

        <div className="flex items-center gap-3">
          {/* Status Filter */}
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-mono text-slate-400">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono text-cyan-400 outline-none focus:border-cyan-500"
            >
              <option value="ALL">All Status</option>
              <option value="BLOCKED">Blocked Only</option>
              <option value="SAFE">Safe Only</option>
            </select>
          </div>

          {/* Severity Filter */}
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-mono text-slate-400">Severity:</span>
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value as any)}
              className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono text-cyan-400 outline-none focus:border-cyan-500"
            >
              <option value="ALL">All Severity</option>
              <option value="CRITICAL">Critical</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
              <option value="SAFE">Safe</option>
            </select>
          </div>
        </div>
      </div>

      {/* Security Logs Table */}
      <div className="rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/70 text-slate-400 font-mono uppercase text-[10px] tracking-wider">
                <th className="py-3.5 px-4 font-semibold">Timestamp</th>
                <th className="py-3.5 px-4 font-semibold">Status</th>
                <th className="py-3.5 px-4 font-semibold">Request Query</th>
                <th className="py-3.5 px-4 font-semibold">Threat Type</th>
                <th className="py-3.5 px-4 font-semibold">Severity</th>
                <th className="py-3.5 px-4 font-semibold">Action Taken</th>
                <th className="py-3.5 px-4 font-semibold text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {filteredLogs.length > 0 ? (
                filteredLogs.map((log) => (
                  <tr 
                    key={log.id} 
                    onClick={() => setSelectedEvent(log)}
                    className="hover:bg-slate-800/40 transition-colors cursor-pointer"
                  >
                    <td className="py-3 px-4 text-slate-400 whitespace-nowrap text-[11px]">
                      {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                      <span className="block text-[10px] text-slate-500">
                        {new Date(log.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                      </span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      {log.status === 'BLOCKED' ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-red-950/80 border border-red-800/60 text-red-300 font-bold text-[10px]">
                          <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
                          BLOCKED
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-950/80 border border-emerald-800/60 text-emerald-300 font-bold text-[10px]">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                          SAFE
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 max-w-[240px] truncate" title={log.requestQuery}>
                      <code className="text-slate-200 bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800">
                        {log.requestQuery}
                      </code>
                    </td>
                    <td className="py-3 px-4 text-slate-300 whitespace-nowrap">
                      {log.threatType}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        log.severity === 'CRITICAL' ? 'bg-red-950 text-red-300 border border-red-800' :
                        log.severity === 'HIGH' ? 'bg-amber-950 text-amber-300 border border-amber-800' :
                        log.severity === 'MEDIUM' ? 'bg-yellow-950 text-yellow-300 border border-yellow-800' :
                        'bg-emerald-950 text-emerald-300 border border-emerald-800'
                      }`}>
                        {log.severity}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-400 text-[11px] max-w-[200px] truncate">
                      {log.actionTaken}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={(e) => { e.stopPropagation(); setSelectedEvent(log); }}
                        className="p-1 rounded text-cyan-400 hover:text-cyan-300 hover:bg-slate-800"
                        title="Inspect event details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500 font-sans">
                    <p className="text-sm">No security logs match the current filter criteria.</p>
                    <button
                      onClick={() => { setSearchTerm(''); setStatusFilter('ALL'); setSeverityFilter('ALL'); }}
                      className="mt-2 text-xs font-mono text-cyan-400 hover:underline"
                    >
                      Clear search filters
                    </button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer info */}
        <div className="p-3 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between text-[11px] font-mono text-slate-400">
          <span>Showing {filteredLogs.length} of {logs.length} logged incidents</span>
          <span>Storage Engine: Cloud Firestore (/security_events)</span>
        </div>
      </div>

      {/* Event Details Inspector Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 rounded-2xl bg-slate-900 border border-cyan-500/40 shadow-2xl space-y-4">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span className={`px-2 py-0.5 rounded text-xs font-bold font-mono ${
                  selectedEvent.status === 'BLOCKED' ? 'bg-red-950 text-red-300 border border-red-800' : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                }`}>
                  {selectedEvent.status}
                </span>
                <span className="font-display text-lg font-bold text-white">
                  Event Forensic Dossier: {selectedEvent.id}
                </span>
              </div>
              <button
                onClick={() => setSelectedEvent(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Details Grid */}
            <div className="grid grid-cols-2 gap-3 text-xs font-mono">
              <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-slate-500 block text-[10px] uppercase">Threat Type</span>
                <span className="text-cyan-300 font-semibold">{selectedEvent.threatType}</span>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-slate-500 block text-[10px] uppercase">Severity Rating</span>
                <span className={`font-semibold ${
                  selectedEvent.severity === 'CRITICAL' ? 'text-red-400' :
                  selectedEvent.severity === 'HIGH' ? 'text-amber-400' :
                  selectedEvent.severity === 'MEDIUM' ? 'text-yellow-400' :
                  'text-emerald-400'
                }`}>
                  {selectedEvent.severity}
                </span>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-slate-500 block text-[10px] uppercase">Client Ingress IP</span>
                <span className="text-slate-300">{selectedEvent.ip || '198.51.100.42'}</span>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-slate-500 block text-[10px] uppercase">Timestamp (ISO)</span>
                <span className="text-slate-300">{selectedEvent.timestamp}</span>
              </div>
            </div>

            {/* Request Payload */}
            <div>
              <span className="text-[11px] font-mono text-slate-400 uppercase font-semibold block mb-1">
                Raw Input Query Payload:
              </span>
              <pre className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono text-cyan-300 overflow-x-auto whitespace-pre-wrap">
                {selectedEvent.requestQuery}
              </pre>
            </div>

            {/* Analysis & Action */}
            <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800 space-y-1 text-xs">
              <span className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">
                Action Taken & Rule ID
              </span>
              <p className="text-slate-200 font-mono">{selectedEvent.actionTaken}</p>
              {selectedEvent.explanation && (
                <p className="text-slate-400 font-sans text-[11px] pt-1 leading-relaxed">
                  {selectedEvent.explanation}
                </p>
              )}
            </div>

            {/* Remediation */}
            {selectedEvent.remediation && (
              <div className="p-3 rounded-lg bg-cyan-950/30 border border-cyan-500/30 text-xs space-y-1">
                <span className="text-[10px] font-mono uppercase text-cyan-400 font-semibold block">
                  Remediation Recommendation
                </span>
                <p className="text-slate-300 font-sans text-[11px] leading-relaxed">
                  {selectedEvent.remediation}
                </p>
              </div>
            )}

            <div className="pt-2 text-right">
              <button
                onClick={() => setSelectedEvent(null)}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-mono text-slate-200"
              >
                Close Dossier
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
