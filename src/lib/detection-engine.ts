import type { DetectionResult, ThreatSeverity, ThreatType } from '../types/index.ts';

export const SYNTHETIC_MOCK_DATABASE = {
  students: [
    { id: 101, name: 'Aarav Patel', rollNo: 'CS-2024-01', major: 'Cloud Computing & Security', gpa: 3.91, semester: 7, status: 'Active' },
    { id: 102, name: 'Priya Sharma', rollNo: 'CS-2024-02', major: 'Artificial Intelligence', gpa: 3.84, semester: 7, status: 'Active' },
    { id: 103, name: 'Rohan Deshmukh', rollNo: 'CS-2024-03', major: 'Computer Networks', gpa: 3.75, semester: 7, status: 'Active' },
    { id: 104, name: 'Ananya Iyer', rollNo: 'CS-2024-04', major: 'Cybersecurity & Forensics', gpa: 3.95, semester: 7, status: 'Active' },
    { id: 105, name: 'Vikram Malhotra', rollNo: 'CS-2024-05', major: 'Data Engineering', gpa: 3.68, semester: 7, status: 'Active' }
  ],
  courses: [
    { code: 'CS-701', title: 'Cloud Infrastructure & Microservices', credits: 4, instructor: 'Dr. Evelyn Reed', room: 'Lab 4B' },
    { code: 'CS-702', title: 'Web Application Security & Pentesting', credits: 4, instructor: 'Prof. Marcus Vance', room: 'Cyber Lab 1' },
    { code: 'CS-703', title: 'Distributed Systems & Cloud Run', credits: 3, instructor: 'Dr. Sarah Lin', room: 'Hall 302' },
    { code: 'CS-704', title: 'NoSQL Databases & Firestore Modeling', credits: 3, instructor: 'Prof. Kenji Sato', room: 'Lab 2A' }
  ],
  faculty: [
    { empId: 'FAC-801', name: 'Dr. Evelyn Reed', department: 'Cloud & Systems', office: 'Tower C-404', email: 'evelyn.reed@college.edu' },
    { empId: 'FAC-802', name: 'Prof. Marcus Vance', department: 'Cybersecurity', office: 'Tower C-408', email: 'm.vance@college.edu' },
    { empId: 'FAC-803', name: 'Dr. Sarah Lin', department: 'Distributed Computing', office: 'Tower C-310', email: 's.lin@college.edu' }
  ]
};

interface RuleDefinition {
  ruleId: string;
  name: string;
  threatType: ThreatType;
  severity: ThreatSeverity;
  regex: RegExp;
  description: string;
  remediation: string;
}

const DETECTION_RULES: RuleDefinition[] = [
  // 1. Stacked Query / DDL Injection (Highest Risk)
  {
    ruleId: 'RULE-SQLI-STACKED-01',
    name: 'Stacked Query DDL/DML Injection',
    threatType: 'Stacked queries injection',
    severity: 'CRITICAL',
    regex: /;\s*(DROP|DELETE|ALTER|TRUNCATE|UPDATE|INSERT|EXEC|SHUTDOWN)\b/i,
    description: 'Detected stacked query termination semicolon (;) followed by destructive DDL/DML statement designed to drop tables or overwrite databases.',
    remediation: 'Disable multi-statement execution in database drivers and enforce read-only credentials for web application connection pools.'
  },

  // 2. UNION-based injection
  {
    ruleId: 'RULE-SQLI-UNION-02',
    name: 'UNION-Based Data Exfiltration',
    threatType: 'UNION-based injection',
    severity: 'CRITICAL',
    regex: /\bUNION\s+(ALL\s+)?SELECT\b/i,
    description: 'Detected UNION SELECT operator used to append unauthorized result sets from other tables (e.g., credentials, tokens, schema metadata).',
    remediation: 'Use parameterized queries ($1, ?). With prepared statements, SQL drivers treat user input strictly as literal values rather than executable syntax.'
  },

  // 3. Blind / Time-delay functions
  {
    ruleId: 'RULE-SQLI-BLIND-03',
    name: 'Blind Time-Delay / Subshell Signature',
    threatType: 'Blind / Time-delay injection',
    severity: 'HIGH',
    regex: /\b(SLEEP\s*\(|BENCHMARK\s*\(|WAITFOR\s+DELAY|PG_SLEEP\s*\()/i,
    description: 'Detected time-delay primitive commonly utilized in Blind SQL injection to infer database contents via response latency variations.',
    remediation: 'Ensure inputs are strictly cast to expected primitive types (e.g. integer casting) and use an Object-Relational Mapper (ORM) with query parameterization.'
  },

  // 4. System Function Probes
  {
    ruleId: 'RULE-SQLI-SYS-04',
    name: 'Database System Metadata Enumeration',
    threatType: 'System function probe',
    severity: 'HIGH',
    regex: /\b(VERSION\s*\(|USER\s*\(|DATABASE\s*\(|CURRENT_USER\s*\(|LOAD_FILE\s*\(|SCHEMA\s*\()/i,
    description: 'Detected diagnostic and footprinting functions used by attackers to fingerprint database version, user privileges, and active catalogs.',
    remediation: 'Restrict database user permissions (Principle of Least Privilege) so the web application user cannot query administrative system schemas.'
  },

  // 5. OR-based injection
  {
    ruleId: 'RULE-SQLI-OR-05',
    name: 'OR-Based Boolean Logic Bypass',
    threatType: 'OR-based injection',
    severity: 'HIGH',
    regex: /('\s*OR\s+'|\bOR\s+[\w"']+\s*=\s*[\w"']+|'\s*OR\s+\d+\s*=\s*\d+|\bOR\s+true\b|\bOR\s+'1'='1'|\bOR\s+1=1\b)/i,
    description: 'Detected Boolean OR clause crafted to force the query WHERE conditional to evaluate to TRUE unconditionally, bypassing authentication checks.',
    remediation: 'Never concatenate raw user strings into SQL queries. Implement prepared statements with parameter binding: `db.query("SELECT * FROM users WHERE user = ?", [input])`.'
  },

  // 6. Tautology Patterns
  {
    ruleId: 'RULE-SQLI-TAUTO-06',
    name: 'Tautological Condition Exploitation',
    threatType: 'Tautology pattern',
    severity: 'HIGH',
    regex: /(\b(\d+)\s*=\s*\2\b|'([a-zA-Z0-9]+)'\s*=\s*'\3'|(\b\w+\b)\s*LIKE\s*'\4'|\b1\s*=\s*1\b|\btrue\s*=\s*true\b)/i,
    description: 'Detected mathematical or string identity tautology (e.g., 1=1 or "a"="a") injected to nullify filtering criteria in backend queries.',
    remediation: 'Use input whitelisting and schema-driven data validators (e.g. Zod, Joi) to reject unexpected punctuation and logical operators in form fields.'
  },

  // 7. Comment-based injection
  {
    ruleId: 'RULE-SQLI-COMMENT-07',
    name: 'SQL Comment Truncation Attack',
    threatType: 'Comment-based injection',
    severity: 'MEDIUM',
    regex: /(--|\/\*[\s\S]*?\*\/|#\s*$|#\s+\w+|;\s*--)/i,
    description: 'Detected SQL inline or block comment symbols (-- or /* */ or #) used to truncate the remainder of a legitimate query and ignore password validation.',
    remediation: 'Sanitize incoming request payloads through Web Application Firewall (WAF) rule filters and strictly disallow SQL comment syntax in search or login inputs.'
  },

  // 8. General Suspicious SQL Meta Characters
  {
    ruleId: 'RULE-SQLI-META-08',
    name: 'Suspicious Quote & Logic Operator Combination',
    threatType: 'OR-based injection',
    severity: 'MEDIUM',
    regex: /('(\s*\|\|\s*|\s*AND\s+|\s*OR\s+)['\d\w]+|admin'\s*--|'\s*;\s*)/i,
    description: 'Detected dangerous juxtaposition of single quotation marks and SQL logical operators indicative of query structure breakout attempts.',
    remediation: 'Escape all input strings or preferably use type-safe query builders that abstract direct SQL string formatting.'
  }
];

export function inspectQuery(rawInput: string, endpoint: string = '/api/v1/search'): DetectionResult {
  const startTime = performance.now();
  const trimmed = rawInput.trim();

  if (!trimmed) {
    return {
      isBlocked: false,
      status: 'SAFE',
      threatType: 'None (Safe Query)',
      severity: 'SAFE',
      actionTaken: 'ALLOWED: Empty payload evaluated as safe neutral request',
      ruleId: 'RULE-PASSED-EMPTY',
      matchedPattern: 'None',
      explanation: 'No input provided. Request passed without security interference.',
      remediation: 'N/A',
      executionTimeMs: Number((performance.now() - startTime).toFixed(2)),
      simulatedOutput: { message: 'Empty query processed safely.', count: 0, results: [] }
    };
  }

  // Iterate through detection rules
  for (const rule of DETECTION_RULES) {
    const match = trimmed.match(rule.regex);
    if (match) {
      const executionTimeMs = Number((performance.now() - startTime).toFixed(2));
      const matchedString = match[0];

      return {
        isBlocked: true,
        status: 'BLOCKED',
        threatType: rule.threatType,
        severity: rule.severity,
        actionTaken: `BLOCKED by CloudShield WAF [${rule.ruleId}]`,
        ruleId: rule.ruleId,
        matchedPattern: matchedString,
        explanation: `${rule.description} Intercepted substring: "${matchedString}"`,
        remediation: rule.remediation,
        executionTimeMs,
        simulatedOutput: {
          error: '403 Forbidden - CloudShield WAF Blocked Request',
          ruleViolated: rule.ruleId,
          threatVector: rule.threatType,
          mitigation: 'Inspect security logs for forensic details.'
        }
      };
    }
  }

  // If no threat rule matched, simulate safe execution
  const executionTimeMs = Number((performance.now() - startTime).toFixed(2));
  const simulatedOutput = generateSimulatedSafeData(trimmed, endpoint);

  return {
    isBlocked: false,
    status: 'SAFE',
    threatType: 'None (Safe Query)',
    severity: 'SAFE',
    actionTaken: 'ALLOWED: Query passed CloudShield Inspection Gateway',
    ruleId: 'RULE-VERIFIED-SAFE',
    matchedPattern: 'No malicious SQL syntax detected',
    explanation: 'The query contains benign alphanumeric search tokens with no unauthorized SQL keywords, comment delimiters, or tautological logic escapes.',
    remediation: 'Continue enforcing parameterized prepared statements on the backend for defense-in-depth.',
    executionTimeMs,
    simulatedOutput
  };
}

function generateSimulatedSafeData(query: string, endpoint: string) {
  const lower = query.toLowerCase();

  if (endpoint.includes('course') || lower.includes('course') || lower.includes('cloud')) {
    const filtered = SYNTHETIC_MOCK_DATABASE.courses.filter(c => 
      c.title.toLowerCase().includes(lower) || 
      c.code.toLowerCase().includes(lower) ||
      c.instructor.toLowerCase().includes(lower)
    );
    return {
      query,
      endpoint,
      matchCount: filtered.length || SYNTHETIC_MOCK_DATABASE.courses.length,
      records: filtered.length > 0 ? filtered : SYNTHETIC_MOCK_DATABASE.courses.slice(0, 2),
      note: 'Simulated query safely executed on synthetic mock database.'
    };
  }

  if (endpoint.includes('faculty') || lower.includes('prof') || lower.includes('dr')) {
    const filtered = SYNTHETIC_MOCK_DATABASE.faculty.filter(f => 
      f.name.toLowerCase().includes(lower) || 
      f.department.toLowerCase().includes(lower)
    );
    return {
      query,
      endpoint,
      matchCount: filtered.length || SYNTHETIC_MOCK_DATABASE.faculty.length,
      records: filtered.length > 0 ? filtered : SYNTHETIC_MOCK_DATABASE.faculty.slice(0, 2),
      note: 'Simulated query safely executed on synthetic mock database.'
    };
  }

  // Default to students
  const filtered = SYNTHETIC_MOCK_DATABASE.students.filter(s => 
    s.name.toLowerCase().includes(lower) || 
    s.major.toLowerCase().includes(lower) ||
    s.rollNo.toLowerCase().includes(lower)
  );

  return {
    query,
    endpoint,
    matchCount: filtered.length || SYNTHETIC_MOCK_DATABASE.students.length,
    records: filtered.length > 0 ? filtered : SYNTHETIC_MOCK_DATABASE.students.slice(0, 3),
    note: 'Simulated query safely executed on synthetic mock database.'
  };
}
