export type ThreatSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'SAFE';
export type RequestStatus = 'BLOCKED' | 'SAFE';

export type ThreatType = 
  | 'OR-based injection'
  | 'UNION-based injection'
  | 'Comment-based injection'
  | 'Tautology pattern'
  | 'Stacked queries injection'
  | 'Blind / Time-delay injection'
  | 'System function probe'
  | 'None (Safe Query)';

export interface SecurityEvent {
  id: string;
  timestamp: string;
  requestQuery: string;
  status: RequestStatus;
  threatType: ThreatType | string;
  severity: ThreatSeverity;
  actionTaken: string;
  ip: string;
  endpoint: string;
  method: 'GET' | 'POST';
  executionTimeMs: number;
  matchedPattern?: string;
  ruleId?: string;
  targetParameter?: string;
  remediation?: string;
  explanation?: string;
  simulatedOutput?: any;
  isDemo?: boolean;
  source?: string;
}

export interface SystemStats {
  totalRequests: number;
  safeRequests: number;
  threatsDetected: number;
  blockedRequests: number;
  lastUpdated: string;
}

export interface DetectionResult {
  isBlocked: boolean;
  status: RequestStatus;
  threatType: ThreatType;
  severity: ThreatSeverity;
  actionTaken: string;
  ruleId: string;
  matchedPattern: string;
  explanation: string;
  remediation: string;
  executionTimeMs: number;
  simulatedOutput?: any;
}

export interface PresetAttack {
  id: string;
  title: string;
  category: string;
  threatType: ThreatType;
  severity: ThreatSeverity;
  endpoint: string;
  method: 'GET' | 'POST';
  parameter: string;
  query: string;
  description: string;
  targetObjective: string;
}

export interface UserSession {
  uid: string;
  email: string | null;
  displayName: string | null;
  role: 'cloud_admin' | 'security_analyst' | 'demo_user';
  authType: 'firebase_google' | 'firebase_email' | 'synthetic_demo';
  isDemo: boolean;
  photoURL?: string | null;
}
