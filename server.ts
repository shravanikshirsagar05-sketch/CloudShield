import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { inspectQuery } from './src/lib/detection-engine.ts';
import { INITIAL_SECURITY_LOGS } from './src/lib/demo-data.ts';
import type { SecurityEvent, SystemStats } from './src/types/index.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  
  // Requirement 2: The Express server MUST listen on process.env.PORT || 8080
  const PORT = Number(process.env.PORT) || 8080;
  const isProduction = process.env.NODE_ENV === 'production' || process.env.K_SERVICE !== undefined;

  app.use(express.json());

  // In-memory telemetry buffer for server-side evaluation & sync
  let serverLogs: SecurityEvent[] = [...INITIAL_SECURITY_LOGS];

  // 1. Health check endpoint for Cloud Run container probes
  app.get('/api/health', (req: Request, res: Response) => {
    res.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      service: 'CloudShield WAF & Telemetry Engine',
      platform: 'Google Cloud Run',
      version: '2.4.0',
      cloudServices: {
        compute: 'Google Cloud Run',
        auth: 'Firebase Authentication',
        database: 'Cloud Firestore (NoSQL Document DB)',
        gateway: 'Express WAF Heuristic Engine'
      },
      port: PORT,
      environment: isProduction ? 'production' : 'development'
    });
  });

  // 2. Analyze query endpoint
  app.post('/api/analyze-query', (req: Request, res: Response) => {
    const { query, endpoint, method, parameter, isDemo } = req.body;
    if (typeof query !== 'string') {
      return res.status(400).json({ error: 'Query parameter must be a string' });
    }

    const result = inspectQuery(query, endpoint || '/api/v1/search');

    const event: SecurityEvent = {
      id: `srv-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
      requestQuery: query,
      status: result.status,
      threatType: result.threatType,
      severity: result.severity,
      actionTaken: result.actionTaken,
      ip: (req.headers['x-forwarded-for'] as string)?.split(',')[0] || req.ip || '198.51.100.42',
      endpoint: endpoint || '/api/v1/search',
      method: (method === 'GET' ? 'GET' : 'POST') as 'GET' | 'POST',
      executionTimeMs: result.executionTimeMs,
      matchedPattern: result.matchedPattern,
      ruleId: result.ruleId,
      targetParameter: parameter || 'query',
      explanation: result.explanation,
      remediation: result.remediation,
      simulatedOutput: result.simulatedOutput,
      isDemo: isDemo !== undefined ? isDemo : true,
      source: 'Cloud Run Ingress API'
    };

    serverLogs.unshift(event);
    if (serverLogs.length > 200) serverLogs.pop();

    return res.json({
      result,
      loggedEvent: event
    });
  });

  // 3. Retrieve server logs
  app.get('/api/logs', (req: Request, res: Response) => {
    res.json({
      count: serverLogs.length,
      logs: serverLogs
    });
  });

  // 4. Retrieve server telemetry stats
  app.get('/api/stats', (req: Request, res: Response) => {
    const total = serverLogs.length;
    const blocked = serverLogs.filter(l => l.status === 'BLOCKED').length;
    const safe = serverLogs.filter(l => l.status === 'SAFE').length;

    res.json({
      totalRequests: total,
      safeRequests: safe,
      threatsDetected: blocked,
      blockedRequests: blocked,
      lastUpdated: new Date().toISOString()
    });
  });

  // 5. Reset server logs to initial demonstration seed
  app.post('/api/reset-logs', (req: Request, res: Response) => {
    const realAudits = serverLogs.filter(l => l.isDemo === false);
    serverLogs = [...realAudits, ...INITIAL_SECURITY_LOGS];
    res.json({ success: true, message: 'Server security logs reset to initial seed state.' });
  });

  // Requirement 9: Make sure the application does not start Vite development middleware in production.
  // Requirement 7: Make sure the production server serves the compiled frontend from the correct dist directory.
  if (isProduction) {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));

    // Fallback all SPA routes to dist/index.html
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    // Only in development: mount Vite dev middleware
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  // Listen on 0.0.0.0 and PORT
  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`[CloudShield] Server listening on http://0.0.0.0:${PORT} (${isProduction ? 'production' : 'development'})`);
  });

  process.on('SIGTERM', () => {
    console.log('[CloudShield] SIGTERM received: closing HTTP server');
    server.close(() => {
      console.log('[CloudShield] HTTP server closed');
      process.exit(0);
    });
  });
}

startServer().catch((err) => {
  console.error('[CloudShield] Fatal error during server startup:', err);
  process.exit(1);
});
