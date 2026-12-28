import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { LandingPage } from './components/LandingPage';
import { Dashboard } from './components/Dashboard';
import { SQLiDemo } from './components/SQLiDemo';
import { SecurityLogs } from './components/SecurityLogs';
import { Analytics } from './components/Analytics';
import { CloudArchitecture } from './components/CloudArchitecture';
import { AdminLogin } from './components/AdminLogin';
import { SecurityEvent, SystemStats, UserSession } from './types/index.ts';
import { 
  testFirestoreConnection, 
  getLocalCachedLogs, 
  saveLocalCachedLogs, 
  getLocalCachedStats, 
  persistSecurityEvent, 
  resetSecurityLogs, 
  fetchFirestoreLogs,
  auth,
  db
} from './lib/firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { collection, onSnapshot, query, orderBy, limit } from 'firebase/firestore';
import { inspectQuery } from './lib/detection-engine.ts';
import { ShieldAlert, CheckCircle2, X } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('landing');
  const [loginModalOpen, setLoginModalOpen] = useState<boolean>(false);
  const [user, setUser] = useState<UserSession | null>(null);
  const [events, setEvents] = useState<SecurityEvent[]>(() => getLocalCachedLogs());
  const [stats, setStats] = useState<SystemStats>(() => getLocalCachedStats());
  const [firestoreReady, setFirestoreReady] = useState<boolean>(false);
  const [toastAlert, setToastAlert] = useState<{
    show: boolean;
    title: string;
    message: string;
    type: 'blocked' | 'safe';
  } | null>(null);

  // Initialize and check Firestore connection, load persisted logs
  useEffect(() => {
    testFirestoreConnection().then((connected) => {
      setFirestoreReady(connected);
      if (connected) {
        // Fetch real persisted logs from Firestore
        fetchFirestoreLogs().then((remoteLogs) => {
          if (remoteLogs && remoteLogs.length > 0) {
            setEvents(remoteLogs);
          }
        });
      }
    });

    // Listen to Firebase Auth state
    const unsubscribeAuth = onAuthStateChanged(auth, (fbUser) => {
      if (fbUser) {
        setUser({
          uid: fbUser.uid,
          email: fbUser.email,
          displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'Google Cloud Admin',
          role: 'cloud_admin',
          authType: fbUser.providerData[0]?.providerId === 'google.com' ? 'firebase_google' : 'firebase_email',
          isDemo: false,
          photoURL: fbUser.photoURL
        });
      }
    });

    return () => unsubscribeAuth();
  }, []);

  // Sync with Firestore snapshots if online
  useEffect(() => {
    try {
      const q = query(collection(db, 'security_events'), orderBy('timestamp', 'desc'), limit(50));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        if (!snapshot.empty) {
          const remoteEvents: SecurityEvent[] = [];
          snapshot.forEach((doc) => {
            remoteEvents.push(doc.data() as SecurityEvent);
          });
          if (remoteEvents.length > 0) {
            setEvents(remoteEvents);
            saveLocalCachedLogs(remoteEvents);
          }
        }
      }, (error) => {
        // Fallback silently to local cache
        console.log('[CloudShield] Using local persistent store.');
      });

      return () => unsubscribe();
    } catch (e) {
      // Local fallback active
    }
  }, []);

  // Update stats whenever events change
  useEffect(() => {
    const total = events.length;
    const blocked = events.filter(e => e.status === 'BLOCKED').length;
    const safe = events.filter(e => e.status === 'SAFE').length;

    setStats({
      totalRequests: total,
      safeRequests: safe,
      threatsDetected: blocked,
      blockedRequests: blocked,
      lastUpdated: new Date().toISOString()
    });
  }, [events]);

  const handleLogEvent = async (event: SecurityEvent) => {
    // Add to state immediately
    const updated = [event, ...events.filter(e => e.id !== event.id)].slice(0, 100);
    setEvents(updated);

    // Show toast alert
    if (event.status === 'BLOCKED') {
      setToastAlert({
        show: true,
        title: `SQL Injection Intercepted!`,
        message: `${event.threatType} blocked on ${event.endpoint}`,
        type: 'blocked'
      });
    } else {
      setToastAlert({
        show: true,
        title: `Safe Query Verified`,
        message: `Processed "${event.requestQuery}" safely`,
        type: 'safe'
      });
    }

    // Auto-dismiss toast
    setTimeout(() => {
      setToastAlert(null);
    }, 4000);

    // Persist to Firestore and LocalStorage
    await persistSecurityEvent(event);
  };

  const handleClearLogs = () => {
    setEvents([]);
    saveLocalCachedLogs([]);
    setToastAlert({
      show: true,
      title: 'Logs Cleared',
      message: 'Demonstration log buffer has been cleared.',
      type: 'safe'
    });
    setTimeout(() => setToastAlert(null), 2500);
  };

  const handleResetSeed = async () => {
    const fresh = await resetSecurityLogs();
    setEvents(fresh);
    setToastAlert({
      show: true,
      title: 'Demo Data Restored',
      message: 'Synthetic demonstration records have been reset to baseline.',
      type: 'safe'
    });
    setTimeout(() => setToastAlert(null), 3000);
  };

  const handleQuickSimulate = (type: 'or' | 'union' | 'comment' | 'safe') => {
    let queryStr = "admin' OR '1'='1";
    let endpoint = '/api/v1/auth/login';
    let method: 'GET' | 'POST' = 'POST';

    if (type === 'union') {
      queryStr = "' UNION SELECT id, name, pass FROM admin--";
      endpoint = '/api/v1/students/search';
      method = 'GET';
    } else if (type === 'comment') {
      queryStr = "admin'-- -";
      endpoint = '/api/v1/auth/login';
    } else if (type === 'safe') {
      queryStr = "CS-701";
      endpoint = '/api/v1/courses/catalog';
      method = 'GET';
    }

    const detection = inspectQuery(queryStr, endpoint);
    const newEvent: SecurityEvent = {
      id: `evt-quick-${Date.now()}`,
      timestamp: new Date().toISOString(),
      requestQuery: queryStr,
      status: detection.status,
      threatType: detection.threatType,
      severity: detection.severity,
      actionTaken: detection.actionTaken,
      ip: '198.51.100.' + (Math.floor(Math.random() * 200) + 10),
      endpoint,
      method,
      executionTimeMs: detection.executionTimeMs,
      matchedPattern: detection.matchedPattern,
      ruleId: detection.ruleId,
      explanation: detection.explanation,
      remediation: detection.remediation,
      simulatedOutput: detection.simulatedOutput,
      isDemo: true,
      source: 'Quick Simulator'
    };

    handleLogEvent(newEvent);
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (e) {}
    setUser(null);
    setToastAlert({
      show: true,
      title: 'Signed Out',
      message: 'You have been logged out of CloudShield.',
      type: 'safe'
    });
    setTimeout(() => setToastAlert(null), 2500);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        user={user}
        onOpenLogin={() => setLoginModalOpen(true)}
        onLogout={handleLogout}
        blockedCount={stats.blockedRequests}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {activeTab === 'landing' && (
          <LandingPage
            onEnterDashboard={() => setActiveTab('dashboard')}
            onEnterDemo={() => setActiveTab('sqli-demo')}
            onEnterArchitecture={() => setActiveTab('architecture')}
          />
        )}

        {activeTab === 'dashboard' && (
          <Dashboard
            stats={stats}
            events={events}
            onNavigateToDemo={() => setActiveTab('sqli-demo')}
            onNavigateToLogs={() => setActiveTab('logs')}
            onNavigateToArchitecture={() => setActiveTab('architecture')}
            onQuickSimulate={handleQuickSimulate}
            onResetSeed={handleResetSeed}
          />
        )}

        {activeTab === 'sqli-demo' && (
          <SQLiDemo onLogEvent={handleLogEvent} />
        )}

        {activeTab === 'logs' && (
          <SecurityLogs
            logs={events}
            onClearLogs={handleClearLogs}
            onResetSeed={handleResetSeed}
          />
        )}

        {activeTab === 'analytics' && (
          <Analytics stats={stats} events={events} />
        )}

        {activeTab === 'architecture' && (
          <CloudArchitecture />
        )}
      </main>

      {/* Floating Threat Interception Toast Alert */}
      {toastAlert && (
        <div className="fixed bottom-6 right-6 z-50 animate-bounce duration-1000 max-w-sm">
          <div className={`p-4 rounded-xl shadow-2xl border flex items-start gap-3 backdrop-blur-md ${
            toastAlert.type === 'blocked' 
              ? 'bg-red-950/95 border-red-500/70 text-red-200 glow-red' 
              : 'bg-emerald-950/95 border-emerald-500/70 text-emerald-200 glow-green'
          }`}>
            <div className="mt-0.5 shrink-0">
              {toastAlert.type === 'blocked' ? (
                <ShieldAlert className="w-5 h-5 text-red-400" />
              ) : (
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-xs font-mono font-bold tracking-wide uppercase">
                {toastAlert.title}
              </h4>
              <p className="text-[11px] text-slate-300 mt-0.5">
                {toastAlert.message}
              </p>
            </div>
            <button
              onClick={() => setToastAlert(null)}
              className="text-slate-400 hover:text-white p-0.5 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Admin Login Modal */}
      <AdminLogin
        isOpen={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
        onLoginSuccess={(loggedInUser) => {
          setUser(loggedInUser);
        }}
      />

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/80 py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-slate-500">
          <div className="flex items-center gap-2">
            <span className="text-slate-300 font-bold">CloudShield</span>
            <span>• Cloud Security & SQLi Detection Demonstration</span>
          </div>
          <div>
            College Capstone Project Demonstration • Safe Controlled Environment
          </div>
        </div>
      </footer>
    </div>
  );
}
