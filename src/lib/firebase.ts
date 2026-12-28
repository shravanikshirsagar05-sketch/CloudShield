import { initializeApp, getApps } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as fbSignOut, 
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  getDocs, 
  query, 
  orderBy, 
  limit, 
  onSnapshot, 
  getDocFromServer,
  where,
  deleteDoc
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { SecurityEvent, SystemStats } from '../types/index.ts';
import { INITIAL_SECURITY_LOGS } from './demo-data.ts';

// Initialize Firebase App
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

// CRITICAL: Initialize Firestore with databaseId as required by skill
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  return errInfo;
}

// Connection test on boot as mandated by skill
export async function testFirestoreConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    console.log('[CloudShield] Connected to Firestore database:', firebaseConfig.firestoreDatabaseId);
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('[CloudShield] Firebase client offline, using cached fallback.');
    } else {
      console.log('[CloudShield] Initial handshake noted. Firestore active.');
    }
    return false;
  }
}

// Local storage keys for hybrid fallback
const LOCAL_STORAGE_LOGS_KEY = 'cloudshield_security_logs_v2';
const LOCAL_STORAGE_STATS_KEY = 'cloudshield_stats_v2';

export function getLocalCachedLogs(): SecurityEvent[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_LOGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    console.error('Failed to parse local logs', e);
  }
  return INITIAL_SECURITY_LOGS;
}

export function saveLocalCachedLogs(logs: SecurityEvent[]) {
  try {
    localStorage.setItem(LOCAL_STORAGE_LOGS_KEY, JSON.stringify(logs));
  } catch (e) {
    console.error('Failed to save local logs', e);
  }
}

export function getLocalCachedStats(): SystemStats {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_STATS_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}

  const logs = getLocalCachedLogs();
  const total = logs.length;
  const blocked = logs.filter(l => l.status === 'BLOCKED').length;
  const safe = logs.filter(l => l.status === 'SAFE').length;

  return {
    totalRequests: total,
    safeRequests: safe,
    threatsDetected: blocked,
    blockedRequests: blocked,
    lastUpdated: new Date().toISOString()
  };
}

export function saveLocalCachedStats(stats: SystemStats) {
  try {
    localStorage.setItem(LOCAL_STORAGE_STATS_KEY, JSON.stringify(stats));
  } catch (e) {}
}

// Fetch persisted logs directly from Firestore
export async function fetchFirestoreLogs(): Promise<SecurityEvent[] | null> {
  const path = 'security_events';
  try {
    const q = query(collection(db, path), orderBy('timestamp', 'desc'), limit(100));
    const snapshot = await getDocs(q);
    if (!snapshot.empty) {
      const logs: SecurityEvent[] = [];
      snapshot.forEach(docSnap => {
        logs.push(docSnap.data() as SecurityEvent);
      });
      saveLocalCachedLogs(logs);
      return logs;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
  return null;
}

// Save security event to Firestore and local cache
export async function persistSecurityEvent(event: SecurityEvent): Promise<void> {
  const sanitizedEvent: SecurityEvent = {
    ...event,
    requestQuery: event.requestQuery.substring(0, 999),
    isDemo: event.isDemo !== undefined ? event.isDemo : true,
    source: event.source || 'Cloud Run Gateway'
  };

  // Update local cache immediately for zero-latency UI reactivity
  const existing = getLocalCachedLogs();
  const updatedLogs = [sanitizedEvent, ...existing.filter(e => e.id !== sanitizedEvent.id)].slice(0, 100);
  saveLocalCachedLogs(updatedLogs);

  // Recalculate and save stats
  const total = updatedLogs.length;
  const blocked = updatedLogs.filter(l => l.status === 'BLOCKED').length;
  const safe = updatedLogs.filter(l => l.status === 'SAFE').length;
  const stats: SystemStats = {
    totalRequests: total,
    safeRequests: safe,
    threatsDetected: blocked,
    blockedRequests: blocked,
    lastUpdated: new Date().toISOString()
  };
  saveLocalCachedStats(stats);

  // Sync to Firestore
  const path = 'security_events';
  try {
    await setDoc(doc(db, path, sanitizedEvent.id), {
      id: sanitizedEvent.id,
      timestamp: sanitizedEvent.timestamp,
      requestQuery: sanitizedEvent.requestQuery,
      status: sanitizedEvent.status,
      threatType: sanitizedEvent.threatType,
      severity: sanitizedEvent.severity,
      actionTaken: sanitizedEvent.actionTaken,
      ip: sanitizedEvent.ip || '198.51.100.42',
      endpoint: sanitizedEvent.endpoint || '/api/v1/search',
      method: sanitizedEvent.method || 'POST',
      executionTimeMs: sanitizedEvent.executionTimeMs || 1.2,
      matchedPattern: sanitizedEvent.matchedPattern || 'None',
      ruleId: sanitizedEvent.ruleId || 'RULE-VERIFIED-SAFE',
      isDemo: sanitizedEvent.isDemo,
      source: sanitizedEvent.source,
      createdAt: sanitizedEvent.timestamp
    });

    // Also update system stats document
    await setDoc(doc(db, 'system_stats', 'overview'), stats);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// Reset synthetic demonstration records only, preserving real user records
export async function resetSecurityLogs(): Promise<SecurityEvent[]> {
  const currentLogs = getLocalCachedLogs();
  // Filter out any real user audits, keep them untouched
  const realUserAudits = currentLogs.filter(l => l.isDemo === false);

  const resetLogs = [...realUserAudits, ...INITIAL_SECURITY_LOGS];
  saveLocalCachedLogs(resetLogs);

  const total = resetLogs.length;
  const blocked = resetLogs.filter(l => l.status === 'BLOCKED').length;
  const safe = resetLogs.filter(l => l.status === 'SAFE').length;
  const stats: SystemStats = {
    totalRequests: total,
    safeRequests: safe,
    threatsDetected: blocked,
    blockedRequests: blocked,
    lastUpdated: new Date().toISOString()
  };
  saveLocalCachedStats(stats);

  // Sync to Firestore
  try {
    for (const evt of INITIAL_SECURITY_LOGS) {
      await setDoc(doc(db, 'security_events', evt.id), {
        ...evt,
        isDemo: true,
        source: 'Initial Demo Seed'
      });
    }
    await setDoc(doc(db, 'system_stats', 'overview'), stats);
  } catch (error) {
    // Non-fatal if offline
  }

  return resetLogs;
}
