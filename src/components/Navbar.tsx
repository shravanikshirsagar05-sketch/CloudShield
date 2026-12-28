import React from 'react';
import { 
  ShieldAlert, 
  Terminal, 
  Activity, 
  FileText, 
  BarChart3, 
  Cloud, 
  LogIn, 
  LogOut, 
  UserCheck,
  ShieldCheck,
  Zap,
  KeyRound,
  FlaskConical
} from 'lucide-react';
import { UserSession } from '../types/index.ts';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  user: UserSession | null;
  onOpenLogin: () => void;
  onLogout: () => void;
  blockedCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  user,
  onOpenLogin,
  onLogout,
  blockedCount
}) => {
  const navItems = [
    { id: 'landing', label: 'Overview', icon: Zap },
    { id: 'dashboard', label: 'Security Dashboard', icon: Activity },
    { id: 'sqli-demo', label: 'SQLi Detection Demo', icon: Terminal },
    { id: 'logs', label: 'Security Logs', icon: FileText },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'architecture', label: 'Cloud Architecture', icon: Cloud },
  ];

  return (
    <header className="sticky top-0 z-50 bg-slate-950/90 backdrop-blur-md border-b border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div 
            onClick={() => setActiveTab('landing')}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500/20 to-indigo-600/30 border border-cyan-500/40 text-cyan-400 group-hover:border-cyan-400 transition-all glow-cyan">
              <ShieldCheck className="w-5 h-5 text-cyan-400" />
              <div className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display text-xl font-bold tracking-wider text-slate-100 group-hover:text-cyan-400 transition-colors">
                  CLOUD<span className="text-cyan-400">SHIELD</span>
                </span>
                <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-cyan-950/80 border border-cyan-700/50 text-cyan-300">
                  WAF v2.4
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-mono tracking-tight hidden sm:block">
                Cloud Security & SQLi Detection System
              </p>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                    isActive
                      ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                  {item.id === 'logs' && blockedCount > 0 && (
                    <span className="ml-1 px-1.5 py-0.2 text-[10px] rounded-full bg-red-950 border border-red-700/60 text-red-300 font-mono">
                      {blockedCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Action: Status & Auth */}
          <div className="flex items-center gap-3">
            {/* Live Infrastructure Indicator */}
            <div className="hidden xl:flex items-center gap-2 px-2.5 py-1 rounded-full bg-slate-900/90 border border-slate-800 text-[11px] text-slate-300 font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span className="text-emerald-400 font-semibold">CLOUD RUN</span>
              <span className="text-slate-600">|</span>
              <span className="text-slate-300">FIRESTORE NoSQL</span>
            </div>

            {/* Auth State Button & Badges */}
            {user ? (
              <div className="flex items-center gap-2">
                <div className="hidden sm:flex flex-col text-right">
                  <div className="flex items-center gap-1.5 justify-end">
                    {user.isDemo ? (
                      <span className="px-1.5 py-0.2 rounded bg-amber-950/80 border border-amber-700/60 text-amber-300 text-[9px] font-mono font-bold flex items-center gap-1">
                        <FlaskConical className="w-2.5 h-2.5" />
                        SYNTHETIC DEMO
                      </span>
                    ) : (
                      <span className="px-1.5 py-0.2 rounded bg-emerald-950/80 border border-emerald-700/60 text-emerald-300 text-[9px] font-mono font-bold flex items-center gap-1">
                        <KeyRound className="w-2.5 h-2.5" />
                        FIREBASE AUTH
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-mono text-slate-200 truncate max-w-[150px]">
                    {user.displayName || user.email?.split('@')[0] || 'Cloud Admin'}
                  </span>
                </div>
                <button
                  onClick={onLogout}
                  title="Sign Out"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-red-500/50 hover:bg-red-950/20 text-slate-300 hover:text-red-400 text-xs font-mono transition-all cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenLogin}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white text-xs font-medium shadow-md shadow-cyan-900/20 transition-all border border-cyan-400/30 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Admin Login</span>
              </button>
            )}
          </div>
        </div>

        {/* Mobile Navigation Scrollbar */}
        <div className="lg:hidden flex items-center gap-1 overflow-x-auto py-2 border-t border-slate-900 no-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-3 h-3" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
