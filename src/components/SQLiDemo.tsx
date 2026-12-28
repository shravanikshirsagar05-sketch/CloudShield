import React, { useState } from 'react';
import { 
  Terminal, 
  ShieldAlert, 
  ShieldCheck, 
  AlertTriangle, 
  Play, 
  Copy, 
  Check, 
  RefreshCw, 
  Layers, 
  Code, 
  Database, 
  Info,
  ExternalLink,
  Zap,
  CornerDownRight,
  Sparkles,
  Server
} from 'lucide-react';
import { inspectQuery } from '../lib/detection-engine.ts';
import { PRESET_ATTACKS } from '../lib/demo-data.ts';
import { DetectionResult, PresetAttack, SecurityEvent } from '../types/index.ts';

interface SQLiDemoProps {
  onLogEvent: (event: SecurityEvent) => void;
}

export const SQLiDemo: React.FC<SQLiDemoProps> = ({ onLogEvent }) => {
  const [queryInput, setQueryInput] = useState<string>("admin' OR '1'='1");
  const [endpoint, setEndpoint] = useState<string>('/api/v1/auth/login');
  const [method, setMethod] = useState<'GET' | 'POST'>('POST');
  const [targetParam, setTargetParam] = useState<string>('username');
  const [isInspecting, setIsInspecting] = useState<boolean>(false);
  const [result, setResult] = useState<DetectionResult | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [selectedPresetId, setSelectedPresetId] = useState<string>('preset-or-bypass');
  const [apiSource, setApiSource] = useState<'cloud_run_backend' | 'client_heuristic'>('cloud_run_backend');

  const handleSelectPreset = (preset: PresetAttack) => {
    setSelectedPresetId(preset.id);
    setQueryInput(preset.query);
    setEndpoint(preset.endpoint);
    setMethod(preset.method);
    setTargetParam(preset.parameter);
    setResult(null);
  };

  const handleRunInspection = async () => {
    setIsInspecting(true);
    setResult(null);

    let detection: DetectionResult;
    let source: string = 'Cloud Run Ingress API';

    try {
      // First attempt real full-stack backend endpoint
      const response = await fetch('/api/analyze-query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: queryInput,
          endpoint,
          method,
          parameter: targetParam,
          isDemo: true
        })
      });

      if (response.ok) {
        const data = await response.json();
        detection = data.result;
        setApiSource('cloud_run_backend');
      } else {
        throw new Error('Backend status ' + response.status);
      }
    } catch (err) {
      // Graceful fallback to client-side detection engine
      detection = inspectQuery(queryInput, endpoint);
      setApiSource('client_heuristic');
      source = 'Local Heuristic Engine';
    }

    setResult(detection);
    setIsInspecting(false);

    // Create security event to persist to Firestore
    const newEvent: SecurityEvent = {
      id: `evt-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
      requestQuery: queryInput,
      status: detection.status,
      threatType: detection.threatType,
      severity: detection.severity,
      actionTaken: detection.actionTaken,
      ip: '198.51.100.' + (Math.floor(Math.random() * 200) + 10),
      endpoint: endpoint,
      method: method,
      executionTimeMs: detection.executionTimeMs,
      matchedPattern: detection.matchedPattern,
      ruleId: detection.ruleId,
      targetParameter: targetParam,
      explanation: detection.explanation,
      remediation: detection.remediation,
      simulatedOutput: detection.simulatedOutput,
      isDemo: true,
      source: source
    };

    onLogEvent(newEvent);
  };

  const handleCopyQuery = () => {
    navigator.clipboard.writeText(queryInput);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950/40 border border-slate-800 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Terminal className="w-6 h-6 text-cyan-400" />
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-wide">
                SQL Injection Detection Workbench
              </h1>
            </div>
            <p className="text-xs text-slate-400 font-sans max-w-2xl">
              Safe demonstration interface to evaluate Web Application Firewall (WAF) heuristics. Tests inputs against OR-based, UNION-based, comment truncation, tautology, and time-delay patterns.
            </p>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-950/80 border border-slate-800 text-[11px] font-mono text-slate-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>Target: Synthetic University Database Only</span>
          </div>
        </div>
      </div>

      {/* Preset Attacks Selector Toolbar */}
      <div className="p-5 rounded-xl bg-slate-900/90 border border-slate-800">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2 text-xs font-mono text-cyan-300 font-semibold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>Select Preset Demonstration Scenario:</span>
          </div>
          <span className="text-[11px] text-slate-500 font-mono hidden sm:inline">
            Click any button to auto-fill sample query
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {PRESET_ATTACKS.map((preset) => {
            const isSelected = selectedPresetId === preset.id;
            const isSafe = preset.severity === 'SAFE';

            return (
              <button
                key={preset.id}
                onClick={() => handleSelectPreset(preset)}
                className={`flex items-start gap-2.5 p-3 rounded-lg border text-left transition-all cursor-pointer ${
                  isSelected
                    ? isSafe
                      ? 'bg-emerald-950/40 border-emerald-500/60 shadow-md shadow-emerald-950'
                      : 'bg-red-950/40 border-red-500/60 shadow-md shadow-red-950'
                    : 'bg-slate-950/70 border-slate-800 hover:border-slate-700 hover:bg-slate-800/40'
                }`}
              >
                <div className="mt-0.5 shrink-0">
                  {isSafe ? (
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <ShieldAlert className="w-4 h-4 text-red-400" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="text-xs font-bold text-slate-200 truncate">
                      {preset.title}
                    </span>
                    <span className={`text-[9px] font-mono px-1.5 py-0.2 rounded uppercase ${
                      preset.severity === 'CRITICAL' ? 'bg-red-950 text-red-300 border border-red-800' :
                      preset.severity === 'HIGH' ? 'bg-amber-950 text-amber-300 border border-amber-800' :
                      preset.severity === 'MEDIUM' ? 'bg-yellow-950 text-yellow-300 border border-yellow-800' :
                      'bg-emerald-950 text-emerald-300 border border-emerald-800'
                    }`}>
                      {preset.severity}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-cyan-400/90 truncate bg-slate-900/90 px-1.5 py-0.5 rounded border border-slate-800/80">
                    {preset.query}
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1 line-clamp-1">
                    {preset.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Interactive Inspection Console */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Side: Request Formulation (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <span className="text-xs font-mono font-semibold text-slate-300 flex items-center gap-1.5">
                <Code className="w-4 h-4 text-cyan-400" />
                HTTP Ingress Request Inspector
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyQuery}
                  className="flex items-center gap-1 text-[11px] font-mono text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                  title="Copy payload to clipboard"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
                <button
                  onClick={() => { setQueryInput(''); setResult(null); }}
                  className="text-[11px] font-mono text-slate-400 hover:text-red-400 transition-colors cursor-pointer"
                >
                  Clear
                </button>
              </div>
            </div>

            {/* Target Endpoint & Method Bar */}
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">
                  HTTP Method
                </label>
                <select
                  value={method}
                  onChange={(e) => setMethod(e.target.value as any)}
                  className="w-full px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono text-cyan-400 focus:border-cyan-500 outline-none"
                >
                  <option value="POST">POST</option>
                  <option value="GET">GET</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">
                  Target Endpoint
                </label>
                <input
                  type="text"
                  value={endpoint}
                  onChange={(e) => setEndpoint(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono text-slate-200 focus:border-cyan-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">
                  Target Parameter
                </label>
                <input
                  type="text"
                  value={targetParam}
                  onChange={(e) => setTargetParam(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono text-slate-200 focus:border-cyan-500 outline-none"
                />
              </div>
            </div>

            {/* Query / Payload Editor */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-mono text-slate-300">
                  Input Parameter Value / Query Payload:
                </label>
                <span className="text-[10px] font-mono text-slate-500">
                  Length: {queryInput.length} chars
                </span>
              </div>
              <div className="relative">
                <textarea
                  rows={4}
                  value={queryInput}
                  onChange={(e) => setQueryInput(e.target.value)}
                  placeholder="Enter sample query or attack string (e.g. admin' OR '1'='1)..."
                  className="w-full p-3.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 font-mono text-xs text-cyan-300 placeholder:text-slate-600 outline-none transition-all resize-y"
                />
              </div>
            </div>

            {/* Ingress Gateway Trigger Button */}
            <button
              onClick={handleRunInspection}
              disabled={isInspecting}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 font-bold text-xs font-mono tracking-wider shadow-lg shadow-cyan-950 transition-all cursor-pointer disabled:opacity-50"
            >
              {isInspecting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                  <span>COMMUNICATING WITH CLOUD RUN WAF API...</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-slate-950" />
                  <span>INSPECT & EXECUTE VIA CLOUDSHIELD GATEWAY</span>
                </>
              )}
            </button>
          </div>

          {/* Educational Defense Tip */}
          <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-800 text-xs text-slate-400 space-y-1.5">
            <div className="flex items-center gap-1.5 font-semibold text-slate-300">
              <Server className="w-3.5 h-3.5 text-cyan-400" />
              <span>Inspection Architecture:</span>
            </div>
            <p className="leading-relaxed">
              Every request is evaluated via <code className="text-cyan-300 bg-slate-950 px-1 py-0.5 rounded">/api/analyze-query</code> on the Cloud Run backend before reaching data layers. If blocked, an immediate 403 Forbidden is emitted with a forensic event logged to Cloud Firestore.
            </p>
          </div>
        </div>

        {/* Right Side: Inspection Results & Diagnostic Breakdown (5 cols) */}
        <div className="lg:col-span-5">
          {result ? (
            <div className={`p-6 rounded-2xl border shadow-xl transition-all ${
              result.isBlocked 
                ? 'bg-slate-900/95 border-red-500/50 glow-red' 
                : 'bg-slate-900/95 border-emerald-500/50 glow-green'
            }`}>
              {/* Verdict Header */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <div className="flex items-center gap-3">
                  {result.isBlocked ? (
                    <div className="p-2.5 rounded-xl bg-red-950 border border-red-700/60 text-red-400 animate-pulse">
                      <ShieldAlert className="w-6 h-6" />
                    </div>
                  ) : (
                    <div className="p-2.5 rounded-xl bg-emerald-950 border border-emerald-700/60 text-emerald-400">
                      <ShieldCheck className="w-6 h-6" />
                    </div>
                  )}
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xl font-extrabold font-mono tracking-wider ${
                        result.isBlocked ? 'text-red-400' : 'text-emerald-400'
                      }`}>
                        {result.status}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                        {result.executionTimeMs} ms
                      </span>
                    </div>
                    <span className="text-xs text-slate-400 font-mono">
                      {result.ruleId}
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span className={`text-xs font-mono font-bold px-2.5 py-1 rounded border ${
                    result.severity === 'CRITICAL' ? 'bg-red-950 text-red-300 border-red-800' :
                    result.severity === 'HIGH' ? 'bg-amber-950 text-amber-300 border-amber-800' :
                    result.severity === 'MEDIUM' ? 'bg-yellow-950 text-yellow-300 border-yellow-800' :
                    'bg-emerald-950 text-emerald-300 border-emerald-800'
                  }`}>
                    {result.severity}
                  </span>
                </div>
              </div>

              {/* Threat Classification & Matched Substring */}
              <div className="py-4 space-y-3 border-b border-slate-800 text-xs font-mono">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase">Threat Classification</span>
                  <span className={`font-semibold ${result.isBlocked ? 'text-red-300' : 'text-emerald-300'}`}>
                    {result.threatType}
                  </span>
                </div>

                {result.isBlocked && (
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase">Intercepted Attack Pattern</span>
                    <code className="text-red-300 bg-red-950/60 border border-red-800/80 px-2 py-1 rounded block mt-1 overflow-x-auto">
                      {result.matchedPattern}
                    </code>
                  </div>
                )}

                <div>
                  <span className="text-slate-400 block text-[10px] uppercase">Gate Action</span>
                  <span className="text-slate-200">{result.actionTaken}</span>
                </div>
              </div>

              {/* Detailed Technical Explanation */}
              <div className="py-4 border-b border-slate-800 space-y-1.5">
                <span className="text-[10px] font-mono uppercase text-slate-400 font-semibold block">
                  Security Vulnerability Analysis
                </span>
                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                  {result.explanation}
                </p>
              </div>

              {/* Remediation Guide with Code Example */}
              <div className="py-4 border-b border-slate-800 space-y-2">
                <span className="text-[10px] font-mono uppercase text-cyan-400 font-semibold block">
                  Recommended Secure Coding Remediation
                </span>
                <p className="text-xs text-slate-300 font-sans leading-relaxed">
                  {result.remediation}
                </p>
                <div className="p-2.5 rounded bg-slate-950 border border-slate-800 font-mono text-[11px] text-slate-300 overflow-x-auto">
                  <div className="text-red-400">// Insecure: string concatenation</div>
                  <div className="text-slate-500">db.query(`SELECT * FROM users WHERE user='${queryInput}'`);</div>
                  <div className="text-emerald-400 mt-1">// Secure: parameterized binding ($1 or ?)</div>
                  <div className="text-cyan-300">db.query('SELECT * FROM users WHERE user = $1', [queryInput]);</div>
                </div>
              </div>

              {/* Simulated Database Response Output */}
              <div className="pt-4 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase text-slate-400 font-semibold flex items-center gap-1">
                    <Database className="w-3 h-3 text-cyan-400" />
                    Simulated Output Body
                  </span>
                  <span className="text-[9px] font-mono text-slate-500">
                    {result.isBlocked ? '403 Forbidden' : '200 OK'}
                  </span>
                </div>
                <pre className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono text-slate-300 overflow-x-auto max-h-40">
                  {JSON.stringify(result.simulatedOutput, null, 2)}
                </pre>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center p-8 rounded-2xl bg-slate-900/60 border border-dashed border-slate-800 text-center space-y-3">
              <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 text-slate-500">
                <Terminal className="w-8 h-8" />
              </div>
              <h3 className="font-display text-base font-bold text-slate-300">
                Awaiting Query Execution
              </h3>
              <p className="text-xs text-slate-500 max-w-xs font-sans">
                Choose a preset attack scenario or write a custom query on the left, then click "Inspect & Execute" to evaluate live security heuristics.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
