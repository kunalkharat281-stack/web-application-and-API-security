import React, { useState } from "react";
import { 
  Search, 
  Mail, 
  ShieldAlert, 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle, 
  RefreshCw, 
  Lock, 
  Key, 
  Server, 
  Calendar, 
  AlertCircle,
  ExternalLink,
  ChevronRight,
  Info
} from "lucide-react";

interface Breach {
  name: string;
  date: string;
  compromisedData: string[];
  description: string;
  severity: "Low" | "Medium" | "High" | "Critical";
}

interface BreachReport {
  email: string;
  isBreached: boolean;
  breachCount: number;
  riskScore: number;
  riskLevel: string;
  summary: string;
  breaches: Breach[];
  recommendations: string[];
}

export default function BreachLookupView() {
  const [emailInput, setEmailInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingLogs, setLoadingLogs] = useState<string[]>([]);
  const [report, setReport] = useState<BreachReport | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);
  
  // Recommendations completion check states
  const [checkedRecommendations, setCheckedRecommendations] = useState<Record<number, boolean>>({});



  const triggerSearch = async (targetEmail: string) => {
    if (!targetEmail || !targetEmail.includes("@")) {
      setErrorText("Please enter a valid email address containing an '@' symbol.");
      return;
    }

    setLoading(true);
    setErrorText(null);
    setReport(null);
    setCheckedRecommendations({});
    
    // Simulate tactical cyber intelligence search logs for a higher immersion
    const logs = [
      "Initializing secure outbound query route to threat database...",
      "Matching target against 14.8 billion known compromise records...",
      "Resolving credential leak aggregates and paste-bin nodes...",
      "De-obfuscating matched metadata classes..."
    ];

    setLoadingLogs([logs[0]]);

    // Stagger the loading logs
    let currentLogIndex = 0;
    const logInterval = setInterval(() => {
      currentLogIndex++;
      if (currentLogIndex < logs.length) {
        setLoadingLogs(prev => [...prev, logs[currentLogIndex]]);
      } else {
        clearInterval(logInterval);
      }
    }, 450);

    try {
      const response = await fetch("/api/security/breach-lookup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email: targetEmail })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to retrieve threat intelligence.");
      }

      const data = await response.json();
      
      // Artificial slight delay to ensure user can see the search operation running in real-time
      setTimeout(() => {
        setReport(data);
        setLoading(false);
        clearInterval(logInterval);
      }, 1600);

    } catch (err: any) {
      clearInterval(logInterval);
      setLoading(false);
      setErrorText(err.message || "Threat Intelligence Gateway is temporarily offline.");
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    triggerSearch(emailInput);
  };

  const toggleRecommendation = (index: number) => {
    setCheckedRecommendations(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  const getSeverityBadgeColor = (severity: string) => {
    switch (severity) {
      case "Critical":
        return "bg-red-500/10 text-red-400 border-red-500/30";
      case "High":
        return "bg-orange-500/10 text-orange-400 border-orange-500/30";
      case "Medium":
        return "bg-amber-500/10 text-amber-400 border-amber-500/30";
      default:
        return "bg-blue-500/10 text-blue-400 border-blue-500/30";
    }
  };

  const getRiskScoreColor = (score: number) => {
    if (score >= 75) return "text-red-500 stroke-red-500";
    if (score >= 45) return "text-amber-500 stroke-amber-500";
    return "text-green-500 stroke-green-500";
  };

  return (
    <div className="space-y-6" id="breach-lookup-container">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-cyber-card border border-cyber-border rounded-xl p-5 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-brand-blue/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="space-y-1 relative z-10">
          <div className="flex items-center gap-2 text-brand-blue">
            <ShieldAlert className="w-5 h-5" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider">SECURE-GATE Tactical CTI</span>
          </div>
          <h2 className="text-lg font-display font-bold text-gray-100">Email Data Breach Intelligence Lookup</h2>
          <p className="text-xs text-gray-500">
            Audit your electronic mail coordinates against decentralized breach aggregates and leaked credential dictionaries in real-time.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-cyber-dark px-3 py-1.5 rounded-lg border border-cyber-border/80 self-start md:self-auto">
          <Server className="w-4 h-4 text-green-400" />
          <span className="text-[10px] font-mono text-gray-400">Threat Database Node: <strong className="text-green-400">ACTIVE</strong></span>
        </div>
      </div>

      {/* Lookup Input Panel */}
      <div className="bg-cyber-card border border-cyber-border rounded-xl p-6 shadow-lg">
        <form onSubmit={handleFormSubmit} className="space-y-4">
          <label className="block text-xs font-mono font-semibold text-gray-400 uppercase tracking-wider">
            Enter Target Email coordinates
          </label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                type="email"
                required
                placeholder="e.g. username@domain.com"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                disabled={loading}
                className="w-full bg-cyber-dark/80 border border-cyber-border rounded-lg pl-10 pr-4 py-2.5 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue/30 transition font-mono disabled:opacity-60"
                id="breach-email-input"
              />
            </div>
            <button
              type="submit"
              disabled={loading || !emailInput}
              className="bg-brand-blue hover:bg-brand-blue/90 disabled:bg-brand-blue/50 disabled:cursor-not-allowed text-white text-xs font-semibold px-5 py-2.5 rounded-lg transition-all flex items-center gap-2 shadow-lg shadow-brand-blue/20"
              id="breach-submit-button"
            >
              {loading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Search className="w-4 h-4" />
              )}
              <span>{loading ? "Searching..." : "Scan Domain"}</span>
            </button>
          </div>
        </form>


      </div>

      {/* Loading Progress State */}
      {loading && (
        <div className="bg-cyber-card border border-cyber-border rounded-xl p-8 text-center space-y-4 animate-pulse">
          <div className="inline-flex p-3 bg-brand-blue/10 rounded-full text-brand-blue border border-brand-blue/20">
            <RefreshCw className="w-6 h-6 animate-spin" />
          </div>
          <div className="space-y-1">
            <h4 className="text-sm font-semibold text-gray-200">Executing Cryptographic Search Handshake</h4>
            <p className="text-xs text-gray-500 max-w-sm mx-auto">Please stand by while our intelligence agents poll decapped security repositories...</p>
          </div>
          
          {/* Animated terminal lines for maximum sci-fi fidelity */}
          <div className="max-w-md mx-auto bg-cyber-dark/90 border border-cyber-border rounded-lg p-3 text-left font-mono text-[9px] text-gray-400 space-y-1 divide-y divide-cyber-border/20">
            {loadingLogs.map((log, index) => (
              <div key={index} className="pt-1 flex items-start gap-1.5 animate-fade-in">
                <span className="text-brand-blue">✓</span>
                <span className="text-gray-300">{log}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Error Message */}
      {errorText && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h5 className="text-xs font-semibold text-red-400">Search Parameter Exception</h5>
            <p className="text-[11px] text-gray-400">{errorText}</p>
          </div>
        </div>
      )}

      {/* Results Report Display */}
      {report && !loading && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300" id="breach-lookup-results">
          
          {/* Top Summary Banner */}
          <div className={`border rounded-xl p-6 shadow-lg ${
            report.isBreached 
              ? "bg-red-500/10 border-red-500/20" 
              : "bg-green-500/10 border-green-500/20"
          }`}>
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              
              <div className="flex items-start gap-4">
                <div className={`p-3 rounded-xl border ${
                  report.isBreached 
                    ? "bg-red-500/20 text-red-400 border-red-500/30" 
                    : "bg-green-500/20 text-green-400 border-green-500/30"
                }`}>
                  {report.isBreached ? (
                    <AlertTriangle className="w-8 h-8 animate-bounce" />
                  ) : (
                    <ShieldCheck className="w-8 h-8" />
                  )}
                </div>
                
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-gray-400">Target Domain Audit Result:</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold tracking-wide uppercase border ${
                      report.isBreached 
                        ? "bg-red-500/20 text-red-300 border-red-500/40" 
                        : "bg-green-500/20 text-green-300 border-green-500/40"
                    }`}>
                      {report.isBreached ? `🚨 BREACHES DETECTED` : `🔒 SECURE - NO BREACHES FOUND`}
                    </span>
                  </div>
                  <h3 className="text-base font-display font-bold text-gray-100 font-mono select-all">
                    {report.email}
                  </h3>
                  <p className="text-xs text-gray-300 leading-relaxed max-w-xl">
                    {report.summary}
                  </p>
                </div>
              </div>

              {/* Threat Matrix Gauge */}
              <div className="bg-cyber-dark/80 border border-cyber-border rounded-xl p-4 flex items-center gap-4 min-w-[200px] shadow-inner self-stretch md:self-auto justify-center">
                <div className="relative w-16 h-16 shrink-0">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                    <path
                      className="text-cyber-border stroke-current"
                      strokeWidth="3.5"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <path
                      className={`stroke-current transition-all duration-1000 ${getRiskScoreColor(report.riskScore)}`}
                      strokeWidth="3.5"
                      strokeDasharray={`${report.riskScore}, 100`}
                      strokeLinecap="round"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center font-mono">
                    <span className="text-xs font-bold text-gray-200">{report.riskScore}%</span>
                  </div>
                </div>
                <div className="space-y-0.5 text-left">
                  <div className="text-[9px] font-mono uppercase text-gray-500 tracking-wider">Threat Factor</div>
                  <div className={`text-xs font-bold uppercase tracking-wider font-mono ${
                    report.riskScore >= 75 ? "text-red-400" : report.riskScore >= 45 ? "text-amber-400" : "text-green-400"
                  }`}>
                    {report.riskLevel} Risk
                  </div>
                  <div className="text-[9px] font-mono text-gray-400">Score: {report.riskScore}/100</div>
                </div>
              </div>

            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left Column: List of Leaks */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-brand-blue" />
                  <h4 className="text-xs font-mono font-bold uppercase text-gray-300 tracking-wider">Identified Compromised Pools ({report.breachCount})</h4>
                </div>
                <span className="text-[10px] font-mono text-gray-500">Indexed from Security Registries</span>
              </div>

              {report.breaches.length === 0 ? (
                <div className="bg-cyber-card border border-cyber-border rounded-xl p-8 text-center text-gray-500 space-y-2">
                  <ShieldCheck className="w-8 h-8 text-green-500 mx-auto" />
                  <p className="text-xs font-medium text-gray-300">Clean Credentials Scan</p>
                  <p className="text-[11px] text-gray-500 max-w-xs mx-auto">No known database matches found in major aggregate leaks. Keep up the secure practices!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {report.breaches.map((breach, idx) => (
                    <div key={idx} className="bg-cyber-card border border-cyber-border rounded-xl p-5 shadow transition-all hover:border-cyber-border-highlight relative overflow-hidden group">
                      <div className="absolute top-0 left-0 w-1 h-full bg-brand-blue"></div>
                      
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                        <div className="space-y-2">
                          <div className="flex items-center gap-3 flex-wrap">
                            <h5 className="font-display font-bold text-sm text-gray-200 group-hover:text-brand-blue transition">
                              {breach.name}
                            </h5>
                            <span className="inline-flex items-center gap-1.5 text-[10px] font-mono text-gray-500 bg-cyber-dark py-0.5 px-2 rounded border border-cyber-border/40">
                              <Calendar className="w-3 h-3 text-gray-400" />
                              {breach.date}
                            </span>
                            <span className={`px-2 py-0.5 rounded border text-[9px] font-mono font-bold uppercase tracking-wider ${getSeverityBadgeColor(breach.severity)}`}>
                              {breach.severity} Severity
                            </span>
                          </div>

                          <p className="text-xs text-gray-400 leading-relaxed">
                            {breach.description}
                          </p>

                          <div className="space-y-1.5">
                            <div className="text-[9px] font-mono uppercase text-gray-500 tracking-wider">Compromised Information Fields:</div>
                            <div className="flex flex-wrap gap-1.5">
                              {breach.compromisedData.map((field, fIdx) => (
                                <span key={fIdx} className="text-[10px] font-mono bg-red-500/5 text-red-300 border border-red-500/10 rounded px-2 py-0.5 select-none">
                                  {field}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right Column: Dynamic Actionable Recommendations */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-brand-blue" />
                <h4 className="text-xs font-mono font-bold uppercase text-gray-300 tracking-wider">Tactical Mitigation Plan</h4>
              </div>

              <div className="bg-cyber-card border border-cyber-border rounded-xl p-5 shadow-lg space-y-4 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-20 h-20 bg-brand-blue/5 rounded-full blur-2xl pointer-events-none"></div>
                
                <div className="space-y-1 relative z-10">
                  <h5 className="text-xs font-bold text-gray-200">Personalized Mitigation Checklist</h5>
                  <p className="text-[10px] text-gray-500">Execute these commands immediately to protect your network and account identities.</p>
                </div>

                <div className="space-y-3 relative z-10">
                  {report.recommendations.map((rec, idx) => {
                    const isChecked = !!checkedRecommendations[idx];
                    return (
                      <div 
                        key={idx} 
                        onClick={() => toggleRecommendation(idx)}
                        className={`flex gap-3 p-3 rounded-lg border transition-all cursor-pointer select-none items-start ${
                          isChecked 
                            ? "bg-green-500/5 border-green-500/20 opacity-70" 
                            : "bg-cyber-dark/80 border-cyber-border hover:border-brand-blue/40"
                        }`}
                      >
                        <div className={`w-4 h-4 rounded border mt-0.5 flex items-center justify-center shrink-0 transition-all ${
                          isChecked 
                            ? "bg-green-500 border-green-500 text-cyber-dark" 
                            : "border-gray-500 hover:border-gray-400"
                        }`}>
                          {isChecked && <CheckCircle className="w-3.5 h-3.5 stroke-[3] text-white" />}
                        </div>
                        <span className={`text-[11px] leading-relaxed transition ${isChecked ? "line-through text-gray-500" : "text-gray-300"}`}>
                          {rec}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Progress bar of mitigation resolution */}
                <div className="pt-3 border-t border-cyber-border/40 space-y-1.5">
                  <div className="flex justify-between text-[10px] font-mono text-gray-400">
                    <span>Mitigation Progress</span>
                    <span className="text-brand-blue font-bold">
                      {Object.values(checkedRecommendations).filter(Boolean).length} / {report.recommendations.length} Completed
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-cyber-dark rounded-full overflow-hidden border border-cyber-border/40">
                    <div 
                      className="h-full bg-green-500 transition-all duration-300"
                      style={{ 
                        width: `${(Object.values(checkedRecommendations).filter(Boolean).length / report.recommendations.length) * 100}%` 
                      }}
                    ></div>
                  </div>
                </div>

              </div>

              {/* Safe Guard educational card */}
              <div className="bg-brand-blue/5 border border-brand-blue/15 rounded-xl p-4 space-y-2 text-[11px] text-gray-400 leading-relaxed">
                <div className="flex items-center gap-1.5 text-brand-blue font-bold font-mono">
                  <Info className="w-3.5 h-3.5" />
                  <span>WHAT ARE CREDENTIAL AGGREGATES?</span>
                </div>
                <p>
                  Cybercriminals collect passwords from thousands of separate company leaks and bundle them into massive, easily searchable indexes. This enables high-speed, automated "credential stuffing" attacks that lock users out of unrelated websites.
                </p>
              </div>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}
