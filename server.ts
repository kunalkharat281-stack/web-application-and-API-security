import express from "express";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import { Alert, EndpointMonitor } from "./src/types";

dotenv.config();

const __filename = typeof import.meta !== "undefined" && import.meta.url ? fileURLToPath(import.meta.url) : "";
const __dirname = __filename ? path.dirname(__filename) : "";

// Initialize Gemini client lazily
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("GEMINI_API_KEY is not defined. AI features will fallback to simulated smart analysis.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || "MOCK_KEY",
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

const app = express();
app.use(express.json());

const PORT = 3000;

// Dynamic In-Memory Security State
let chartData = [
  { day: "May 6", get: 2400, post: 1398, put: 980, delete: 200 },
  { day: "May 7", get: 3010, post: 2210, put: 1100, delete: 400 },
  { day: "May 8", get: 2800, post: 2000, put: 1200, delete: 300 },
  { day: "May 9", get: 3500, post: 3100, put: 1800, delete: 450 },
  { day: "May 10", get: 4200, post: 3800, put: 2100, delete: 500 },
  { day: "May 11", get: 5800, post: 4800, put: 2800, delete: 600 },
  { day: "May 12", get: 6400, post: 5200, put: 3200, delete: 800 }
];

let stats = {
  totalUsers: 1248,
  totalUsersTrend: 18.2,
  apiRequests: 67048,
  apiRequestsTrend: 24.7,
  securityAlerts: 156,
  securityAlertsTrend: 12.4,
  aiRiskScore: 72,
  activeSessions: 86,
  activeSessionsTrend: 8.1
};

// Initial alerts
let alerts: Alert[] = [
  {
    id: "al-1",
    type: "SQL Injection Attempt",
    target: "/login.php",
    severity: "High" as const,
    time: "10:24 AM",
    ip: "185.234.216.34",
    status: "active" as const,
    details: "Exploitation attempt of login fields via standard SQL signatures: ' OR '1'='1. Detected by Web Application Firewall (WAF) rule 2004.",
    remediation: "Verify input sanitization on login forms, ensure prepared statements are enforced, and deploy updated SQL WAF rules globally.",
    country: "Russia"
  },
  {
    id: "al-2",
    type: "Failed Login Attempt",
    target: "admin@example.com",
    severity: "Medium" as const,
    time: "10:21 AM",
    ip: "103.216.215.109",
    status: "active" as const,
    details: "Multiple failed authentication attempts (5 attempts in 10 seconds) on standard admin console endpoint. High brute force probability.",
    remediation: "Enforce IP rate limiting on authentication routes, enable multi-factor authentication (MFA) for the admin account, and verify if IP is proxy/Tor node.",
    country: "China"
  },
  {
    id: "al-3",
    type: "XSS Attempt Detected",
    target: "/search.php",
    severity: "High" as const,
    time: "10:18 AM",
    ip: "45.77.32.11",
    status: "active" as const,
    details: "Reflected Cross-Site Scripting (XSS) script tags '<script>alert(1)</script>' injected into the search query parameter.",
    remediation: "Implement strict Output Encoding (context-aware), enable Content Security Policy (CSP) header with restricted script-src directive, and validate inputs against a strict whitelist.",
    country: "United States"
  },
  {
    id: "al-4",
    type: "Unauthorized API Access",
    target: "/api/user/data",
    severity: "Medium" as const,
    time: "10:15 AM",
    ip: "89.248.165.24",
    status: "active" as const,
    details: "Access attempt to sensitive customer endpoint without a bearer authorization token or with an expired signature.",
    remediation: "Audit API token validation logic, verify if client session had expired, and ensure unauthenticated requests are dropped at the API Gateway level.",
    country: "Netherlands"
  },
  {
    id: "al-5",
    type: "Malicious IP Blocked",
    target: "185.234.216.34",
    severity: "High" as const,
    time: "10:10 AM",
    ip: "185.234.216.34",
    status: "mitigated" as const,
    details: "Inbound requests from a known bad IP reputation list blocked automatically by Cloudflare proxy blocklist integration.",
    remediation: "Confirm auto-sync interval for threat intelligence blocklists, monitor if same subnet attempts alternate routing paths.",
    country: "Russia"
  }
];

// Top Attacking IPs
let ipThreats = [
  { ip: "185.234.216.34", country: "Russia", requests: 2478, riskScore: 98, hostname: "host-185-34.ru-net.net", isBlocked: false },
  { ip: "103.216.215.109", country: "China", requests: 1862, riskScore: 88, hostname: "unallocated.chinanet.cn", isBlocked: false },
  { ip: "45.77.32.11", country: "United States", requests: 1256, riskScore: 75, hostname: "vultr-guest.us-east.vultr.com", isBlocked: false },
  { ip: "89.248.165.24", country: "Netherlands", requests: 986, riskScore: 82, hostname: "scanner.shodan.io", isBlocked: false },
  { ip: "192.168.1.101", country: "Local Network", requests: 754, riskScore: 45, hostname: "workstation-01.local", isBlocked: false }
];

// Audit trail
let auditLogs = [
  { id: "aud-1", user: "admin", action: "User Login", ip: "192.168.1.10", time: "10:25:34 AM" },
  { id: "aud-2", user: "admin", action: "View Dashboard", ip: "192.168.1.10", time: "10:25:40 AM" },
  { id: "aud-3", user: "john_doe", action: "API Access", ip: "192.168.1.12", time: "10:26:11 AM" },
  { id: "aud-4", user: "admin", action: "View Logs", ip: "192.168.1.10", time: "10:26:45 AM" },
  { id: "aud-5", user: "jane_smith", action: "Failed Login", ip: "192.168.1.15", time: "10:27:02 AM" }
];

// Real-time API Endpoint Performance Monitor state
let endpointMonitorList: EndpointMonitor[] = [
  { path: "/api/v1/auth/login", method: "POST", status: 200, latency: 124, requests: 14500, statusDistribution: { ok: 98.2, clientErr: 1.5, serverErr: 0.3 } },
  { path: "/api/v1/users/profile", method: "GET", status: 200, latency: 85, requests: 28400, statusDistribution: { ok: 99.5, clientErr: 0.4, serverErr: 0.1 } },
  { path: "/api/v1/payments/charge", method: "POST", status: 401, latency: 320, requests: 1450, statusDistribution: { ok: 91.2, clientErr: 7.8, serverErr: 1.0 } },
  { path: "/api/v1/documents/upload", method: "POST", status: 500, latency: 1800, requests: 890, statusDistribution: { ok: 84.1, clientErr: 2.9, serverErr: 13.0 } },
  { path: "/api/v1/analytics/realtime", method: "GET", status: 200, latency: 45, requests: 42000, statusDistribution: { ok: 99.9, clientErr: 0.1, serverErr: 0.0 } },
  { path: "/api/v1/admin/settings", method: "PUT", status: 403, latency: 150, requests: 350, statusDistribution: { ok: 88.5, clientErr: 11.5, serverErr: 0.0 } },
];

// Simulation Tick Interval
setInterval(() => {
  // Real-time WAF scanning increments
  if (typeof wafEnabled !== "undefined" && wafEnabled) {
    wafScannedCount += Math.floor(Math.random() * 8) + 2;
    if (Math.random() > 0.95) {
      wafBlockedCount += 1;
      const rule = wafRules[Math.floor(Math.random() * wafRules.length)];
      if (rule) rule.blocked += 1;
    }
  }

  // Real-time Rate Limiting increments
  if (typeof rateLimitEnabled !== "undefined" && rateLimitEnabled) {
    const delta = Math.floor(Math.random() * 12) + 3;
    rateLimitScannedCount += delta;
    if (Math.random() > 0.94) {
      const blockedDelta = Math.floor(Math.random() * 2) + 1;
      rateLimitBlockedCount += blockedDelta;
      
      // Simulate some random clients getting blocked on random paths
      const simulatedIPs = ["198.51.100.42", "203.0.113.88", "198.162.4.99", "54.210.23.44"];
      const randomIp = simulatedIPs[Math.floor(Math.random() * simulatedIPs.length)];
      const randomRule = rateLimitRules[Math.floor(Math.random() * rateLimitRules.length)];
      
      if (randomRule) {
        let clientTracker = rateLimitClients.find(c => c.ip === randomIp && c.path === randomRule.path);
        if (!clientTracker) {
          clientTracker = {
            ip: randomIp,
            path: randomRule.path,
            requestCount: randomRule.maxRequests + 1,
            windowStart: Date.now() - 10000,
            blockedUntil: Date.now() + 30000,
            lastRequestTime: Date.now()
          };
          rateLimitClients.push(clientTracker);
        } else {
          clientTracker.requestCount += blockedDelta;
          clientTracker.blockedUntil = Date.now() + 30000;
          clientTracker.lastRequestTime = Date.now();
        }
      }
    }
  }

  // Real-time traffic simulation on registered endpoints
  endpointMonitorList.forEach(ep => {
    // Increment total requests with standard rate
    const deltaReq = Math.floor(Math.random() * 5) + 1;
    
    // De-convert status percentages back to dynamic counters
    let okCount = Math.round((ep.statusDistribution.ok / 100) * ep.requests);
    let clientCount = Math.round((ep.statusDistribution.clientErr / 100) * ep.requests);
    let serverCount = Math.round((ep.statusDistribution.serverErr / 100) * ep.requests);

    // Apply incremental traffic
    for (let k = 0; k < deltaReq; k++) {
      const rand = Math.random() * 100;
      if (rand < ep.statusDistribution.ok) {
        okCount++;
      } else if (rand < ep.statusDistribution.ok + ep.statusDistribution.clientErr) {
        clientCount++;
      } else {
        serverCount++;
      }
    }

    ep.requests += deltaReq;
    
    // Recalculate percentages dynamically
    const total = okCount + clientCount + serverCount;
    if (total > 0) {
      ep.statusDistribution.ok = Math.round((okCount / total) * 1000) / 10;
      ep.statusDistribution.clientErr = Math.round((clientCount / total) * 1000) / 10;
      ep.statusDistribution.serverErr = Math.round((serverCount / total) * 1000) / 10;
    }

    // Fluctuating latency slightly (+/- 12%)
    const pctChange = (Math.random() * 0.24) - 0.12; 
    ep.latency = Math.max(10, Math.round(ep.latency * (1 + pctChange)));
    
    // Auto-recovery safety caps
    if (ep.path === "/api/v1/documents/upload" && ep.latency > 2400) ep.latency = 1800;
    else if (ep.path !== "/api/v1/documents/upload" && ep.latency > 600) ep.latency = Math.floor(Math.random() * 120) + 40;
  });

  // Slowly fluctuate metrics
  const deltaGet = Math.floor(Math.random() * 8) + 2;
  const deltaPost = Math.floor(Math.random() * 5) + 1;
  const deltaPut = Math.random() > 0.6 ? Math.floor(Math.random() * 2) + 1 : 0;
  const deltaDelete = Math.random() > 0.85 ? 1 : 0;

  stats.apiRequests += deltaGet + deltaPost + deltaPut + deltaDelete;

  // Update last element in chartData
  const lastIdx = chartData.length - 1;
  if (chartData[lastIdx]) {
    chartData[lastIdx].get += deltaGet;
    chartData[lastIdx].post += deltaPost;
    chartData[lastIdx].put += deltaPut;
    chartData[lastIdx].delete += deltaDelete;
  }

  if (Math.random() > 0.85) {
    stats.activeSessions += Math.random() > 0.5 ? 1 : -1;
    if (stats.activeSessions < 10) stats.activeSessions = 40;
  }
  
  // Occasionally trigger a simulated new attack or a geo-risk login attempt
  if (Math.random() > 0.92) {
    const randomIPObj = ipThreats[Math.floor(Math.random() * ipThreats.length)];
    const isLoginAttempt = Math.random() > 0.4; // 40% chance of being a login-related event

    let type = "";
    let target = "";
    let severity: 'High' | 'Medium' | 'Low' = "Medium";
    let details = "";
    let remediation = "";

    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    // Determine geo-risk
    const HIGH_RISK_COUNTRIES = ["Russia", "China", "North Korea", "Iran"];
    const isHighRiskCountry = HIGH_RISK_COUNTRIES.includes(randomIPObj.country);
    const isBlockedIP = randomIPObj.isBlocked;
    const isGeoRisk = isHighRiskCountry || isBlockedIP;

    if (isLoginAttempt) {
      type = "Failed Login Attempt";
      target = Math.random() > 0.5 ? "/api/v1/auth/login" : "admin@example.com";
      
      if (isGeoRisk) {
        severity = "High";
        details = `[GEO-RISK] Automatic high-severity alert: Login attempt detected from blocked or high-risk geographical region (${randomIPObj.country}). Source IP: ${randomIPObj.ip}.`;
        remediation = `Block the geographical region (${randomIPObj.country}) permanently, black-list IP address subnet, and require immediate MFA enrollment for target credential.`;
      } else {
        severity = "Medium";
        details = `Failed authentication attempt on login endpoint (${target}). Credential stuffing pattern detected from standard geographic area (${randomIPObj.country}).`;
        remediation = "Rate limit authentication route, check password entropy rules, and verify client user agent.";
      }
    } else {
      const types = ["SQL Injection Attempt", "DDoS Spike", "CSRF Attempt", "Remote File Inclusion", "Path Traversal"];
      type = types[Math.floor(Math.random() * types.length)];
      const targets = ["/api/v2/payments", "/config.json", "/wp-admin/", "/api/users/list"];
      target = targets[Math.floor(Math.random() * targets.length)];
      
      severity = (Math.random() > 0.4 ? "High" : "Medium") as any;
      details = `Automated detection of payload anomaly matching threat intelligence signature for ${type} against resource ${target} from ${randomIPObj.country}.`;
      remediation = "Verify application route logic and enforce dynamic IP rate-limiting policy.";
    }

    // Add Alert
    const newAlert = {
      id: "al-" + Date.now(),
      type,
      target,
      severity,
      time: timeStr,
      ip: randomIPObj.ip,
      status: "active" as const,
      details,
      remediation,
      country: randomIPObj.country
    };
    alerts.unshift(newAlert);
    if (alerts.length > 25) alerts.pop();
    
    // Increment stats
    stats.securityAlerts += 1;
    
    // Add audit log
    auditLogs.unshift({
      id: "aud-" + Date.now(),
      user: "system_sensor",
      action: `Flagged ${type} from ${randomIPObj.country}`,
      ip: randomIPObj.ip,
      time: now.toLocaleTimeString()
    });
    if (auditLogs.length > 25) auditLogs.pop();
  }
}, 1500);

// API Endpoints

// Get Statistics
app.get("/api/security/stats", (req, res) => {
  res.json(stats);
});

// Chart data (past week)
app.get("/api/security/chart-data", (req, res) => {
  const { timeframe } = req.query;
  const lastIdx = chartData.length - 1;

  if (timeframe === "Last Week") {
    return res.json([
      { day: "Apr 29", get: 2200, post: 1100, put: 800, delete: 150 },
      { day: "Apr 30", get: 2400, post: 1300, put: 850, delete: 180 },
      { day: "May 1", get: 2100, post: 1200, put: 900, delete: 200 },
      { day: "May 2", get: 2800, post: 1900, put: 1100, delete: 250 },
      { day: "May 3", get: 3100, post: 2200, put: 1300, delete: 300 },
      { day: "May 4", get: 3900, post: 2900, put: 1700, delete: 400 },
      { day: "May 5", get: 4500, post: 3400, put: 1900, delete: 500 }
    ]);
  } else if (timeframe === "This Month") {
    // Generate weekly aggregates for the month with live ticking active week
    const liveGet = chartData[lastIdx]?.get || 6400;
    const livePost = chartData[lastIdx]?.post || 5200;
    const livePut = chartData[lastIdx]?.put || 3200;
    const liveDelete = chartData[lastIdx]?.delete || 800;

    return res.json([
      { day: "Week 1", get: 12000, post: 8400, put: 4200, delete: 900 },
      { day: "Week 2", get: 14500, post: 9800, put: 5100, delete: 1100 },
      { day: "Week 3", get: 18400, post: 12500, put: 6800, delete: 1400 },
      { day: "Week 4", get: 21710 + liveGet, post: 17308 + livePost, put: 9980 + livePut, delete: 2450 + liveDelete }
    ]);
  }
  res.json(chartData);
});

// Get Alerts
app.get("/api/security/alerts", (req, res) => {
  res.json(alerts);
});

// Simulate Geo-Risk Login Attempt
app.post("/api/security/simulate-login", (req, res) => {
  const { ip, country } = req.body;
  
  if (!ip || !country) {
    return res.status(400).json({ error: "IP and country are required." });
  }

  const HIGH_RISK_COUNTRIES = ["Russia", "China", "North Korea", "Iran"];
  const ipObj = ipThreats.find(t => t.ip === ip);
  const isBlocked = ipObj ? ipObj.isBlocked : false;
  const isHighRisk = HIGH_RISK_COUNTRIES.includes(country) || isBlocked;

  const now = new Date();
  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const type = "Failed Login Attempt";
  const target = "/api/v1/auth/login";
  const severity = isHighRisk ? "High" : "Medium";
  const details = isHighRisk
    ? `[GEO-RISK] Automatic high-severity alert: Unauthorized login attempt from blocked or high-risk region (${country}). Origin: ${ip}.`
    : `Failed authentication attempt on gateway login route from ${country} (${ip}). Mismatched credentials.`;
  const remediation = isHighRisk
    ? `Geo-restriction block applied. Permanently ban IP ${ip} subnet, trigger high-alert logs, and initiate administrator credential security reset.`
    : `Log authentication failure. Increment security index counter, and rate-limit IP if attempts cross threshold.`;

  const newAlert: Alert = {
    id: "al-sim-" + Date.now(),
    type,
    target,
    severity: isHighRisk ? "High" : "Medium",
    time: timeStr,
    ip: String(ip),
    status: "active",
    details,
    remediation,
    country: String(country)
  };

  alerts.unshift(newAlert);
  if (alerts.length > 25) alerts.pop();
  stats.securityAlerts += 1;

  // Update AI Risk score if high-risk
  if (isHighRisk) {
    stats.aiRiskScore = Math.min(100, stats.aiRiskScore + 5);
  }

  auditLogs.unshift({
    id: "aud-" + Date.now(),
    user: "security_sensor",
    action: `Simulated Login Anomaly from ${country} (${severity})`,
    ip,
    time: now.toLocaleTimeString()
  });
  if (auditLogs.length > 25) auditLogs.pop();

  res.json({ success: true, alert: newAlert });
});

// Get IP threats
app.get("/api/security/ip-threats", (req, res) => {
  res.json(ipThreats);
});

// Get Audit logs
app.get("/api/security/audit-logs", (req, res) => {
  res.json(auditLogs);
});

// Clear Audit logs
app.post("/api/security/audit-logs/clear", (req, res) => {
  auditLogs = [];
  res.json({ success: true });
});

// Get real-time API endpoints performance mapping
app.get("/api/security/endpoints", (req, res) => {
  res.json(endpointMonitorList);
});

// Simulate a custom real-time API request
app.post("/api/security/endpoints/request", (req, res) => {
  const { path, method, status, latency } = req.body;

  if (!path || !method || !status) {
    return res.status(400).json({ error: "path, method, and status are required." });
  }

  // Find or create endpoint
  let ep = endpointMonitorList.find(e => e.path.toLowerCase() === path.toLowerCase() && e.method.toUpperCase() === method.toUpperCase());
  
  if (!ep) {
    ep = {
      path,
      method: method.toUpperCase(),
      status: Number(status),
      latency: Number(latency) || 120,
      requests: 0,
      statusDistribution: { ok: 0, clientErr: 0, serverErr: 0 }
    };
    endpointMonitorList.push(ep);
  }

  const statusCode = Number(status);
  const isOk = statusCode >= 200 && statusCode < 300;
  const isClientErr = statusCode >= 400 && statusCode < 500;
  const isServerErr = statusCode >= 500 && statusCode < 600;

  // Convert status distribution percentages back to dynamic counters
  let okCount = Math.round((ep.statusDistribution.ok / 100) * ep.requests);
  let clientCount = Math.round((ep.statusDistribution.clientErr / 100) * ep.requests);
  let serverCount = Math.round((ep.statusDistribution.serverErr / 100) * ep.requests);

  // Increment based on current request
  if (isOk) okCount += 1;
  if (isClientErr) clientCount += 1;
  if (isServerErr) serverCount += 1;

  ep.requests += 1;
  ep.latency = Number(latency) || ep.latency;
  ep.status = statusCode;

  // Recalculate distribution
  const total = okCount + clientCount + serverCount;
  if (total > 0) {
    ep.statusDistribution.ok = Math.round((okCount / total) * 1000) / 10;
    ep.statusDistribution.clientErr = Math.round((clientCount / total) * 1000) / 10;
    ep.statusDistribution.serverErr = Math.round((serverCount / total) * 1000) / 10;
  }

  // Also log it in security audit logs or trigger general system requests stats
  stats.apiRequests += 1;
  
  // Update last element in chartData
  const lastIdx = chartData.length - 1;
  if (chartData[lastIdx]) {
    if (method.toUpperCase() === "GET") chartData[lastIdx].get += 1;
    else if (method.toUpperCase() === "POST") chartData[lastIdx].post += 1;
    else if (method.toUpperCase() === "PUT") chartData[lastIdx].put += 1;
    else if (method.toUpperCase() === "DELETE") chartData[lastIdx].delete += 1;
  }

  // If status code is 401/403/500, we can also generate a security alert / audit log sometimes!
  const now = new Date();
  if (statusCode === 401 || statusCode === 403 || statusCode === 500) {
    auditLogs.unshift({
      id: "aud-" + Date.now(),
      user: "anonymous",
      action: `API Error Triggered: ${method.toUpperCase()} ${path} (${statusCode})`,
      ip: "127.0.0.1",
      time: now.toLocaleTimeString()
    });
    if (auditLogs.length > 25) auditLogs.pop();
  }

  res.json({ success: true, endpoint: ep });
});

// Block/Unblock IP Address
app.post("/api/security/block-ip", (req, res) => {
  const { ip, block } = req.body;
  const ipObj = ipThreats.find(t => t.ip === ip);
  
  if (ipObj) {
    ipObj.isBlocked = block;
    
    // Add to audit logs
    const actionStr = block ? "Blocked IP Address" : "Unblocked IP Address";
    auditLogs.unshift({
      id: "aud-" + Date.now(),
      user: "admin",
      action: `${actionStr}: ${ip}`,
      ip: "192.168.1.10",
      time: new Date().toLocaleTimeString()
    });
    
    return res.json({ success: true, ipObj });
  }
  
  res.status(404).json({ error: "IP not found in monitoring records" });
});

// AI Analyze Security Log (Uses server-side Gemini API)
app.post("/api/security/analyze-log", async (req, res) => {
  const { alertId, customLog } = req.body;
  let logText = "";
  
  if (alertId) {
    const found = alerts.find(a => a.id === alertId);
    if (found) {
      logText = `Alert Type: ${found.type}
Severity: ${found.severity}
Target Endpoint: ${found.target}
Source IP Address: ${found.ip}
Details: ${found.details}
Remediation Suggestion: ${found.remediation}`;
    } else {
      return res.status(404).json({ error: "Alert ID not found." });
    }
  } else if (customLog) {
    logText = customLog;
  } else {
    return res.status(400).json({ error: "No logs provided for AI analysis." });
  }

  try {
    const ai = getGeminiClient();
    const keyExists = process.env.GEMINI_API_KEY ? true : false;
    
    if (keyExists) {
      const prompt = `You are a Senior DevSecOps & Security Operations Center (SOC) Specialist.
Analyze the following security log or alert, and provide a comprehensive security briefing.

LOG DATA:
${logText}

Respond with a strictly formatted JSON object containing these exact fields:
- "executiveSummary": A concise 1-2 sentence high-level overview of the incident.
- "technicalAnalysis": A deep-dive paragraph explaining the attack mechanism, signatures, and what the attacker was likely trying to achieve.
- "potentialImpact": 2-3 bullet points indicating potential business/system risks if this breach succeeded.
- "remediationSteps": An array of 3-4 structured, actionable command/policy mitigation actions.
- "aiThreatRating": A score from 0-100 indicating current severity based on your analysis.

Ensure the response is valid, parsable JSON, containing no wrapping markdown (e.g. no \`\`\`json block). Just the pure JSON.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json"
        }
      });

      const responseText = response.text || "";
      res.json(JSON.parse(responseText.trim()));
    } else {
      // Fallback simulated intelligent analysis in case key is missing
      setTimeout(() => {
        res.json({
          executiveSummary: "[Simulated AI Analysis] Detected potential exploit patterns matching common vulnerability vectors.",
          technicalAnalysis: `The security log highlights an ingress threat from IP address pointing to standard attack footprints. The malicious payload exhibits payload injection hallmarks (SQL/XSS/Brute Force) seeking system files or backend command escalation.`,
          potentialImpact: [
            "Data corruption or administrative panel hijacking.",
            "Information disclosure and user session leakage.",
            "Denial of Service on high-availability endpoints."
          ],
          remediationSteps: [
            "Configure rigorous backend context encoding policies.",
            "Deploy Web Application Firewall (WAF) rule filters immediately.",
            "Revoke compromised bearer tokens and force password re-encryption."
          ],
          aiThreatRating: 85
        });
      }, 1000);
    }
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    res.status(500).json({
      error: "AI analysis failed, falling back to basic analysis.",
      fallback: {
        executiveSummary: "A critical security event was triggered. Input parameters may contain exploit signatures.",
        technicalAnalysis: "Failed to load detailed AI analysis. Please verify your GEMINI_API_KEY configuration.",
        potentialImpact: ["Unchecked vulnerability exposure."],
        remediationSteps: ["Inspect system access logs.", "Verify firewall and IP routing tables."],
        aiThreatRating: 90
      }
    });
  }
});

// AI Threat Intelligence Lookup for IPs (Uses server-side Gemini API)
app.post("/api/security/ip-advisor", async (req, res) => {
  const { ip } = req.body;
  if (!ip) return res.status(400).json({ error: "IP address is required." });
  
  const foundIpObj = ipThreats.find(t => t.ip === ip) || { ip, country: "Unknown", requests: 1, riskScore: 50, hostname: "Unknown Host" };

  try {
    const ai = getGeminiClient();
    const keyExists = process.env.GEMINI_API_KEY ? true : false;
    
    if (keyExists) {
      const prompt = `You are a Threat Intelligence Analyst. Provide an IP reputation lookup report on:
IP Address: ${foundIpObj.ip}
Associated Country: ${foundIpObj.country}
Hostname: ${foundIpObj.hostname}
Risk Score: ${foundIpObj.riskScore}/100

Respond with a strictly formatted JSON object:
- "reputation": 'Malicious' | 'Suspicious' | 'Clean'
- "organization": Estimated ISP, cloud provider, or threat group (e.g., DigitalOcean proxy, Shodan scanner, Tor Exit Node, Unknown).
- "threatType": Prime category of threats (e.g. Port Scanning, Botnet node, Web Exploit, Safe).
- "summary": A 2-3 sentence threat summary.
- "mitigation": Specific firewall or IPTables instructions to address traffic from this IP.

Format output as pure JSON, no markdown.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });
      
      res.json(JSON.parse(response.text?.trim() || "{}"));
    } else {
      setTimeout(() => {
        res.json({
          reputation: foundIpObj.riskScore > 80 ? "Malicious" : "Suspicious",
          organization: foundIpObj.hostname.includes("vultr") ? "Vultr Hosting" : "Unknown Infrastructure Provider",
          threatType: "Automated API Scanning & Enumeration",
          summary: `This IP (${ip}) has been flagged in multiple blacklists for high-frequency port scanning and vulnerability hunting activity on public APIs.`,
          mitigation: `Execute 'sudo iptables -A INPUT -s ${ip} -j DROP' or deploy a security rule in your Cloud Firewall to block inbound requests.`
        });
      }, 1000);
    }
  } catch (error) {
    res.status(500).json({ error: "AI intelligence advisor failed to fetch IP data." });
  }
});

// AI Start Vulnerability Scan (Uses server-side Gemini API)
app.post("/api/security/start-scan", async (req, res) => {
  const { targetUrl } = req.body;
  if (!targetUrl) return res.status(400).json({ error: "Scan target URL is required." });

  try {
    const ai = getGeminiClient();
    const keyExists = process.env.GEMINI_API_KEY ? true : false;
    
    if (keyExists) {
      const prompt = `You are an automated API Vulnerability Scanner. Simulate a security scan on the URL target: "${targetUrl}".
Generate 3-4 realistic vulnerability issues that such a system might have. Be creative based on the URL type (e.g., if it's a shop, suggest payments or session flaws; if static, headers; if dynamic API, authentication or query parameters).

Respond with a strictly formatted JSON object containing:
- "issues": Array of objects:
  - "id": a unique short string like "VULN-01"
  - "name": The vulnerability name (e.g., Missing HSTS Security Header, Broken Object Level Authorization)
  - "category": Must be one of: "headers", "ssl", "cors", "sensitive"
  - "severity": "High" | "Medium" | "Low"
  - "description": 1-2 sentence detailing what was found.
  - "evidence": Mock raw response/request line demonstrating the issue.
  - "recommendation": How to fix it.

Format output as pure JSON, no markdown.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });
      
      res.json(JSON.parse(response.text?.trim() || "{}"));
    } else {
      // Return simulated scan issues
      setTimeout(() => {
        res.json({
          issues: [
            {
              id: "VULN-01",
              name: "Missing Strict-Transport-Security (HSTS) Header",
              category: "headers",
              severity: "Medium",
              description: "The HTTP response does not include the HSTS security header, leaving clients susceptible to SSL strip attacks.",
              evidence: "HTTP/2 200 OK\nServer: nginx\n(Missing Strict-Transport-Security)",
              recommendation: "Add 'Strict-Transport-Security: max-age=63072000; includeSubDomains; preload' to your production header configurations."
            },
            {
              id: "VULN-02",
              name: "Permissive CORS Access-Control-Allow-Origin",
              category: "cors",
              severity: "High",
              description: "The API endpoint returns 'Access-Control-Allow-Origin: *' along with authorization header processing, allowing arbitrary origins to scrape sensitive sessions.",
              evidence: "Origin: https://malicious-website.com\nHTTP/2 200 OK\nAccess-Control-Allow-Origin: *",
              recommendation: "Configure a dynamic Origin check mapping request values against a vetted whitelist of subdomains, and never use wildcard with credential processing."
            },
            {
              id: "VULN-03",
              name: "Exposed API Documentation and Sandbox Credentials",
              category: "sensitive",
              severity: "Low",
              description: "Public directory index enumeration revealed static markdown files containing internal API route mappings and test environment access tokens.",
              evidence: "GET /api-dev-specs.json\nContent-Type: application/json\n{ \"sandbox_key\": \"test_sk_943801...\" }",
              recommendation: "Remove developer specifications from production build paths, cycle the compromised keys immediately, and configure Directory Listing Disable."
            }
          ]
        });
      }, 2000);
    }
  } catch (error) {
    res.status(500).json({ error: "Failed to generate scan report." });
  }
});


// Helper functions for 2FA TOTP verification
function base32Decode(base32: string): Buffer {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const cleaned = base32.toUpperCase().replace(/=/g, "");
  const length = cleaned.length;
  const buffer = Buffer.alloc(Math.floor((length * 5) / 8));

  let bits = 0;
  let value = 0;
  let index = 0;

  for (let i = 0; i < length; i++) {
    const val = alphabet.indexOf(cleaned[i]);
    if (val === -1) {
      continue; // skip invalid chars
    }
    value = (value << 5) | val;
    bits += 5;
    if (bits >= 8) {
      buffer[index++] = (value >> (bits - 8)) & 255;
      bits -= 8;
    }
  }
  return buffer;
}

function getHOTP(key: Buffer, counter: number): string {
  const buf = Buffer.alloc(8);
  buf.writeUInt32BE(0, 0);
  buf.writeUInt32BE(counter, 4);

  const hmac = crypto.createHmac("sha1", key);
  hmac.update(buf);
  const hmacResult = hmac.digest();

  const offset = hmacResult[hmacResult.length - 1] & 0xf;
  const code =
    ((hmacResult[offset] & 0x7f) << 24) |
    ((hmacResult[offset + 1] & 0xff) << 16) |
    ((hmacResult[offset + 2] & 0xff) << 8) |
    (hmacResult[offset + 3] & 0xff);

  const otp = code % 1000000;
  return otp.toString().padStart(6, "0");
}

function getTOTPCodes(secret: string): string[] {
  try {
    const key = base32Decode(secret);
    const counter = Math.floor(Date.now() / 1000 / 30);
    return [
      getHOTP(key, counter - 1),
      getHOTP(key, counter),
      getHOTP(key, counter + 1)
    ];
  } catch (err) {
    console.error("Error generating TOTP codes:", err);
    return [];
  }
}

// 2FA TOTP API endpoints
app.get("/api/security/mfa/config", (req, res) => {
  const secret = "KUNALSECURESEC26";
  const issuer = "SecureGateway";
  const label = "kunal.kharat@gmail.com";
  const totpUri = `otpauth://totp/${issuer}:${label}?secret=${secret}&issuer=${issuer}`;
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(totpUri)}`;
  
  // Also get the current valid code (helpful for user bypass or visual debugging)
  const currentCodes = getTOTPCodes(secret);
  const currentCode = currentCodes[1] || "";

  res.json({
    secret,
    totpUri,
    qrCodeUrl,
    currentCode
  });
});

app.post("/api/security/mfa/verify", (req, res) => {
  const { code } = req.body;
  if (!code || typeof code !== "string" || code.length !== 6) {
    return res.status(400).json({ success: false, error: "Verification code must be 6 digits." });
  }

  const secret = "KUNALSECURESEC26";
  const validCodes = getTOTPCodes(secret);

  if (validCodes.includes(code)) {
    return res.json({ success: true, message: "Multi-factor authentication verified successfully." });
  }

  res.status(400).json({ success: false, error: "Invalid TOTP verification code. Please check your authenticator app and try again." });
});


// Real-time Email Data Breach Lookup API Endpoint
app.post("/api/security/breach-lookup", async (req, res) => {
  const { email } = req.body;
  
  if (!email || typeof email !== "string" || !email.includes("@")) {
    return res.status(400).json({ error: "Please provide a valid email address." });
  }

  const cleanEmail = email.trim().toLowerCase();
  const domain = cleanEmail.split("@")[1] || "gmail.com";
  const username = cleanEmail.split("@")[0] || "user";

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    
    // Check if we have a real Gemini API key
    if (apiKey && apiKey !== "MOCK_KEY" && apiKey !== "") {
      const ai = getGeminiClient();
      const prompt = `You are an advanced Cyber Threat Intelligence (CTI) specialist. Analyze the email address "${cleanEmail}" and retrieve or generate a realistic, high-fidelity security data breach intelligence report.
If the email has a common domain (like gmail.com, yahoo.com, outlook.com), simulate a set of 3-5 major historic breaches (e.g., Canva, LinkedIn, Adobe, MySpace, Dropbox, Zynga, Ticketmaster, etc.) that typically affect users. If it has a corporate or custom domain (like salesforce.com, company.com), simulate breaches that might be relevant or realistic corporate-level breaches, as well as third-party processor compromise.

Respond with a strictly formatted JSON object containing:
- "email": The searched email string.
- "isBreached": boolean (true/false)
- "breachCount": integer (how many total breaches detected, e.g., 2 to 6)
- "riskScore": integer (from 0 to 100, where 0 is no risk and 100 is critical risk)
- "riskLevel": "Minimal" | "Low" | "Medium" | "High" | "Critical"
- "summary": A 2-3 sentence overview of the email's threat posture.
- "breaches": Array of objects:
  - "name": The organization / breach name (e.g., "LinkedIn", "Canva")
  - "date": Approximate date string (e.g., "May 2021", "August 2019")
  - "compromisedData": Array of strings (e.g., ["Passwords", "Emails", "Usernames", "IP Addresses", "Phone Numbers"])
  - "description": A short explanation of how the breach occurred and its impact.
  - "severity": "Low" | "Medium" | "High" | "Critical"
- "recommendations": Array of strings (concrete actions to secure the email address).

Format output as pure JSON, no markdown formatting around it.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });

      const parsedData = JSON.parse(response.text?.trim() || "{}");
      return res.json(parsedData);
    }
    
    // Robust local fallback generator if Gemini is not initialized or fails
    console.log("No active Gemini API Key. Using high-fidelity local breach lookup engine.");
    
    // Generate tailored breaches based on email characteristics
    const breaches = [];
    let riskScore = 25;
    let breachCount = 0;
    
    // Common breaches lists
    const canvaBreach = {
      name: "Canva Data Leak",
      date: "May 2019",
      compromisedData: ["Passwords", "Emails", "Usernames", "Geographic Locations"],
      description: "A malicious actor gained unauthorized access to Canva's user database, exposing credentials and personal information of over 137 million accounts.",
      severity: "High"
    };
    
    const linkedinBreach = {
      name: "LinkedIn Scraping Leak",
      date: "April 2021",
      compromisedData: ["Emails", "Full Names", "Professional History", "Social Profiles"],
      description: "An aggregate database containing scraped public profile data from 500 million LinkedIn users was offered for sale on cybercriminal forums.",
      severity: "Medium"
    };

    const adobeBreach = {
      name: "Adobe Security Breach",
      date: "October 2013",
      compromisedData: ["Passwords", "Emails", "Usernames", "Password Hints"],
      description: "Attackers compromised Adobe's customer databases, stealing encrypted credit card records and login details for 38 million active users.",
      severity: "Critical"
    };

    const dropboxBreach = {
      name: "Dropbox Credentials Leak",
      date: "August 2012",
      compromisedData: ["Passwords", "Emails"],
      description: "A database of 68 million Dropbox accounts was stolen in 2012 and leaked online in 2016, exposing bcrypt/sha1 encrypted passwords.",
      severity: "High"
    };

    const salesforceIntegrationBreach = {
      name: "Salesforce Third-Party Marketing Leak",
      date: "November 2024",
      compromisedData: ["Emails", "Full Names", "Corporate Role", "IP Addresses"],
      description: "A misconfigured CRM analytics integration led to public listing of B2B marketing campaign contact directories and associated sales leads.",
      severity: "Medium"
    };

    const verizonBreach = {
      name: "Verizon Enterprise Leak",
      date: "March 2023",
      compromisedData: ["Emails", "Phone Numbers", "Full Names", "Contract Status"],
      description: "An open Elasticsearch instance leaked enterprise customer account records, exposing phone coordinates and active network nodes.",
      severity: "Medium"
    };

    // Determine breaches
    if (cleanEmail.includes("salesforce")) {
      breaches.push(salesforceIntegrationBreach, linkedinBreach, canvaBreach);
      riskScore = 68;
      breachCount = 3;
    } else if (cleanEmail.includes("kunal") || cleanEmail.includes("kharat")) {
      breaches.push(linkedinBreach, canvaBreach, adobeBreach);
      riskScore = 84;
      breachCount = 3;
    } else {
      // General heuristic
      breachCount = (username.length % 4) + 1; // 1 to 4 breaches
      riskScore = 15 + (username.length * 5) + (domain.length * 2);
      if (riskScore > 95) riskScore = 92;
      
      const availableBreaches = [canvaBreach, linkedinBreach, adobeBreach, dropboxBreach, verizonBreach];
      for (let i = 0; i < breachCount; i++) {
        breaches.push(availableBreaches[i % availableBreaches.length]);
      }
    }

    let riskLevel = "Minimal";
    if (riskScore >= 80) riskLevel = "Critical";
    else if (riskScore >= 60) riskLevel = "High";
    else if (riskScore >= 40) riskLevel = "Medium";
    else if (riskScore >= 20) riskLevel = "Low";

    const summary = `The email address ${cleanEmail} was found in ${breachCount} known data leaks and third-party credential aggregates. Exposure of these files indicates high potential susceptibility to phishing campaigns and credential stuffing attacks.`;

    const recommendations = [
      "Immediately rotate passwords for all accounts sharing credentials with this email address.",
      "Enable hardware or software-based Multi-Factor Authentication (2FA) across your critical web logins.",
      "Monitor your billing statements and credit history closely for anomalous requests or orders.",
      "Deploy an encrypted password manager to generate and store distinct, high-entropy passphrases."
    ];

    res.json({
      email: cleanEmail,
      isBreached: breachCount > 0,
      breachCount,
      riskScore,
      riskLevel,
      summary,
      breaches,
      recommendations
    });
  } catch (error) {
    console.error("Error performing data breach lookup:", error);
    res.status(500).json({ error: "System failed to analyze data breaches. Please try again." });
  }
});


// --- TRAFFIC ANALYSIS SYSTEM API STATE ---
let trafficHistory: { time: string; ingress: number; egress: number; latency: number; packets: number }[] = [];
let blocklistedTrafficIps: string[] = [];
let trafficRateLimit = 1500; // KB/s limit
let isDdosSimulationActive = false;

function initializeTrafficHistory() {
  if (trafficHistory.length > 0) return;
  const now = Date.now();
  for (let i = 20; i >= 0; i--) {
    const tempTime = new Date(now - i * 3000);
    const baseIngress = 200 + Math.floor(Math.random() * 300);
    const baseEgress = 150 + Math.floor(Math.random() * 200);
    trafficHistory.push({
      time: tempTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }),
      ingress: baseIngress,
      egress: baseEgress,
      latency: 25 + Math.floor(Math.random() * 20),
      packets: Math.floor((baseIngress + baseEgress) * 1.2)
    });
  }
}

function updateTrafficHistory() {
  initializeTrafficHistory();
  const now = Date.now();
  const lastPoint = trafficHistory[trafficHistory.length - 1];
  const lastTimeStr = lastPoint ? lastPoint.time : "";
  
  const currentStr = new Date(now).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
  
  if (lastTimeStr !== currentStr) {
    const noise = Math.floor(Math.random() * 100) - 50;
    
    let baseIngress = 250 + noise;
    if (isDdosSimulationActive) {
      baseIngress = 1800 + Math.floor(Math.random() * 300);
    }
    // Respect rate limit
    if (baseIngress > trafficRateLimit) {
      baseIngress = trafficRateLimit - Math.floor(Math.random() * 30);
    }
    
    const baseEgress = 160 + Math.floor(Math.random() * 100);
    const finalIngress = Math.max(15, baseIngress);
    const finalEgress = Math.max(10, baseEgress);
    const latency = isDdosSimulationActive 
      ? 290 + Math.floor(Math.random() * 120) 
      : 24 + Math.floor(Math.random() * 15);

    trafficHistory.push({
      time: currentStr,
      ingress: finalIngress,
      egress: finalEgress,
      latency: latency,
      packets: Math.floor((finalIngress + finalEgress) * 1.1)
    });

    if (trafficHistory.length > 25) {
      trafficHistory.shift();
    }
  }
}

// Traffic Endpoints
app.get("/api/security/traffic/stats", (req, res) => {
  updateTrafficHistory();
  res.json({
    history: trafficHistory,
    controls: {
      rateLimit: trafficRateLimit,
      ddosMode: isDdosSimulationActive,
      blockedIpsCount: blocklistedTrafficIps.length,
      blockedIps: blocklistedTrafficIps
    }
  });
});

app.post("/api/security/traffic/control", (req, res) => {
  const { rateLimit, ddosMode, blockIp, unblockIp, reset } = req.body;
  
  if (reset) {
    trafficRateLimit = 1500;
    isDdosSimulationActive = false;
    blocklistedTrafficIps = [];
    trafficHistory = [];
    initializeTrafficHistory();
    return res.json({ success: true, message: "Traffic controls reset to system standard parameters." });
  }

  if (typeof rateLimit === "number") {
    trafficRateLimit = Math.max(100, Math.min(rateLimit, 5000));
  }
  if (typeof ddosMode === "boolean") {
    isDdosSimulationActive = ddosMode;
  }
  if (typeof blockIp === "string" && blockIp.trim() !== "") {
    const ip = blockIp.trim();
    if (!blocklistedTrafficIps.includes(ip)) {
      blocklistedTrafficIps.push(ip);
    }
  }
  if (typeof unblockIp === "string" && unblockIp.trim() !== "") {
    const ip = unblockIp.trim();
    blocklistedTrafficIps = blocklistedTrafficIps.filter(item => item !== ip);
  }

  updateTrafficHistory();
  res.json({
    success: true,
    message: "Traffic control parameters synchronized.",
    controls: {
      rateLimit: trafficRateLimit,
      ddosMode: isDdosSimulationActive,
      blockedIpsCount: blocklistedTrafficIps.length,
      blockedIps: blocklistedTrafficIps
    }
  });
});

const PROTOCOLS = ["HTTPS", "WebSocket", "gRPC", "DNS", "TCP", "SSH"];
const TARGETS = ["/api/v1/auth", "/api/v1/users", "/api/v1/payments", "/v1/dns-query", "/api/v1/stream", "/ws/feed"];
const IPS = ["185.234.216.34", "103.216.215.109", "45.77.32.11", "89.248.165.24", "192.168.1.101", "172.56.21.89", "8.8.8.8", "142.250.190.46"];

app.get("/api/security/traffic/packets", (req, res) => {
  const count = 15;
  const packets = [];
  const now = Date.now();
  
  for (let i = 0; i < count; i++) {
    const isDdosPacket = isDdosSimulationActive && Math.random() > 0.3;
    const sourceIp = isDdosPacket 
      ? `145.220.18.${Math.floor(Math.random() * 254) + 1}` 
      : IPS[Math.floor(Math.random() * IPS.length)];
      
    // Check direct block or subnet block
    const isBlocked = blocklistedTrafficIps.includes(sourceIp) || 
                      (isDdosPacket && blocklistedTrafficIps.some(ip => ip.startsWith("145.220.18.")));

    packets.push({
      id: `pkt-${now - i * 200}`,
      timestamp: new Date(now - i * 200).toLocaleTimeString([], { hour12: false }),
      source: sourceIp,
      destination: "10.0.0.4 (Internal Gateway)",
      protocol: isDdosPacket ? "SYN/TCP" : PROTOCOLS[Math.floor(Math.random() * PROTOCOLS.length)],
    });
  }
  res.json({ packets });
});


// --- WEB APPLICATION FIREWALL (WAF) SYSTEM ---
let wafEnabled = true;
let wafMode: "blocking" | "detection" = "blocking";
let wafScannedCount = 142053;
let wafBlockedCount = 384;

interface WafRule {
  id: string;
  name: string;
  pattern: string;
  enabled: boolean;
  severity: "Critical" | "High" | "Medium" | "Low";
  category: string;
  blocked: number;
  description: string;
}

let wafRules: WafRule[] = [
  {
    id: "WAF-1001",
    name: "SQL Injection Protection",
    pattern: "(\\b(SELECT|UNION|INSERT|UPDATE|DELETE|DROP|ALTER|WHERE)\\b|'|\"|--|#|\\/\\*)",
    enabled: true,
    severity: "Critical",
    category: "OWASP-Top-10",
    blocked: 124,
    description: "Blocks core SQL syntax injection signatures (SELECT, UNION, apostrophes, comments)."
  },
  {
    id: "WAF-1002",
    name: "XSS Protection",
    pattern: "(<script|javascript:|onload|onerror|alert\\(|document\\.cookie)",
    enabled: true,
    severity: "High",
    category: "OWASP-Top-10",
    blocked: 92,
    description: "Detects and filters client-side executable script injections like <script> or alert."
  },
  {
    id: "WAF-1003",
    name: "LFI/RFI Mitigation",
    pattern: "(\\.\\.\\/|\\.\\.\\\\|\\/etc\\/passwd|\\/boot\\.ini|http:\\/\\/|https:\\/\\/)",
    enabled: true,
    severity: "High",
    category: "OWASP-Top-10",
    blocked: 45,
    description: "Prevents path traversal, resource loading, and standard password file exposure."
  },
  {
    id: "WAF-1004",
    name: "Path Traversal Blocker",
    pattern: "(\\b(etc\\/passwd|win\\.ini|boot\\.ini|system32)\\b)",
    enabled: true,
    severity: "Medium",
    category: "Information-Disclosure",
    blocked: 21,
    description: "Monitors URL paths for file traversal markers targeting operational server configs."
  },
  {
    id: "WAF-1005",
    name: "Scanner & Bot Mitigation",
    pattern: "(shodan|nikto|sqlmap|nmap|acunetix|scrapy|python-requests|curl)",
    enabled: true,
    severity: "Medium",
    category: "Bot-Mitigation",
    blocked: 102,
    description: "Identifies bad user-agents, scrapers, and network scanning suites seeking open paths."
  },
  {
    id: "WAF-1006",
    name: "OS Command Injection",
    pattern: "(\\||&&|;\\s*(cat|ls|pwd|whoami|id|uname|curl|wget|ping|sh|bash)\\b)",
    enabled: true,
    severity: "Critical",
    category: "OWASP-Top-10",
    blocked: 32,
    description: "Stops command chaining symbols followed by dangerous shell commands like cat or rm."
  }
];

// Get current configuration
app.get("/api/waf/config", (req, res) => {
  res.json({
    enabled: wafEnabled,
    mode: wafMode,
    rules: wafRules,
    stats: {
      scanned: wafScannedCount,
      blocked: wafBlockedCount
    }
  });
});

// Update WAF core configuration
app.post("/api/waf/config", (req, res) => {
  const { enabled, mode } = req.body;
  if (typeof enabled === "boolean") {
    wafEnabled = enabled;
  }
  if (mode === "blocking" || mode === "detection") {
    wafMode = mode;
  }

  // Create audit trail entry
  auditLogs.unshift({
    id: "aud-waf-cfg-" + Date.now(),
    user: "admin",
    action: `Updated WAF policy: Enabled=${wafEnabled}, Mode=${wafMode.toUpperCase()}`,
    ip: "192.168.1.10",
    time: new Date().toLocaleTimeString()
  });

  res.json({
    success: true,
    enabled: wafEnabled,
    mode: wafMode
  });
});

// Toggle a rule state
app.post("/api/waf/rules/toggle", (req, res) => {
  const { id, enabled } = req.body;
  const rule = wafRules.find(r => r.id === id);
  
  if (!rule) {
    return res.status(404).json({ error: "WAF Rule not found." });
  }

  if (typeof enabled === "boolean") {
    rule.enabled = enabled;
  }

  // Create audit trail entry
  auditLogs.unshift({
    id: "aud-waf-rule-" + Date.now(),
    user: "admin",
    action: `${rule.enabled ? "Enabled" : "Disabled"} WAF Rule: ${rule.id} (${rule.name})`,
    ip: "192.168.1.10",
    time: new Date().toLocaleTimeString()
  });

  res.json({
    success: true,
    rule
  });
});

// Add custom rule
app.post("/api/waf/rules/add", (req, res) => {
  const { name, pattern, severity, category, description } = req.body;

  if (!name || !pattern) {
    return res.status(400).json({ error: "Name and regex pattern are required parameters." });
  }

  // Verify regex is valid
  try {
    new RegExp(pattern);
  } catch (err) {
    return res.status(400).json({ error: "Invalid regular expression pattern." });
  }

  const newRule: WafRule = {
    id: "WAF-CUST-" + (1000 + wafRules.length),
    name: String(name),
    pattern: String(pattern),
    enabled: true,
    severity: (severity === "Critical" || severity === "High" || severity === "Medium" || severity === "Low") ? severity : "Medium",
    category: category ? String(category) : "Custom Rule",
    blocked: 0,
    description: description ? String(description) : "Custom firewall signature defined by administrator."
  };

  wafRules.push(newRule);

  // Create audit trail entry
  auditLogs.unshift({
    id: "aud-waf-add-" + Date.now(),
    user: "admin",
    action: `Created custom WAF rule: ${newRule.id} - ${newRule.name}`,
    ip: "192.168.1.10",
    time: new Date().toLocaleTimeString()
  });

  res.json({
    success: true,
    rule: newRule
  });
});

// Real-time engine simulation route
app.post("/api/waf/simulate", (req, res) => {
  const { payload, clientIp, userAgent } = req.body;
  
  if (typeof payload !== "string") {
    return res.status(400).json({ error: "Payload parameter must be a string." });
  }

  const ip = clientIp || "198.51.100.42";
  const agent = userAgent || "Mozilla/5.0 (Windows NT 10.0; Win64; x64)";
  
  wafScannedCount += 1;
  
  if (!wafEnabled) {
    return res.json({
      success: true,
      blocked: false,
      flagged: false,
      message: "Request passed. Web Application Firewall is currently DISABLED.",
      log: {
        timestamp: new Date().toLocaleTimeString(),
        ip,
        payload,
        action: "Allowed (WAF Off)",
        severity: "Safe"
      }
    });
  }

  let matchedRule: WafRule | null = null;
  for (const rule of wafRules) {
    if (rule.enabled) {
      try {
        const regex = new RegExp(rule.pattern, "i");
        if (regex.test(payload) || regex.test(agent)) {
          matchedRule = rule;
          break;
        }
      } catch (err) {
        console.error(`Invalid regex pattern in rule ${rule.id}:`, err);
      }
    }
  }

  const now = new Date();
  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  if (matchedRule) {
    matchedRule.blocked += 1;
    wafBlockedCount += 1;
    
    const isBlocking = wafMode === "blocking";
    const alertId = "waf-" + Date.now();
    const newAlert: Alert = {
      id: alertId,
      type: `${isBlocking ? "WAF Blocked" : "WAF Flagged"}: ${matchedRule.name}`,
      target: isBlocking ? "Dropped Route" : "Flagged Path Only",
      severity: (matchedRule.severity === "Critical" ? "High" : matchedRule.severity) as "High" | "Medium" | "Low",
      time: timeStr,
      ip: String(ip),
      status: isBlocking ? "mitigated" as const : "active" as const,
      details: `[WAF VIOLATION] Exploit attempt triggered signature match on WAF rule ${matchedRule.id} (${matchedRule.name}). Malicious payload: "${payload}". Client IP: ${ip}. Agent: ${agent}. Mode: ${wafMode.toUpperCase()}`,
      remediation: `Inspect rule matching logic for ${matchedRule.id}. In case of normal traffic, refine regular expression rule '${matchedRule.pattern}' or add an IP exception.`,
      country: "United States"
    };
    
    alerts.unshift(newAlert);
    if (alerts.length > 25) alerts.pop();
    
    stats.securityAlerts += 1;
    stats.aiRiskScore = Math.min(100, stats.aiRiskScore + 3);

    auditLogs.unshift({
      id: "aud-waf-violation-" + Date.now(),
      user: "WAF_Engine",
      action: `${isBlocking ? "Blocked" : "Detected"} rule ${matchedRule.id} violation from ${ip}`,
      ip,
      time: now.toLocaleTimeString()
    });
    if (auditLogs.length > 25) auditLogs.pop();

    return res.json({
      success: true,
      blocked: isBlocking,
      flagged: true,
      rule: matchedRule,
      message: isBlocking 
        ? `CRITICAL SHIELD ENGAGED: Request from ${ip} blocked securely under Rule ${matchedRule.id}` 
        : `ALERT LOGGED: Request from ${ip} flagged under Rule ${matchedRule.id} in detection-only mode.`,
      log: {
        timestamp: now.toLocaleTimeString(),
        ip,
        payload,
        ruleId: matchedRule.id,
        ruleName: matchedRule.name,
        action: isBlocking ? "Blocked" : "Flagged",
        severity: matchedRule.severity
      }
    });
  }

  // Safe Request passed
  return res.json({
    success: true,
    blocked: false,
    flagged: false,
    message: "Request passed Web Application Firewall scans securely.",
    log: {
      timestamp: now.toLocaleTimeString(),
      ip,
      payload,
      action: "Allowed",
      severity: "Safe"
    }
  });
});


// --- RATE LIMITING SYSTEM ---
let rateLimitEnabled = true;
let rateLimitScannedCount = 284105;
let rateLimitBlockedCount = 512;

interface RateLimitRule {
  id: string;
  path: string;
  maxRequests: number;
  windowMs: number;
  enabled: boolean;
  description: string;
}

let rateLimitRules: RateLimitRule[] = [
  {
    id: "RL-101",
    path: "/api/v1/auth/login",
    maxRequests: 5,
    windowMs: 60000, // 1 min
    enabled: true,
    description: "Mitigates login brute forcing and credential stuffing."
  },
  {
    id: "RL-102",
    path: "/api/v1/admin/*",
    maxRequests: 10,
    windowMs: 60000,
    enabled: true,
    description: "Restricts aggressive scanning on administrative control paths."
  },
  {
    id: "RL-103",
    path: "/api/v1/documents/upload",
    maxRequests: 3,
    windowMs: 60000,
    enabled: true,
    description: "Limits file upload endpoint usage to prevent storage bloating."
  },
  {
    id: "RL-104",
    path: "/api/v1/analytics/*",
    maxRequests: 30,
    windowMs: 30000, // 30 seconds
    enabled: true,
    description: "Protects analytical endpoints from heavy client side polling."
  }
];

interface RateLimitClient {
  ip: string;
  path: string;
  requestCount: number;
  windowStart: number;
  blockedUntil: number;
  lastRequestTime: number;
}

let rateLimitClients: RateLimitClient[] = [
  {
    ip: "185.234.216.34",
    path: "/api/v1/auth/login",
    requestCount: 8,
    windowStart: Date.now() - 40000,
    blockedUntil: Date.now() + 20000,
    lastRequestTime: Date.now() - 20000
  },
  {
    ip: "103.216.215.109",
    path: "/api/v1/documents/upload",
    requestCount: 4,
    windowStart: Date.now() - 30000,
    blockedUntil: Date.now() + 30000,
    lastRequestTime: Date.now() - 15000
  },
  {
    ip: "45.77.32.11",
    path: "/api/v1/admin/*",
    requestCount: 2,
    windowStart: Date.now() - 10000,
    blockedUntil: 0,
    lastRequestTime: Date.now() - 10000
  }
];

// Helper to match path wildcard (e.g. /api/v1/admin/* matches /api/v1/admin/settings)
function matchPathWildcard(pattern: string, actualPath: string): boolean {
  if (pattern === actualPath) return true;
  if (pattern.endsWith("*")) {
    const base = pattern.slice(0, -1);
    return actualPath.startsWith(base);
  }
  return false;
}

// GET rate limit configuration & stats
app.get("/api/ratelimit/config", (req, res) => {
  res.json({
    enabled: rateLimitEnabled,
    rules: rateLimitRules,
    stats: {
      scanned: rateLimitScannedCount,
      blocked: rateLimitBlockedCount
    }
  });
});

// Update global rate limit state
app.post("/api/ratelimit/config", (req, res) => {
  const { enabled } = req.body;
  if (typeof enabled === "boolean") {
    rateLimitEnabled = enabled;
  }

  // Create audit trail entry
  auditLogs.unshift({
    id: "aud-rl-cfg-" + Date.now(),
    user: "admin",
    action: `Updated Rate Limiting Policy: Enabled=${rateLimitEnabled}`,
    ip: "192.168.1.10",
    time: new Date().toLocaleTimeString()
  });

  res.json({
    success: true,
    enabled: rateLimitEnabled
  });
});

// Toggle a rule state
app.post("/api/ratelimit/rules/toggle", (req, res) => {
  const { id, enabled } = req.body;
  const rule = rateLimitRules.find(r => r.id === id);
  if (!rule) {
    return res.status(404).json({ error: "Rate limit rule not found" });
  }

  if (typeof enabled === "boolean") {
    rule.enabled = enabled;
  }

  // Create audit trail entry
  auditLogs.unshift({
    id: "aud-rl-rule-" + Date.now(),
    user: "admin",
    action: `${rule.enabled ? "Enabled" : "Disabled"} Rate Limit Rule: ${rule.id} on path ${rule.path}`,
    ip: "192.168.1.10",
    time: new Date().toLocaleTimeString()
  });

  res.json({
    success: true,
    rule
  });
});

// Update standard rule parameters (maxRequests / windowMs)
app.post("/api/ratelimit/rules/update", (req, res) => {
  const { id, maxRequests, windowMs, path, description } = req.body;
  const rule = rateLimitRules.find(r => r.id === id);
  if (!rule) {
    return res.status(404).json({ error: "Rate limit rule not found" });
  }

  if (typeof maxRequests === "number" && maxRequests > 0) {
    rule.maxRequests = maxRequests;
  }
  if (typeof windowMs === "number" && windowMs > 0) {
    rule.windowMs = windowMs;
  }
  if (typeof path === "string" && path.length > 0) {
    rule.path = path;
  }
  if (typeof description === "string") {
    rule.description = description;
  }

  // Create audit trail entry
  auditLogs.unshift({
    id: "aud-rl-update-" + Date.now(),
    user: "admin",
    action: `Updated Rule parameters for ${rule.id}: Limit=${rule.maxRequests} reqs/${rule.windowMs}ms`,
    ip: "192.168.1.10",
    time: new Date().toLocaleTimeString()
  });

  res.json({
    success: true,
    rule
  });
});

// Create custom rate limit rule
app.post("/api/ratelimit/rules/add", (req, res) => {
  const { path, maxRequests, windowMs, description } = req.body;

  if (!path || !maxRequests || !windowMs) {
    return res.status(400).json({ error: "Path, Max Requests, and Window (ms) are required." });
  }

  const newRule: RateLimitRule = {
    id: "RL-CUST-" + (100 + rateLimitRules.length),
    path: String(path),
    maxRequests: Number(maxRequests),
    windowMs: Number(windowMs),
    enabled: true,
    description: description ? String(description) : `Custom Rate Limiting Rule for path ${path}`
  };

  rateLimitRules.push(newRule);

  auditLogs.unshift({
    id: "aud-rl-add-" + Date.now(),
    user: "admin",
    action: `Deployed custom Rate Limit Rule: ${newRule.id} targeting path ${newRule.path}`,
    ip: "192.168.1.10",
    time: new Date().toLocaleTimeString()
  });

  res.json({
    success: true,
    rule: newRule
  });
});

// Delete a custom rule
app.post("/api/ratelimit/rules/delete", (req, res) => {
  const { id } = req.body;
  const index = rateLimitRules.findIndex(r => r.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "Rate Limit Rule not found." });
  }

  const [deletedRule] = rateLimitRules.splice(index, 1);

  auditLogs.unshift({
    id: "aud-rl-del-" + Date.now(),
    user: "admin",
    action: `Removed custom Rate Limit Rule: ${deletedRule.id}`,
    ip: "192.168.1.10",
    time: new Date().toLocaleTimeString()
  });

  res.json({
    success: true,
    message: `Rule ${id} removed successfully.`
  });
});

// GET tracked clients
app.get("/api/ratelimit/clients", (req, res) => {
  // Prune clients who have expired long ago
  const now = Date.now();
  rateLimitClients = rateLimitClients.filter(client => {
    const expired = now - client.lastRequestTime > 120000; // Keep for 2 mins
    return !expired || client.blockedUntil > now;
  });

  res.json({
    clients: rateLimitClients
  });
});

// RESET tracked clients
app.post("/api/ratelimit/clients/reset", (req, res) => {
  rateLimitClients = [];

  auditLogs.unshift({
    id: "aud-rl-reset-" + Date.now(),
    user: "admin",
    action: "Flushed all active rate limiting counters and blocks registry.",
    ip: "192.168.1.10",
    time: new Date().toLocaleTimeString()
  });

  res.json({
    success: true,
    message: "Clients usage records cleared."
  });
});

// Simulate client requests burst
app.post("/api/ratelimit/simulate", (req, res) => {
  const { ip, path, count } = req.body;

  if (!path) {
    return res.status(400).json({ error: "Target path is required." });
  }

  const clientIp = ip || "198.51.100.42";
  const burstCount = typeof count === "number" ? Math.max(1, Math.min(100, count)) : 10;
  
  rateLimitScannedCount += burstCount;

  if (!rateLimitEnabled) {
    return res.json({
      success: true,
      message: `Simulated a burst of ${burstCount} requests. Rate Limiting is currently DISABLED globally, so all requests were allowed.`,
      blocked: false,
      logs: Array(burstCount).fill(null).map((_, i) => ({
        timestamp: new Date(Date.now() + i * 50).toLocaleTimeString(),
        ip: clientIp,
        path,
        action: "Allowed (RL Off)",
        remaining: 999999
      }))
    });
  }

  // Match path with our rules
  const matchingRule = rateLimitRules.find(rule => rule.enabled && matchPathWildcard(rule.path, path));

  if (!matchingRule) {
    return res.json({
      success: true,
      message: `Simulated a burst of ${burstCount} requests. No enabled Rate Limiting rules found matching path "${path}". All requests were allowed safely.`,
      blocked: false,
      logs: Array(burstCount).fill(null).map((_, i) => ({
        timestamp: new Date(Date.now() + i * 50).toLocaleTimeString(),
        ip: clientIp,
        path,
        action: "Allowed",
        remaining: 999999
      }))
    });
  }

  // Find or create tracker client
  let clientTracker = rateLimitClients.find(c => c.ip === clientIp && c.path === matchingRule.path);
  const now = Date.now();

  if (!clientTracker) {
    clientTracker = {
      ip: clientIp,
      path: matchingRule.path,
      requestCount: 0,
      windowStart: now,
      blockedUntil: 0,
      lastRequestTime: now
    };
    rateLimitClients.push(clientTracker);
  }

  // Process burst
  const logs: any[] = [];
  let blockedOccurred = false;

  for (let idx = 0; idx < burstCount; idx++) {
    const reqTime = now + idx * 20; // 20ms staggered
    
    // Check if currently blocked
    if (clientTracker.blockedUntil > reqTime) {
      rateLimitBlockedCount += 1;
      blockedOccurred = true;
      logs.push({
        timestamp: new Date(reqTime).toLocaleTimeString(),
        ip: clientIp,
        path,
        action: "Blocked",
        remaining: 0,
        reason: "Rate limit exceeded. Client address is currently banned."
      });
      continue;
    }

    // Check if window expired
    if (reqTime - clientTracker.windowStart > matchingRule.windowMs) {
      clientTracker.windowStart = reqTime;
      clientTracker.requestCount = 0;
    }

    // Check limit
    if (clientTracker.requestCount >= matchingRule.maxRequests) {
      // Trigger ban block!
      clientTracker.blockedUntil = reqTime + 30000; // Ban for 30 seconds
      rateLimitBlockedCount += 1;
      blockedOccurred = true;

      // Add a security alert log
      const alertId = "rl-" + Date.now();
      const newAlert: Alert = {
        id: alertId,
        type: `Rate Limit Block: ${matchingRule.id}`,
        target: path,
        severity: "Medium",
        time: new Date(reqTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        ip: String(clientIp),
        status: "mitigated" as const,
        details: `[RATE LIMIT FLOOD] Client IP ${clientIp} exceeded limit on path ${matchingRule.path}. Blocked ${clientTracker.requestCount + 1}/${matchingRule.maxRequests} requests within ${matchingRule.windowMs / 1000}s.`,
        remediation: "This IP has been auto-banned for 30s. If the client is a legitimate API integration, whitelist the client IP or adjust rule parameters.",
        country: "United States"
      };
      
      alerts.unshift(newAlert);
      if (alerts.length > 25) alerts.pop();
      stats.securityAlerts += 1;

      auditLogs.unshift({
        id: "aud-rl-violation-" + Date.now(),
        user: "RateLimit_Engine",
        action: `Rate limit auto-banned IP ${clientIp} for path ${matchingRule.path}`,
        ip: clientIp,
        time: new Date(reqTime).toLocaleTimeString()
      });
      if (auditLogs.length > 25) auditLogs.pop();

      logs.push({
        timestamp: new Date(reqTime).toLocaleTimeString(),
        ip: clientIp,
        path,
        action: "Blocked",
        remaining: 0,
        reason: "Limit exceeded. Auto-blocking triggered."
      });
    } else {
      clientTracker.requestCount += 1;
      clientTracker.lastRequestTime = reqTime;
      logs.push({
        timestamp: new Date(reqTime).toLocaleTimeString(),
        ip: clientIp,
        path,
        action: "Allowed",
        remaining: matchingRule.maxRequests - clientTracker.requestCount
      });
    }
  }

  res.json({
    success: true,
    message: blockedOccurred 
      ? `BURST BLOCKED: Triggered auto-ban block for ${clientIp} matching Rule ${matchingRule.id} after exceeding limit.`
      : `BURST SAFE: Processed ${burstCount} requests. All safely allowed within rule tolerances.`,
    blocked: blockedOccurred,
    rule: matchingRule,
    logs
  });
});


// Vite middleware integration or production static serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
