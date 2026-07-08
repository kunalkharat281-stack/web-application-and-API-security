import React, { useState, useEffect } from "react";
import { 
  ShieldCheck, 
  ShieldAlert, 
  Settings, 
  RefreshCw, 
  Lock, 
  Eye, 
  Server, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  FileText, 
  Activity, 
  KeyRound, 
  Shield, 
  Fingerprint, 
  Cpu, 
  Globe, 
  Zap,
  Info,
  ChevronRight
} from "lucide-react";

interface SecurityControl {
  id: string;
  name: string;
  category: "authentication" | "network" | "api" | "system";
  description: string;
  impactValue: number;
  enabled: boolean;
}

export default function SecurityHealthView() {
  const [controls, setControls] = useState<SecurityControl[]>([
    {
      id: "mfa",
      name: "Enforce Multi-Factor Authentication (MFA)",
      category: "authentication",
      description: "Require all administrative accounts to enroll in TOTP or hardware-based MFA.",
      impactValue: 15,
      enabled: true
    },
    {
      id: "password-policy",
      name: "Strict Password Complexity Rules",
      category: "authentication",
      description: "Mandate minimum 12-char length, standard character pool sets, and history checking.",
      impactValue: 10,
      enabled: false
    },
    {
      id: "hsts",
      name: "Force Strict-Transport-Security (HSTS)",
      category: "network",
      description: "Ensure all browser gateways strictly communicate over encrypted TLS channels.",
      impactValue: 10,
      enabled: true
    },
    {
      id: "csp",
      name: "Configure Content Security Policy (CSP)",
      category: "network",
      description: "Restrict script sources and mitigate cross-site scripting (XSS) exploit vectors.",
      impactValue: 15,
      enabled: false
    },
    {
      id: "rate-limiting",
      name: "API Rate Limiting & Throttling",
      category: "api",
      description: "Apply strict IP-based rate limiting of 100 requests per minute across public routes.",
      impactValue: 15,
      enabled: true
    },
    {
      id: "geo-blocking",
      name: "Geo-blocking & Threat Intel IP Feed",
      category: "network",
      description: "Block incoming traffic from recognized high-risk autonomous systems and country scopes.",
      impactValue: 12,
      enabled: false
    },
    {
      id: "payload-inspection",
      name: "Deep API Payload Inspection",
      category: "api",
      description: "Analyze HTTP payloads for SQL injection (SQLi) and Remote Code Execution (RCE) patterns.",
      impactValue: 13,
      enabled: false
    },
    {
      id: "dep-scan",
      name: "Automated Software Dependency Auditing",
      category: "system",
      description: "Scan application library trees daily for vulnerabilities listed in CVE/NVD database sets.",
      impactValue: 10,
      enabled: true
    }
  ]);

  const [scanning, setScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState<string[]>([]);
  const [showSummaryReport, setShowSummaryReport] = useState(false);
  const [lastScanTime, setLastScanTime] = useState<string>("Never");

  // Dynamic Score Calculation (Base score of 12 + enabled controls' impactValues)
  const baseScore = 12;
  const currentScore = baseScore + controls.reduce((sum, ctrl) => sum + (ctrl.enabled ? ctrl.impactValue : 0), 0);

  const toggleControl = (id: string) => {
    setControls(prev => prev.map(ctrl => {
      if (ctrl.id === id) {
        return { ...ctrl, enabled: !ctrl.enabled };
      }
      return ctrl;
    }));
  };

  const getHealthStatus = (score: number) => {
    if (score >= 85) return { label: "Excellent Health", color: "text-green-400", bg: "bg-green-500/10", border: "border-green-500/20", progressColor: "bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]" };
    if (score >= 60) return { label: "Moderate Protection", color: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/20", progressColor: "bg-amber-500" };
    return { label: "Critical Vulnerabilities Detected", color: "text-red-400", bg: "bg-red-500/10", border: "border-red-500/20", progressColor: "bg-red-500" };
  };

  const status = getHealthStatus(currentScore);

  const runDiagnostics = async () => {
    setScanning(true);
    setScanProgress([]);
    setShowSummaryReport(false);

    const checkSteps = [
      "Initializing secure diagnostics environment...",
      "Analyzing active authentication rules...",
      "Scanning port bindings & active services...",
      "Evaluating API gateway headers for HSTS and CORS...",
      "Polling public CVE repository updates...",
      "Analyzing cryptographic key strength parameters...",
      "Security audit baseline compilation complete!"
    ];

    for (let i = 0; i < checkSteps.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 450));
      setScanProgress(prev => [...prev, checkSteps[i]]);
    }

    setScanning(false);
    const now = new Date();
    setLastScanTime(now.toLocaleTimeString() + " (" + now.toLocaleDateString() + ")");
    setShowSummaryReport(true);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300" id="security-health-view">
      
      {/* Banner Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-cyber-card border border-cyber-border rounded-xl p-5 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-brand-blue/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="space-y-1 relative z-10">
          <div className="flex items-center gap-2 text-brand-blue">
            <ShieldCheck className="w-5 h-5" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider">HEALTH & ALIGNMENT SYSTEMS</span>
          </div>
          <h2 className="text-lg font-display font-bold text-gray-100">Live Security Health & Posture Score</h2>
          <p className="text-xs text-gray-500">
            Audit your system configuration matrix, calculate protection density, and manage tactical security controls in real-time.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-cyber-dark px-3 py-1.5 rounded-lg border border-cyber-border/80 self-start md:self-auto">
          <Activity className="w-4 h-4 text-green-400 animate-pulse" />
          <span className="text-[10px] font-mono text-gray-400">Postural Metrics: <strong className="text-green-400 font-bold">SYNCHRONIZED</strong></span>
        </div>
      </div>

      {/* Main Grid containing Gauge and Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Card: Health Score Radial Gauge & Diagnostics */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Circular Score Gauge Card */}
          <div className="bg-cyber-card border border-cyber-border rounded-xl p-6 shadow-lg flex flex-col items-center justify-between text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-brand-blue/5 rounded-full blur-2xl pointer-events-none"></div>
            
            <div className="space-y-1 w-full text-left border-b border-cyber-border/40 pb-4 mb-4">
              <span className="text-[10px] font-mono uppercase text-gray-500 tracking-wider">Operational Health Matrix</span>
              <h3 className="text-xs font-bold text-gray-300 uppercase tracking-wider font-mono">Current Posture Score</h3>
            </div>

            {/* Glowing Radial Gauge representation */}
            <div className="relative w-40 h-40 flex items-center justify-center my-4">
              <svg className="absolute inset-0 w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-cyber-border stroke-current"
                  strokeWidth="3"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className={`stroke-current transition-all duration-700 ${
                    currentScore >= 85 ? "text-green-400" : currentScore >= 60 ? "text-amber-400" : "text-red-400"
                  }`}
                  strokeWidth="3"
                  strokeDasharray={`${currentScore}, 100`}
                  strokeLinecap="round"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <div className="flex flex-col items-center justify-center font-mono select-none z-10">
                <span className="text-4xl font-bold font-display text-gray-100">{currentScore}</span>
                <span className="text-[10px] text-gray-500 uppercase tracking-widest mt-0.5">out of 100</span>
              </div>
            </div>

            {/* Status indicators */}
            <div className="space-y-3 w-full">
              <div className={`p-3 rounded-lg border text-center transition-all ${status.bg} ${status.border}`}>
                <div className={`text-xs font-mono font-bold uppercase tracking-wider ${status.color}`}>
                  {status.label}
                </div>
              </div>

              {/* Progress split bar representation */}
              <div className="h-2.5 w-full bg-cyber-dark rounded-full overflow-hidden border border-cyber-border/40 relative">
                <div 
                  className={`h-full transition-all duration-500 ${status.progressColor}`}
                  style={{ width: `${currentScore}%` }}
                ></div>
              </div>

              <div className="flex justify-between items-center text-[10px] font-mono text-gray-500 pt-1">
                <span>Critical (0)</span>
                <span>Warning (60)</span>
                <span>Optimal (100)</span>
              </div>
            </div>
          </div>

          {/* Interactive Diagnostic Baseline Scan */}
          <div className="bg-cyber-card border border-cyber-border rounded-xl p-5 shadow-lg space-y-4">
            <div className="flex items-center justify-between border-b border-cyber-border/40 pb-3">
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-brand-blue" />
                <h4 className="text-xs font-mono font-bold uppercase text-gray-200 tracking-wider">Diagnostics Console</h4>
              </div>
              <span className="text-[9px] font-mono text-gray-500">Last Scan: {lastScanTime}</span>
            </div>

            {scanning ? (
              <div className="space-y-3 animate-pulse">
                <div className="bg-cyber-dark/90 border border-cyber-border rounded-lg p-3 text-left font-mono text-[9px] text-gray-400 space-y-1 max-h-40 overflow-y-auto">
                  {scanProgress.map((line, idx) => (
                    <div key={idx} className="flex items-center gap-1.5 py-0.5">
                      <span className="text-brand-blue">✓</span>
                      <span className="text-gray-300">{line}</span>
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-2 text-xs text-brand-blue font-mono justify-center">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Processing Diagnostic Auditing...</span>
                </div>
              </div>
            ) : showSummaryReport ? (
              <div className="space-y-3.5 animate-in fade-in duration-200">
                <div className="bg-green-500/5 border border-green-500/25 rounded-lg p-3.5 space-y-2 text-xs">
                  <div className="flex items-center gap-2 text-green-400 font-bold font-mono text-[11px]">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>DIAGNOSTICS BASELINE REPORT PASS</span>
                  </div>
                  <p className="text-[11px] text-gray-400 leading-relaxed">
                    Audit complete. Identified {controls.filter(c => !c.enabled).length} unconfigured controls. No active malicious rootkit insertions detected in active memory caches.
                  </p>
                </div>

                <button
                  onClick={runDiagnostics}
                  className="w-full py-2 bg-cyber-dark hover:bg-cyber-border/40 text-gray-300 font-mono text-[10px] uppercase font-bold tracking-wider rounded border border-cyber-border transition cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Re-Run Diagnostics Scan</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3 text-center py-4">
                <p className="text-[11px] text-gray-400 leading-relaxed max-w-xs mx-auto">
                  Trigger an automated on-demand system diagnostic baseline to verify memory checks, port binds, and configuration states.
                </p>
                <button
                  onClick={runDiagnostics}
                  className="w-full py-2 bg-brand-blue hover:bg-brand-blue/80 text-white font-mono text-[10px] uppercase font-bold tracking-wider rounded transition flex items-center justify-center gap-1.5 shadow-md shadow-brand-blue/10 cursor-pointer"
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span>Trigger Diagnostics Scan</span>
                </button>
              </div>
            )}
          </div>

        </div>

        {/* Right Card: Interactive Configuration Matrix */}
        <div className="lg:col-span-7 space-y-6">
          
          <div className="bg-cyber-card border border-cyber-border rounded-xl p-6 shadow-lg space-y-4">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-cyber-border/40 pb-4">
              <div className="space-y-1">
                <h3 className="text-xs font-mono font-bold uppercase text-gray-200 tracking-wider">Tactical Protection Matrix</h3>
                <p className="text-[11px] text-gray-500">Toggle active defenses below. The system Health Score updates in real-time.</p>
              </div>
              
              {/* Reset to baseline button */}
              <button
                onClick={() => setControls(prev => prev.map(c => ({ ...c, enabled: [ "mfa", "hsts", "rate-limiting", "dep-scan" ].includes(c.id) })))}
                className="self-start sm:self-auto text-[9px] font-mono text-gray-500 hover:text-brand-blue border border-cyber-border/60 hover:border-brand-blue/30 bg-cyber-dark/40 px-2.5 py-1 rounded transition cursor-pointer"
              >
                Reset to Standard Baseline
              </button>
            </div>

            {/* Configured Toggles List */}
            <div className="space-y-3">
              {controls.map((ctrl) => (
                <div 
                  key={ctrl.id} 
                  className={`border rounded-xl p-4 transition-all duration-200 flex flex-col md:flex-row md:items-center justify-between gap-4 relative overflow-hidden group ${
                    ctrl.enabled 
                      ? "bg-cyber-dark border-brand-blue/30" 
                      : "bg-cyber-dark/30 border-cyber-border hover:border-cyber-border-highlight"
                  }`}
                >
                  <div className="space-y-1 relative z-10 max-w-md">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`px-2 py-0.5 rounded text-[8px] font-mono font-bold uppercase border ${
                        ctrl.category === "authentication" 
                          ? "bg-purple-500/10 text-purple-400 border-purple-500/20" 
                          : ctrl.category === "network" 
                          ? "bg-blue-500/10 text-blue-400 border-blue-500/20"
                          : ctrl.category === "api"
                          ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                          : "bg-orange-500/10 text-orange-400 border-orange-500/20"
                      }`}>
                        {ctrl.category}
                      </span>
                      <h4 className="text-xs font-bold text-gray-200 group-hover:text-brand-blue transition">
                        {ctrl.name}
                      </h4>
                    </div>
                    <p className="text-[11px] text-gray-400 leading-relaxed">
                      {ctrl.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-3.5 shrink-0 relative z-10">
                    <div className="text-right font-mono text-[10px] hidden md:block">
                      <div className="text-gray-500">Security Weight</div>
                      <div className="text-brand-blue font-bold">+{ctrl.impactValue} pts</div>
                    </div>
                    
                    {/* Toggle Switch */}
                    <button
                      type="button"
                      onClick={() => toggleControl(ctrl.id)}
                      className={`relative inline-flex h-5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        ctrl.enabled ? "bg-brand-blue" : "bg-cyber-border"
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          ctrl.enabled ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                </div>
              ))}
            </div>

          </div>

          {/* Actionable Health Mitigation Checklist */}
          <div className="bg-cyber-card border border-cyber-border rounded-xl p-5 shadow-lg space-y-3.5">
            <div className="flex items-center gap-2 border-b border-cyber-border/40 pb-3">
              <Info className="w-4 h-4 text-brand-blue" />
              <h4 className="text-xs font-mono font-bold uppercase text-gray-200 tracking-wider">Posture Defense Recommendations</h4>
            </div>

            <div className="space-y-2.5 text-xs">
              {controls.filter(c => !c.enabled).length === 0 ? (
                <div className="bg-green-500/5 border border-green-500/20 p-3.5 rounded-lg flex items-center gap-3">
                  <CheckCircle2 className="w-6 h-6 text-green-400 shrink-0 animate-bounce" />
                  <div className="space-y-0.5">
                    <div className="font-bold text-gray-200 text-xs">Perfect Protection Configured!</div>
                    <p className="text-[10px] text-gray-500">All standard baseline security controls are actively hardened. No outstanding recommendations.</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-[11px] text-gray-500">Complete the following tasks by enabling controls to maximize score compliance:</p>
                  <div className="divide-y divide-cyber-border/20">
                    {controls.filter(c => !c.enabled).map((ctrl, index) => (
                      <div key={ctrl.id} className="py-2.5 flex items-center justify-between gap-3 text-xs first:pt-0 last:pb-0">
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                          <span className="text-gray-300 font-medium">{ctrl.name}</span>
                        </div>
                        <button
                          onClick={() => toggleControl(ctrl.id)}
                          className="px-2.5 py-1 text-[9px] font-mono font-bold text-brand-blue hover:text-white border border-brand-blue/30 hover:bg-brand-blue rounded transition cursor-pointer shrink-0"
                        >
                          Harden Now (+{ctrl.impactValue} Pts)
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
