import React from 'react';
import { 
  ShieldCheck, 
  Terminal, 
  Activity, 
  Database, 
  Cloud, 
  Lock, 
  Cpu, 
  Layers, 
  CheckCircle2, 
  AlertTriangle, 
  ArrowRight,
  Sparkles,
  BookOpen,
  Server
} from 'lucide-react';

interface LandingPageProps {
  onEnterDashboard: () => void;
  onEnterDemo: () => void;
  onEnterArchitecture: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onEnterDashboard,
  onEnterDemo,
  onEnterArchitecture
}) => {
  return (
    <div className="relative overflow-hidden">
      {/* Background Cyber Glow & Grid */}
      <div className="absolute inset-0 cyber-grid opacity-60 pointer-events-none" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-cyan-500/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute top-1/2 right-10 w-[400px] h-[300px] bg-indigo-500/10 blur-[100px] rounded-full pointer-events-none" />

      {/* Hero Section */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20">
        {/* Academic Project Badge */}
        <div className="flex justify-center mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/90 border border-cyan-500/30 text-cyan-300 text-xs font-mono backdrop-blur-sm shadow-sm">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <span className="font-semibold">Cloud Computing Capstone Project</span>
            <span className="text-slate-600">/</span>
            <span className="text-slate-400">Cybersecurity Architecture Demo</span>
          </div>
        </div>

        {/* Hero Title */}
        <div className="text-center max-w-4xl mx-auto space-y-6">
          <div className="flex items-center justify-center gap-3">
            <div className="p-3 rounded-2xl bg-cyan-950/60 border border-cyan-500/50 glow-cyan">
              <ShieldCheck className="w-10 h-10 text-cyan-400" />
            </div>
            <h1 className="font-display text-4xl sm:text-6xl font-extrabold tracking-tight text-white">
              CLOUD<span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-400">SHIELD</span>
            </h1>
          </div>

          <p className="text-lg sm:text-xl text-slate-300 font-light max-w-3xl mx-auto leading-relaxed">
            A next-generation <span className="text-cyan-400 font-medium">Cloud Security Monitoring</span> & <span className="text-indigo-400 font-medium">SQL Injection Detection</span> demonstration platform engineered for modern serverless architectures.
          </p>

          {/* Controlled Environment Academic Disclaimer */}
          <div className="max-w-2xl mx-auto p-3.5 rounded-xl bg-slate-900/80 border border-amber-500/30 text-amber-200/90 text-xs font-mono flex items-start gap-3 text-left">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-amber-300">Controlled Demonstration Environment:</span>{' '}
              This application showcases real-time Web Application Firewall (WAF) heuristics, multi-vector SQLi pattern recognition, and live security telemetry using <span className="underline underline-offset-2">100% synthetic, controlled test data</span>. It does not attack or expose any live external production databases.
            </div>
          </div>

          {/* Primary Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <button
              onClick={onEnterDashboard}
              className="flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 font-bold text-sm tracking-wide shadow-lg shadow-cyan-900/40 hover:shadow-cyan-500/25 transition-all cursor-pointer group"
            >
              <span>ENTER SECURITY DASHBOARD</span>
              <ArrowRight className="w-4 h-4 text-slate-950 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              onClick={onEnterDemo}
              className="flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800/80 border border-cyan-500/40 hover:border-cyan-400 text-cyan-300 font-medium text-sm transition-all cursor-pointer glow-cyan"
            >
              <Terminal className="w-4 h-4 text-cyan-400" />
              <span>Launch SQLi Sandbox Demo</span>
            </button>

            <button
              onClick={onEnterArchitecture}
              className="flex items-center gap-2 px-5 py-3.5 rounded-xl bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-300 hover:text-slate-100 text-sm font-medium transition-all"
            >
              <Cloud className="w-4 h-4 text-indigo-400" />
              <span>Cloud Architecture</span>
            </button>
          </div>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-20">
          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-cyan-500/40 transition-all backdrop-blur-sm group">
            <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
              <Terminal className="w-6 h-6" />
            </div>
            <h3 className="font-display text-lg font-bold text-white mb-2">
              SQLi Attack Inspection
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              Real-time heuristic evaluation detecting OR-based, UNION-based, comment truncation, and tautology bypass patterns before queries reach data layers.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-indigo-500/40 transition-all backdrop-blur-sm group">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
              <Activity className="w-6 h-6" />
            </div>
            <h3 className="font-display text-lg font-bold text-white mb-2">
              Security Telemetry
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              Instant classification into Critical, High, and Medium severity tiers with live blocked vs. safe traffic metrics and threat velocity tracking.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-emerald-500/40 transition-all backdrop-blur-sm group">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
              <Database className="w-6 h-6" />
            </div>
            <h3 className="font-display text-lg font-bold text-white mb-2">
              Firestore Audit Trail
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              Persistent event logging on Google Cloud Firestore, recording client IPs, request timestamps, intercepted substrings, and rule triggers.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-cyan-500/40 transition-all backdrop-blur-sm group">
            <div className="w-12 h-12 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-400 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
              <Cloud className="w-6 h-6" />
            </div>
            <h3 className="font-display text-lg font-bold text-white mb-2">
              Serverless Cloud Run
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              Engineered for containerized deployment on GCP Cloud Run, pairing Firebase Authentication with stateless high-concurrency microservices.
            </p>
          </div>
        </div>

        {/* College Project Viva / Academic Highlights */}
        <div className="mt-16 p-8 rounded-2xl bg-gradient-to-br from-slate-900/90 via-slate-950 to-slate-900/90 border border-cyan-900/40 shadow-xl">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-mono text-cyan-400 bg-cyan-950/60 px-3 py-1 rounded-md border border-cyan-800/40">
                <BookOpen className="w-3.5 h-3.5" />
                <span>Academic Viva & Presentation Ready</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                Demonstrating Defense-in-Depth for Cloud Web Applications
              </h2>
              <p className="text-sm text-slate-400 max-w-2xl leading-relaxed">
                SQL Injection remains number 3 in the OWASP Top 10 vulnerabilities. CloudShield demonstrates how modern cloud-native architectures implement multi-layered defense: client-side sanitization, edge WAF inspection on Cloud Run, and secure NoSQL document storage on Firestore.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
              <button
                onClick={onEnterDemo}
                className="px-5 py-3 rounded-xl bg-cyan-500 text-slate-950 font-bold text-xs font-mono tracking-wider hover:bg-cyan-400 transition-all text-center"
              >
                TRY LIVE ATTACK SAMPLES
              </button>
              <button
                onClick={onEnterArchitecture}
                className="px-5 py-3 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 hover:text-white font-medium text-xs font-mono tracking-wider transition-all text-center"
              >
                VIEW CLOUD ARCHITECTURE
              </button>
            </div>
          </div>

          {/* Quick Stats Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-8 border-t border-slate-800/80">
            <div>
              <div className="text-2xl font-bold font-mono text-cyan-400">8+</div>
              <div className="text-xs text-slate-400">Detection Heuristics</div>
            </div>
            <div>
              <div className="text-2xl font-bold font-mono text-emerald-400">&lt; 2ms</div>
              <div className="text-xs text-slate-400">Inspection Latency</div>
            </div>
            <div>
              <div className="text-2xl font-bold font-mono text-indigo-400">100%</div>
              <div className="text-xs text-slate-400">Serverless on Cloud Run</div>
            </div>
            <div>
              <div className="text-2xl font-bold font-mono text-amber-400">0 SQL Risk</div>
              <div className="text-xs text-slate-400">Synthetic Sandbox Data</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
