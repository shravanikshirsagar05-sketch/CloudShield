import React, { useState } from 'react';
import { 
  Cloud, 
  Server, 
  Database, 
  Lock, 
  ArrowDown, 
  ShieldCheck, 
  Cpu, 
  Layers, 
  Terminal, 
  CheckCircle2, 
  HelpCircle, 
  BookOpen, 
  Zap,
  Globe,
  Users,
  Key,
  FileText,
  BarChart3
} from 'lucide-react';

export const CloudArchitecture: React.FC = () => {
  const [activeNode, setActiveNode] = useState<string>('cloudrun');
  const [activeFaq, setActiveFaq] = useState<number | null>(0);

  const architectureNodes = [
    {
      id: 'user',
      title: '1. User',
      subtitle: 'Browser client or API requester transmitting web traffic',
      service: 'Web Client / User Agent',
      badge: 'Client Ingress',
      color: 'cyan',
      description: 'The originating client interface where college students, administrators, or penetration testers submit search queries and credentials over secure TLS 1.3 HTTPS.',
      details: [
        'Initiates HTTP requests targeting university endpoints (/api/v1/search, /api/v1/auth/login).',
        'Implements responsive React single-page UI with dark futuristic styling.',
        'Operates under the Zero Trust principle: all client inputs are treated as untrusted until verified.'
      ]
    },
    {
      id: 'cloudrun',
      title: '2. Cloud Run',
      subtitle: 'Google Cloud managed serverless container runtime',
      service: 'Google Cloud Run',
      badge: 'Serverless Compute',
      color: 'sky',
      description: 'A fully managed serverless compute platform hosting the CloudShield container. It automatically provisions container instances on demand, scales to zero when idle, and handles HTTPS routing.',
      details: [
        'Automatic Horizontal Autoscaling: Scales seamlessly from 0 to 100+ concurrent container instances.',
        'Scale-to-Zero Efficiency: Eliminates idle infrastructure expenses when no traffic is present.',
        'Integrated Google Edge Ingress: Benefits from Google Cloud Armor DDoS shielding and managed SSL certificates.',
        'Isolated Sandbox: Executes inside stateless container sandboxes with predictable resource bounds.'
      ]
    },
    {
      id: 'backend',
      title: '3. CloudShield Application / API',
      subtitle: 'Express backend and WAF heuristic inspection gateway',
      service: 'Node.js / Express Security API',
      badge: 'Inspection Core',
      color: 'indigo',
      description: 'The full-stack application layer running inside Cloud Run. Intercepts incoming requests before data execution, parsing tokens and applying multi-vector heuristic rules for SQL injection detection.',
      details: [
        'Multi-Vector Detection Heuristics: Intercepts OR-based, UNION-based, comment truncation, tautology, stacked, and blind injection patterns.',
        'Microsecond Latency: Heuristic evaluation completes in ~1.4 ms in-memory before query forwarding.',
        'Policy Enforcement: Emits immediate 403 Forbidden with remediation guidance when malicious syntax is detected.',
        'Synthetic University Sandbox: Directs safe queries to in-memory university demonstration records.'
      ]
    },
    {
      id: 'auth',
      title: '4. Firebase Authentication',
      subtitle: 'Managed identity provider and token verification gate',
      service: 'Firebase Authentication (Google Identity Platform)',
      badge: 'Identity & Access Control',
      color: 'purple',
      description: 'The authentication service managing user identity, Google OAuth sign-in, email/password credentials, and JSON Web Token (JWT) verification for administrative access.',
      details: [
        'Google OAuth 2.0 & Email/Password authentication for security administrators.',
        'Separates authentic cloud identity from synthetic demonstration mode.',
        'Issues cryptographically signed access tokens validated on every privileged request.',
        'Enforces Role-Based Access Control (RBAC) to protect sensitive forensic dossiers and log manipulation.'
      ]
    },
    {
      id: 'firestore',
      title: '5. Cloud Firestore',
      subtitle: 'Scalable NoSQL document database for persistent storage',
      service: 'Google Cloud Firestore (NoSQL Document Store)',
      badge: 'NoSQL Document Database',
      color: 'emerald',
      description: 'Google Cloud Firestore is a scalable NoSQL document database used for persistent cloud storage of application state, security event logs, and aggregate telemetry.',
      details: [
        'NoSQL Document Model: Organizes data into collections (/security_events and /system_stats) without rigid relational constraints.',
        'Persistent Across Refreshes: Security events remain permanently stored in the cloud across browser restarts.',
        'Multi-Region Redundancy: High availability and automatic multi-zone replication without connection pool exhaustion.',
        'Hardened Security Rules: Enforces ABAC rules in firestore.rules to protect audit integrity and prevent unauthorized modifications.'
      ]
    },
    {
      id: 'analytics',
      title: '6. Security Audit Events and Analytics',
      subtitle: 'Persistent incident records and quantitative threat intelligence',
      service: 'Telemetry & Forensic Analytics',
      badge: 'Audit & Analytics',
      color: 'amber',
      description: 'The aggregated output layer where security audit documents from Firestore are surfaced as actionable intelligence, severity metrics, and incident dossiers.',
      details: [
        'Quantitative Ratios: Computes Safe vs. Blocked request distributions and threat vector percentages.',
        'Immutable Audit Trail: Preserves timestamps, matched substrings, client IPs, and rule triggers for post-incident review.',
        'CSV Export: Enables downloading forensic dossiers for compliance audits and college evaluation reports.',
        'Selective Reset: Allows resetting synthetic demo records while protecting authentic user audit logs.'
      ]
    }
  ];

  const vivaQuestions = [
    {
      q: 'Explain the CloudShield architecture pipeline from end-to-end.',
      a: 'The pipeline flows as follows: (1) The User sends an HTTP request from their browser; (2) Google Cloud Run receives the request on its serverless container; (3) The CloudShield Application/API checks the payload through WAF heuristics; (4) Firebase Authentication verifies user identity and privileges; (5) Cloud Firestore stores the audit event in its NoSQL document collections; and (6) Security audit events and analytics display real-time telemetry on the SOC dashboard.'
    },
    {
      q: 'Why is Google Cloud Firestore described as a NoSQL document database rather than an event streaming service?',
      a: 'Cloud Firestore is a document-oriented NoSQL database that persists JSON-like documents inside collections with global consistency and ACID transactions. It is not an event-streaming message bus like Apache Kafka or Google Cloud Pub/Sub; instead, it is a persistent database providing scalable document storage.'
    },
    {
      q: 'Why was Cloud Run chosen instead of traditional virtual machines (Compute Engine)?',
      a: 'Cloud Run is serverless and container-based. It offers automatic horizontal scaling based on traffic volume, scale-to-zero when no queries are being processed (resulting in zero idle cloud costs), rapid cold starts, and built-in DDoS shielding and SSL termination at Google’s edge.'
    },
    {
      q: 'How does CloudShield defend against SQL injection at the application tier?',
      a: 'CloudShield employs a multi-pass regex and lexical tokenizer that detects malicious SQL patterns—including OR-based logic bypasses, UNION SELECT schema exfiltration, comment delimiters (-- and /* */), and tautologies (1=1). Suspicious queries are intercepted before reaching the database, and the system recommends parameterized queries (prepared statements) as the primary defense.'
    },
    {
      q: 'How does Firebase Authentication protect the CloudShield dashboard?',
      a: 'Firebase Authentication issues cryptographically signed JWT tokens for verified administrators (via Google OAuth or Email credentials). Only authenticated cloud administrators have permission to clear live logs or perform privileged administrative operations, while unauthenticated users can explore the application in a clearly labeled Synthetic Demo Mode.'
    }
  ];

  return (
    <div className="space-y-10 pb-20">
      {/* Header */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950/40 border border-slate-800 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Cloud className="w-6 h-6 text-indigo-400" />
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-wide">
                Cloud Computing Architecture & Service Blueprint
              </h1>
            </div>
            <p className="text-xs text-slate-400 font-sans max-w-2xl">
              Comprehensive architectural breakdown detailing the interplay between User, Cloud Run, Application API, Firebase Authentication, Cloud Firestore (NoSQL document database), and Security Analytics.
            </p>
          </div>

          <div className="px-3 py-1.5 rounded-lg bg-indigo-950/60 border border-indigo-700/50 text-[11px] font-mono text-indigo-300">
            <span>Architecture: Serverless Defense-in-Depth</span>
          </div>
        </div>
      </div>

      {/* Visual Cloud Architecture Pipeline Diagram */}
      <div className="p-8 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-6">
        <div className="text-center space-y-1">
          <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">
            Official System Request Flow
          </span>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
            End-to-End Request & Inspection Pipeline
          </h2>
          <p className="text-xs text-slate-400">
            Click any step below to view its role, scalability, and security configuration.
          </p>
        </div>

        {/* Linear 6-Step Architecture Flow */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 py-6">
          {architectureNodes.map((node, index) => {
            const isSelected = activeNode === node.id;
            return (
              <div
                key={node.id}
                onClick={() => setActiveNode(node.id)}
                className={`p-3.5 rounded-xl border text-center cursor-pointer transition-all flex flex-col justify-between ${
                  isSelected
                    ? 'bg-cyan-950/50 border-cyan-400 glow-cyan scale-102 shadow-lg'
                    : 'bg-slate-950/80 border-slate-800 hover:border-slate-700 hover:bg-slate-900/50'
                }`}
              >
                <div>
                  <div className="text-[10px] font-mono font-bold text-slate-500 uppercase mb-1">
                    Step {index + 1}
                  </div>
                  <div className="text-xs font-mono font-bold text-slate-200 mb-1 truncate">
                    {node.title.replace(/^\d+\.\s*/, '')}
                  </div>
                </div>
                <div className="mt-2 text-[10px] text-cyan-400/90 font-mono line-clamp-2">
                  {node.service}
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected Node Details Card */}
        {(() => {
          const selected = architectureNodes.find(n => n.id === activeNode) || architectureNodes[1];
          return (
            <div className="p-6 rounded-xl bg-slate-950 border border-slate-800 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
                <div>
                  <span className="text-xs font-mono uppercase text-cyan-400 font-semibold">
                    {selected.badge}
                  </span>
                  <h3 className="font-display text-xl font-bold text-white">
                    {selected.title}
                  </h3>
                </div>
                <div className="px-3 py-1 rounded bg-slate-900 border border-slate-800 text-xs font-mono text-slate-300">
                  Cloud Component: <span className="text-cyan-300 font-semibold">{selected.service}</span>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed font-sans">
                {selected.description}
              </p>

              <div className="space-y-2 pt-2">
                <span className="text-[11px] font-mono uppercase text-slate-400 font-semibold block">
                  Key Capabilities & Architectural Role:
                </span>
                <ul className="space-y-1.5 text-xs text-slate-300 font-sans">
                  {selected.details.map((d, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })()}
      </div>

      {/* Cloud Services Detailed Specification Grid */}
      <div className="space-y-4">
        <h2 className="font-display text-xl font-bold text-white tracking-wide">
          Cloud Services Specifications
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Cloud Run Specification */}
          <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/30 text-sky-400 flex items-center justify-center">
              <Server className="w-5 h-5" />
            </div>
            <h3 className="font-display text-lg font-bold text-white">
              Google Cloud Run
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              Hosts the full-stack container (frontend React build + Express inspection API). Cloud Run dynamically provisions container instances in response to ingress traffic and terminates them when idle, achieving sub-second latency and zero idle cloud costs.
            </p>
            <div className="pt-2 border-t border-slate-800 text-[11px] font-mono text-slate-400 space-y-1">
              <div>• Platform: Knative / Docker Container</div>
              <div>• Concurrency: Up to 80 requests/container</div>
              <div>• Scaling: Automatic scale-to-zero</div>
            </div>
          </div>

          {/* Firestore Specification */}
          <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
              <Database className="w-5 h-5" />
            </div>
            <h3 className="font-display text-lg font-bold text-white">
              Cloud Firestore (NoSQL)
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              A scalable NoSQL document database used for persistent cloud storage of application state, security event logs, and aggregate telemetry. Stored documents persist across browser refreshes and device restarts.
            </p>
            <div className="pt-2 border-t border-slate-800 text-[11px] font-mono text-slate-400 space-y-1">
              <div>• Type: NoSQL Document Database</div>
              <div>• Model: Collections & JSON Documents</div>
              <div>• Rules: Attribute-based security rules</div>
            </div>
          </div>

          {/* Firebase Authentication Specification */}
          <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-400 flex items-center justify-center">
              <Key className="w-5 h-5" />
            </div>
            <h3 className="font-display text-lg font-bold text-white">
              Firebase Authentication
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              Provides identity lifecycle management, secure JSON Web Token (JWT) exchange, and role-based access control (RBAC). Enables administrators to authenticate securely via Google OAuth or Email credentials, with separate synthetic demo mode.
            </p>
            <div className="pt-2 border-t border-slate-800 text-[11px] font-mono text-slate-400 space-y-1">
              <div>• Protocol: OAuth 2.0 & OpenID Connect</div>
              <div>• Token: Cryptographically signed JWT</div>
              <div>• Security: Token-based Access Gate</div>
            </div>
          </div>
        </div>
      </div>

      {/* College Project Viva / Presentation Q&A Guide */}
      <div className="p-8 rounded-2xl bg-slate-900/90 border border-cyan-900/40 shadow-xl space-y-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-cyan-950 border border-cyan-700/50 text-cyan-300 text-xs font-mono">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Viva Voce & Technical Defense Guide</span>
          </div>
          <h2 className="font-display text-2xl font-bold text-white">
            Common College Examination & Viva Questions
          </h2>
          <p className="text-xs text-slate-400">
            Frequently asked questions on Cloud Computing architectures, SQL injection vulnerabilities, and defense-in-depth principles.
          </p>
        </div>

        <div className="space-y-3">
          {vivaQuestions.map((item, idx) => {
            const isOpen = activeFaq === idx;
            return (
              <div 
                key={idx}
                className="rounded-xl border border-slate-800 bg-slate-950/70 overflow-hidden transition-all"
              >
                <button
                  onClick={() => setActiveFaq(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between p-4 text-left hover:bg-slate-900/50 transition-colors cursor-pointer"
                >
                  <span className="text-xs sm:text-sm font-bold text-slate-200 font-mono">
                    {item.q}
                  </span>
                  <span className="text-cyan-400 font-mono text-xs ml-2">
                    {isOpen ? '[-]' : '[+]'}
                  </span>
                </button>
                {isOpen && (
                  <div className="p-4 pt-0 text-xs text-slate-400 leading-relaxed font-sans border-t border-slate-850">
                    <p>{item.a}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
