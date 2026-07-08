import React, { useState } from "react";
import { 
  ShieldAlert, 
  Search, 
  Bot, 
  X, 
  HelpCircle, 
  Terminal, 
  Cpu, 
  AlertOctagon, 
  CheckCircle,
  RefreshCw,
  SlidersHorizontal
} from "lucide-react";
import { Alert } from "../types";
import { getCountryFlag } from "../utils/flags";

interface SecurityLogsViewProps {
  alerts: Alert[];
  onAnalyzeAlert: (alert: Alert) => void;
  analyzingAlert: Alert | null;
  analysisResult: any;
  setAnalyzingAlert: (alert: Alert | null) => void;
  setAnalysisResult: (result: any) => void;
  onRefreshAlerts?: () => void;
}

export default function SecurityLogsView({
  alerts,
  onAnalyzeAlert,
  analyzingAlert,
  analysisResult,
  setAnalyzingAlert,
  setAnalysisResult,
  onRefreshAlerts
}: SecurityLogsViewProps) {
  const [filterQuery, setFilterQuery] = useState("");
  const [severityFilter, setSeverityFilter] = useState<"All" | "High" | "Medium">("All");
  const [customLogText, setCustomLogText] = useState("");
  const [customAnalyzing, setCustomAnalyzing] = useState(false);

  // Geo-Risk Login Simulator State
  const [simulationProfile, setSimulationProfile] = useState("185.234.216.34|Russia");
  const [simulatingGeo, setSimulatingGeo] = useState(false);
  const [simulationStatus, setSimulationStatus] = useState("");

  const handleSimulateGeoLogin = async () => {
    const [ip, country] = simulationProfile.split("|");
    setSimulatingGeo(true);
    setSimulationStatus("Transmitting simulated payload credentials...");
    try {
      const response = await fetch("/api/security/simulate-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ip, country })
      });
      const data = await response.json();
      if (data.success) {
        setSimulationStatus(`Alert triggered! Severity: ${data.alert.severity}`);
        if (onRefreshAlerts) {
          onRefreshAlerts();
        }
      } else {
        setSimulationStatus("Simulation rejected by server-side firewall.");
      }
    } catch (err) {
      setSimulationStatus("Network timed out. Try again.");
    } finally {
      setSimulatingGeo(false);
    }
  };

  const handleCustomLogAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customLogText.trim()) return;

    setCustomAnalyzing(true);
    setAnalyzingAlert({
      id: "custom",
      type: "Custom Log Analysis",
      target: "Manual Input",
      severity: "High",
      time: "Now",
      ip: "Provided IP",
      status: "active",
      details: customLogText,
      remediation: "N/A"
    });

    try {
      const response = await fetch("/api/security/analyze-log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customLog: customLogText })
      });
      const data = await response.json();
      setAnalysisResult(data);
    } catch (err) {
      setAnalysisResult({
        executiveSummary: "Analysis failed to reach the intelligence engine.",
        technicalAnalysis: "Please check if your network server or GEMINI_API_KEY is configured.",
        potentialImpact: ["Uninspected threat vector exposure."],
        remediationSteps: ["Manually review source packets."],
        aiThreatRating: 50
      });
    } finally {
      setCustomAnalyzing(false);
    }
  };

  const filteredAlerts = alerts.filter(a => {
    const matchesQuery = 
      a.type.toLowerCase().includes(filterQuery.toLowerCase()) ||
      a.target.toLowerCase().includes(filterQuery.toLowerCase()) ||
      a.ip.includes(filterQuery) ||
      (a.country && a.country.toLowerCase().includes(filterQuery.toLowerCase()));
    
    const matchesSeverity = severityFilter === "All" || a.severity === severityFilter;

    return matchesQuery && matchesSeverity;
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 relative">
      
      {/* Left Area: Security Logs Feed */}
      <div className="lg:col-span-8 bg-cyber-card border border-cyber-border rounded-xl p-5 shadow-lg flex flex-col justify-between">
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-sm font-semibold text-gray-200">WAF & System Security Event Logs</h2>
              <p className="text-xs text-gray-500">Live monitoring stream. Click "Analyze with AI" to inspect packets.</p>
            </div>

            {/* Filtering tools */}
            <div className="flex items-center gap-3">
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500 pointer-events-none">
                  <Search className="w-3.5 h-3.5" />
                </span>
                <input
                  type="text"
                  value={filterQuery}
                  onChange={(e) => setFilterQuery(e.target.value)}
                  placeholder="Filter logs..."
                  className="bg-cyber-dark border border-cyber-border rounded-lg pl-9 pr-3 py-1.5 text-xs text-gray-200 placeholder-gray-500 focus:outline-none"
                />
              </div>

              <select
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value as any)}
                className="bg-cyber-dark border border-cyber-border rounded-lg px-2.5 py-1.5 text-xs text-gray-400 focus:outline-none"
              >
                <option value="All">All Severity</option>
                <option value="High">High Only</option>
                <option value="Medium">Medium Only</option>
              </select>
            </div>
          </div>

          <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
            {filteredAlerts.map((alert) => (
              <div 
                key={alert.id}
                className="p-3 border border-cyber-border/80 hover:border-brand-blue/30 bg-cyber-dark/20 rounded-xl transition flex items-center justify-between gap-4"
              >
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    {alert.country && (
                      <span className="text-sm select-none shrink-0" title={alert.country}>
                        {getCountryFlag(alert.country)}
                      </span>
                    )}
                    <span className="font-semibold text-gray-200 text-xs truncate">{alert.type}</span>
                    <span className={`px-1.5 py-0.5 rounded text-[8px] font-mono font-bold ${
                      alert.severity === "High" ? "bg-red-500/10 text-red-400 border border-red-500/20" : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                    }`}>
                      {alert.severity}
                    </span>
                    <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded ${
                      alert.status === "mitigated" 
                        ? "bg-green-500/10 text-green-400 border border-green-500/20" 
                        : "bg-red-500/10 text-red-400 animate-pulse border border-red-500/20"
                    }`}>
                      {alert.status === "mitigated" ? "MITIGATED" : "ACTIVE"}
                    </span>
                  </div>

                  <p className="text-[11px] text-gray-400 leading-relaxed max-w-2xl">
                    {alert.details}
                  </p>

                  <div className="flex items-center gap-4 text-[10px] text-gray-500 font-mono">
                    <div>Route: <span className="text-gray-400">{alert.target}</span></div>
                    <div>Source: <span className="text-brand-blue hover:underline cursor-pointer">{alert.ip}</span>{alert.country && <span className="text-gray-400 ml-1">({alert.country})</span>}</div>
                    <div>Time: <span className="text-gray-400">{alert.time}</span></div>
                  </div>
                </div>

                <button
                  onClick={() => onAnalyzeAlert(alert)}
                  className="px-3 py-1.5 bg-brand-blue/10 border border-brand-blue/30 text-brand-blue hover:bg-brand-blue hover:text-white rounded-lg text-[10px] font-mono font-semibold transition flex items-center gap-1 cursor-pointer flex-shrink-0"
                >
                  <Bot className="w-3.5 h-3.5" />
                  <span>Analyze</span>
                </button>
              </div>
            ))}

            {filteredAlerts.length === 0 && (
              <div className="text-center text-gray-500 py-20 text-xs font-mono">
                No security alerts match current filters.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right Area: SOC AI Sandbox Log Analyst & Simulation Tools */}
      <div className="lg:col-span-4 flex flex-col gap-6">
        
        {/* SOC AI Sandbox Log Analyst */}
        <div className="bg-cyber-card border border-cyber-border rounded-xl p-5 shadow-lg flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5 text-brand-blue" />
              <h2 className="text-xs uppercase tracking-wider font-display font-bold text-gray-300">
                SOC AI Sandbox Analyst
              </h2>
            </div>
            <p className="text-[11px] text-gray-500 leading-relaxed">
              Have a custom log line from an Nginx server, Cloudflare, or local syslog? Paste it here to receive a DevSecOps risk assessment.
            </p>

            <form onSubmit={handleCustomLogAnalyze} className="space-y-3">
              <textarea
                value={customLogText}
                onChange={(e) => setCustomLogText(e.target.value)}
                placeholder='192.168.1.1 - - [06/Jul/2026:14:32:10 +0000] "GET /admin/db_import.php?file=../../etc/passwd HTTP/1.1" 403 234'
                className="w-full h-32 bg-cyber-dark border border-cyber-border rounded-lg p-3 text-xs text-gray-200 placeholder-gray-600 font-mono focus:outline-none focus:border-brand-blue/50"
              />
              
              <button
                type="submit"
                disabled={customAnalyzing || !customLogText.trim()}
                className={`w-full py-2 rounded-lg font-mono text-[10px] uppercase font-bold tracking-wider cursor-pointer transition flex items-center justify-center gap-1.5 ${
                  customAnalyzing || !customLogText.trim()
                    ? "bg-cyber-border text-gray-500 cursor-not-allowed" 
                    : "bg-brand-blue hover:bg-brand-blue/80 text-white"
                }`}
              >
                {customAnalyzing ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Analyzing Logs...</span>
                  </>
                ) : (
                  <>
                    <Terminal className="w-3.5 h-3.5" />
                    <span>Analyze custom log</span>
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="border-t border-cyber-border/40 pt-4 mt-6 text-[10px] text-gray-500 font-sans text-center leading-relaxed">
            AI insights leverage Gemini LLM telemetry vectors. Ensure production credentials are cycle-protected.
          </div>
        </div>

        {/* Geo-Risk Threat Simulator */}
        <div className="bg-cyber-card border border-cyber-border rounded-xl p-5 shadow-lg space-y-4">
          <div className="flex items-center gap-2">
            <AlertOctagon className="w-5 h-5 text-amber-500 animate-pulse" />
            <h2 className="text-xs uppercase tracking-wider font-display font-bold text-gray-300">
              Geo-Risk Login Simulator
            </h2>
          </div>
          <p className="text-[11px] text-gray-500 leading-relaxed">
            Test the automated geo-risk system. Trigger a login attempt from blocked, high-risk, or safe regions and watch the firewall automatically escalate threats coming from suspicious origins.
          </p>

          <div className="space-y-3">
            <div>
              <label className="block text-[10px] uppercase font-mono tracking-wider text-gray-400 mb-1">
                Select Simulation Profile
              </label>
              <select
                value={simulationProfile}
                onChange={(e) => setSimulationProfile(e.target.value)}
                className="w-full bg-cyber-dark border border-cyber-border rounded-lg p-2 text-xs text-gray-300 focus:outline-none focus:border-brand-blue/50"
              >
                <option value="185.234.216.34|Russia">🇷🇺 Russia (IP: 185.234.216.34 - High Risk)</option>
                <option value="103.216.215.109|China">🇨🇳 China (IP: 103.216.215.109 - High Risk)</option>
                <option value="99.99.99.99|North Korea">🇰🇵 North Korea (IP: 99.99.99.99 - Blocked Region)</option>
                <option value="110.12.34.56|Iran">🇮🇷 Iran (IP: 110.12.34.56 - High Risk)</option>
                <option value="45.77.32.11|United States">🇺🇸 United States (IP: 45.77.32.11 - Safe Region)</option>
                <option value="89.248.165.24|Netherlands">🇳🇱 Netherlands (IP: 89.248.165.24 - Safe Region)</option>
              </select>
            </div>

            <button
              onClick={handleSimulateGeoLogin}
              disabled={simulatingGeo}
              className={`w-full py-2 rounded-lg font-mono text-[10px] uppercase font-bold tracking-wider cursor-pointer transition flex items-center justify-center gap-1.5 ${
                simulatingGeo
                  ? "bg-cyber-border text-gray-500 cursor-not-allowed"
                  : "bg-amber-600 hover:bg-amber-500 text-white"
              }`}
            >
              {simulatingGeo ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Transmitting Payload...</span>
                </>
              ) : (
                <>
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>Simulate Geo-Risk Login</span>
                </>
              )}
            </button>

            {simulationStatus && (
              <div className="p-2.5 bg-cyber-dark border border-cyber-border rounded-lg text-[10px] font-mono text-gray-400">
                <span className="text-amber-500 font-bold">Status:</span> {simulationStatus}
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Floating AI Side Drawer Overlay for Selected Alert Analysis */}
      {analyzingAlert && (
        <div className="absolute inset-y-0 right-0 w-full sm:w-[500px] bg-cyber-card border-l border-cyber-border shadow-2xl z-40 p-6 flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-250">
          <div className="space-y-6">
            
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-cyber-border">
              <div className="flex items-center gap-2">
                <Bot className="w-5 h-5 text-brand-blue animate-pulse" />
                <div>
                  <h3 className="font-display font-semibold text-gray-200 text-xs uppercase tracking-wider">
                    AI Threat Analyst Briefing
                  </h3>
                  <span className="text-[9px] font-mono text-gray-500">ID: {analyzingAlert.id}</span>
                </div>
              </div>
              <button 
                onClick={() => { setAnalyzingAlert(null); setAnalysisResult(null); }}
                className="text-gray-400 hover:text-white p-1 rounded hover:bg-cyber-border"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* If analyzing is loading */}
            {!analysisResult ? (
              <div className="flex flex-col items-center justify-center py-20 gap-4">
                <RefreshCw className="w-8 h-8 text-brand-blue animate-spin" />
                <div className="text-center">
                  <p className="text-xs text-gray-300 font-mono">Running SOC Threat Intelligence...</p>
                  <p className="text-[10px] text-gray-500 font-sans mt-0.5">Contacting server-side Gemini module</p>
                </div>
              </div>
            ) : (
              // AI analysis finished
              <div className="space-y-5 text-xs text-gray-300">
                
                {/* Risk Gauge */}
                <div className="bg-cyber-dark border border-cyber-border rounded-xl p-4 flex items-center justify-between">
                  <div>
                    <div className="text-[10px] text-gray-500 uppercase tracking-wider font-mono">AI Threat Assessment</div>
                    <div className="text-lg font-bold font-display mt-0.5 text-gray-100">
                      {analysisResult.aiThreatRating || 85} / 100
                    </div>
                  </div>
                  <div className={`px-2 py-1 rounded text-[10px] font-mono font-bold ${
                    (analysisResult.aiThreatRating || 85) > 75 
                      ? "bg-red-500/10 text-red-400 border border-red-500/20" 
                      : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                  }`}>
                    {(analysisResult.aiThreatRating || 85) > 75 ? "CRITICAL RISK" : "HIGH THREAT"}
                  </div>
                </div>

                {/* Executive Summary */}
                <div className="space-y-1.5">
                  <h4 className="font-semibold text-gray-200 uppercase tracking-wider text-[10px] font-mono text-brand-blue">
                    Executive Summary
                  </h4>
                  <p className="leading-relaxed bg-cyber-dark/40 border border-cyber-border/40 p-3 rounded-lg">
                    {analysisResult.executiveSummary}
                  </p>
                </div>

                {/* Technical Analysis */}
                <div className="space-y-1.5">
                  <h4 className="font-semibold text-gray-200 uppercase tracking-wider text-[10px] font-mono text-brand-blue">
                    Technical Analysis
                  </h4>
                  <p className="leading-relaxed text-gray-400 bg-cyber-dark/40 border border-cyber-border/40 p-3 rounded-lg text-[11px]">
                    {analysisResult.technicalAnalysis}
                  </p>
                </div>

                {/* Potential Impact */}
                <div className="space-y-1.5">
                  <h4 className="font-semibold text-gray-200 uppercase tracking-wider text-[10px] font-mono text-brand-blue">
                    Potential Impact
                  </h4>
                  <ul className="list-disc pl-4 space-y-1 text-gray-400 text-[11px]">
                    {analysisResult.potentialImpact?.map((impact: string, i: number) => (
                      <li key={i}>{impact}</li>
                    ))}
                  </ul>
                </div>

                {/* Remediation steps */}
                <div className="space-y-1.5">
                  <h4 className="font-semibold text-gray-200 uppercase tracking-wider text-[10px] font-mono text-brand-blue">
                    Actionable Remediation
                  </h4>
                  <div className="space-y-1.5">
                    {analysisResult.remediationSteps?.map((step: string, i: number) => (
                      <div key={i} className="flex gap-2 items-start bg-cyber-dark border border-cyber-border rounded p-2">
                        <span className="w-4 h-4 rounded-full bg-brand-blue/10 text-brand-blue flex items-center justify-center font-bold font-mono text-[9px] flex-shrink-0 mt-0.5">
                          {i + 1}
                        </span>
                        <span className="text-[11px] leading-normal font-sans text-gray-300">{step}</span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            )}
          </div>

          <div className="border-t border-cyber-border pt-4 mt-6">
            <button
              onClick={() => { setAnalyzingAlert(null); setAnalysisResult(null); }}
              className="w-full py-2 bg-cyber-dark border border-cyber-border hover:bg-cyber-border text-center text-xs font-mono rounded-lg cursor-pointer text-gray-300"
            >
              Close Briefing
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
