import React, { useState } from 'react';
import { 
  Lock, 
  Mail, 
  Key, 
  ShieldCheck, 
  Sparkles, 
  AlertCircle, 
  CheckCircle2, 
  X,
  ArrowRight,
  ShieldAlert,
  Fingerprint,
  UserPlus,
  LogIn
} from 'lucide-react';
import { auth, googleProvider } from '../lib/firebase';
import { 
  signInWithPopup, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword 
} from 'firebase/auth';
import { UserSession } from '../types/index.ts';

interface AdminLoginProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: UserSession) => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({
  isOpen,
  onClose,
  onLoginSuccess
}) => {
  const [authMode, setAuthMode] = useState<'signin' | 'register'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  if (!isOpen) return null;

  // 1. Synthetic Demo Mode (Explicitly NOT Firebase Auth)
  const handleDemoLogin = () => {
    setLoading(true);
    setError(null);
    setTimeout(() => {
      const demoUser: UserSession = {
        uid: 'demo-evaluator-synthetic',
        email: 'evaluator.demo@cloudshield.internal',
        displayName: 'Demo Evaluator',
        role: 'demo_user',
        authType: 'synthetic_demo',
        isDemo: true
      };
      onLoginSuccess(demoUser);
      setLoading(false);
      onClose();
    }, 350);
  };

  // 2. Real Firebase Email/Password Authentication
  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please provide both an email address and passkey.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setLoading(true);
    setError(null);
    setNotice(null);

    try {
      if (authMode === 'register') {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        const user = cred.user;
        const sessionUser: UserSession = {
          uid: user.uid,
          email: user.email,
          displayName: user.email?.split('@')[0] || 'Cloud Admin',
          role: 'cloud_admin',
          authType: 'firebase_email',
          isDemo: false
        };
        onLoginSuccess(sessionUser);
        onClose();
      } else {
        const cred = await signInWithEmailAndPassword(auth, email, password);
        const user = cred.user;
        const sessionUser: UserSession = {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName || user.email?.split('@')[0] || 'Cloud Admin',
          role: 'cloud_admin',
          authType: 'firebase_email',
          isDemo: false
        };
        onLoginSuccess(sessionUser);
        onClose();
      }
    } catch (err: any) {
      console.warn('Firebase Auth error:', err);
      const code = err?.code || '';
      
      if (code === 'auth/operation-not-allowed') {
        setError('Firebase Email/Password provider is not enabled in your Firebase console. Use Google Sign-In or enable Email/Password under Authentication > Sign-in method in Firebase Console.');
      } else if (code === 'auth/invalid-credential' || code === 'auth/user-not-found' || code === 'auth/wrong-password') {
        setError('Invalid credentials. If this is your first time, switch to "Create New Account" or use Google Sign-In.');
      } else if (code === 'auth/email-already-in-use') {
        setError('This email is already registered. Please sign in instead.');
      } else {
        setError(err?.message || 'Authentication failed. Please verify credentials or use Demo Mode.');
      }
    } finally {
      setLoading(false);
    }
  };

  // 3. Real Firebase Google Sign-In
  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError(null);
    setNotice(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      const sessionUser: UserSession = {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName || user.email?.split('@')[0] || 'Google Cloud Admin',
        role: 'cloud_admin',
        authType: 'firebase_google',
        isDemo: false,
        photoURL: user.photoURL
      };
      onLoginSuccess(sessionUser);
      onClose();
    } catch (err: any) {
      console.warn('Google sign-in error:', err);
      if (err?.code === 'auth/popup-closed-by-user') {
        setError('Google sign-in popup was closed before completing authentication.');
      } else {
        setError(err?.message || 'Google sign-in failed. You can evaluate with Demo Mode.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
      <div className="relative w-full max-w-md p-6 sm:p-8 rounded-2xl bg-slate-900 border border-cyan-500/40 shadow-2xl shadow-cyan-950/60 glow-cyan">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="text-center space-y-2 mb-6">
          <div className="inline-flex p-3 rounded-2xl bg-cyan-950/80 border border-cyan-500/40 text-cyan-400 mb-2">
            <Lock className="w-7 h-7" />
          </div>
          <h2 className="font-display text-2xl font-bold text-white tracking-wide">
            CloudShield Security Gateway
          </h2>
          <p className="text-xs text-slate-400 font-sans">
            Authentication Layer & Zero Trust Identity Gate
          </p>
        </div>

        {/* Option A: Real Firebase Google Sign-In */}
        <div className="space-y-3">
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 py-2.5 px-4 rounded-xl bg-slate-950 hover:bg-slate-850 border border-slate-700 hover:border-cyan-400 text-xs font-medium text-slate-200 shadow-sm transition-all cursor-pointer disabled:opacity-50"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span className="font-semibold text-slate-100">Sign In with Google (Firebase Auth)</span>
          </button>
        </div>

        {/* Divider */}
        <div className="relative flex items-center justify-center my-4">
          <div className="border-t border-slate-800 w-full" />
          <span className="bg-slate-900 px-3 text-[10px] font-mono text-slate-500 uppercase tracking-widest">
            Or Firebase Email / Password
          </span>
        </div>

        {/* Error message */}
        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-950/70 border border-red-700/60 text-red-300 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-400 mt-0.5" />
            <span className="leading-relaxed">{error}</span>
          </div>
        )}

        {/* Email & Password Form */}
        <form onSubmit={handleEmailAuth} className="space-y-3">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11px] font-mono text-slate-300">
                Administrator Email
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => { setAuthMode('signin'); setError(null); }}
                  className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${authMode === 'signin' ? 'bg-cyan-950 text-cyan-300 border border-cyan-800' : 'text-slate-400'}`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => { setAuthMode('register'); setError(null); }}
                  className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${authMode === 'register' ? 'bg-cyan-950 text-cyan-300 border border-cyan-800' : 'text-slate-400'}`}
                >
                  Create
                </button>
              </div>
            </div>
            <div className="relative">
              <Mail className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@cloudshield.edu"
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-950 border border-slate-800 focus:border-cyan-500 text-xs font-mono text-slate-100 placeholder:text-slate-600 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono text-slate-300 mb-1">
              Secret Passkey (Min 6 chars)
            </label>
            <div className="relative">
              <Key className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-950 border border-slate-800 focus:border-cyan-500 text-xs font-mono text-slate-100 placeholder:text-slate-600 outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 px-4 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-cyan-500 text-slate-100 font-mono text-xs font-semibold transition-all disabled:opacity-50 cursor-pointer"
          >
            {loading ? 'Authenticating with Firebase...' : authMode === 'register' ? 'Register Admin in Firebase' : 'Sign In with Firebase'}
          </button>
        </form>

        {/* Divider for Synthetic Demo Mode */}
        <div className="relative flex items-center justify-center my-4">
          <div className="border-t border-slate-800 w-full" />
          <span className="bg-slate-900 px-3 text-[10px] font-mono text-amber-400 uppercase tracking-widest">
            Synthetic Evaluation
          </span>
        </div>

        {/* Option C: Explicitly Synthetic Demo Mode */}
        <div className="p-3.5 rounded-xl bg-amber-950/20 border border-amber-500/30 text-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-mono font-semibold text-amber-300 flex items-center gap-1.5">
              <Fingerprint className="w-3.5 h-3.5 text-amber-400" />
              Demo Mode (Synthetic Sandbox)
            </span>
            <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-900/40 text-amber-300 border border-amber-700/50 font-mono">
              UNAUTHENTICATED
            </span>
          </div>
          <p className="text-slate-300 text-[11px] leading-relaxed">
            Quickly evaluates the dashboard, WAF heuristics, and attack simulations without signing in with personal cloud accounts.
          </p>
          <button
            onClick={handleDemoLogin}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/50 text-amber-200 font-mono text-xs font-semibold transition-all cursor-pointer"
          >
            <span>LAUNCH SYNTHETIC DEMO MODE</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <p className="mt-4 text-[10px] text-center text-slate-500 font-mono">
          Security: Firebase Auth Tokens • No plaintext credentials logged
        </p>
      </div>
    </div>
  );
};
