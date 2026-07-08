import { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import DashboardView from "./components/DashboardView";
import ApiMonitorView from "./components/ApiMonitorView";
import SecurityLogsView from "./components/SecurityLogsView";
import VulnerabilityScannerView from "./components/VulnerabilityScannerView";
import AttackMapView from "./components/AttackMapView";
import SecurityHealthView from "./components/SecurityHealthView";
import TrafficAnalysisView from "./components/TrafficAnalysisView";
import TopThreatsView from "./components/TopThreatsView";
import UserManagementView from "./components/UserManagementView";
import ApiKeyRegistryView from "./components/ApiKeyRegistryView";
import ComplianceReportsView from "./components/ComplianceReportsView";
import MfaEnrollmentView from "./components/MfaEnrollmentView";
import DashboardSettingsView from "./components/DashboardSettingsView";
import BreachLookupView from "./components/BreachLookupView";
import PasswordTesterView from "./components/PasswordTesterView";
import WafDashboardView from "./components/WafDashboardView";
import RateLimitingView from "./components/RateLimitingView";
import { Alert, IPThreat, AuditLog } from "./types";
import { ShieldCheck, HelpCircle, User, Key, Settings, Lock, AlertTriangle } from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [systemStatus, setSystemStatus] = useState<"Secure" | "Warning" | "Critical">("Secure");
  const [pollIntervalMs, setPollIntervalMs] = useState<number>(1500);
  const [stats, setStats] = useState({
    totalUsers: 1248,
    totalUsersTrend: 18.2,
    apiRequests: 32754,
    apiRequestsTrend: 24.7,
    securityAlerts: 156,
    securityAlertsTrend: 12.4,
    securityHealthScore: 84,
    activeSessions: 86,
    activeSessionsTrend: 8.1
  });
  
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [ipThreats, setIpThreats] = useState<IPThreat[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  // State for selected alert for SOC analysis
  const [analyzingAlert, setAnalyzingAlert] = useState<Alert | null>(null);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Sync state from backend APIs
  const fetchTelemetry = () => {
    fetch("/api/security/stats")
      .then(res => res.json())
      .then(data => setStats(data))
      .catch(() => {});
    
    fetch("/api/security/alerts")
      .then(res => res.json())
      .then(data => setAlerts(data))
      .catch(() => {});

    fetch("/api/security/ip-threats")
      .then(res => res.json())
      .then(data => setIpThreats(data))
      .catch(() => {});

    fetch("/api/security/audit-logs")
      .then(res => res.json())
      .then(data => setAuditLogs(data))
      .catch(() => {});
  };

  useEffect(() => {
    fetchTelemetry();
    // Poll telemetry according to adjustable poll interval to show live transitions
    const interval = setInterval(fetchTelemetry, pollIntervalMs);
    return () => clearInterval(interval);
  }, [pollIntervalMs]);

  // Block/Unblock IP trigger
  const handleBlockIp = async (ip: string, block: boolean) => {
    try {
      const response = await fetch("/api/security/block-ip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ip, block })
      });
      const data = await response.json();
      if (data.success) {
        setIpThreats(prev => prev.map(threat => threat.ip === ip ? { ...threat, isBlocked: block } : threat));
        fetchTelemetry(); // Refresh audit logs
      }
    } catch (e) {}
  };

  // Analyze Alert with Gemini API
  const handleAnalyzeAlert = async (alert: Alert) => {
    setAnalyzingAlert(alert);
    setAnalysisResult(null);
    setActiveTab("security-logs"); // Transition view to see analyzer side drawer

    try {
      const response = await fetch("/api/security/analyze-log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ alertId: alert.id })
      });
      const data = await response.json();
      setAnalysisResult(data);
    } catch (e) {
      setAnalysisResult({
        executiveSummary: "Analysis execution failed to reach host API route.",
        technicalAnalysis: "Verify node routing parameters and check browser console telemetry logs.",
        potentialImpact: ["Unmitigated risk exposures."],
        remediationSteps: ["Manually audit threat headers."],
        aiThreatRating: 75
      });
    }
  };

  // Perform virtual Threat intelligence lookups on IP
  const handleIpLookup = async (ip: string) => {
    // Generate simulated alert
    const targetAlert: Alert = {
      id: `ip-rep-${Date.now()}`,
      type: `Threat Intel Lookup: ${ip}`,
      target: "Threat Rep DB",
      severity: "Medium",
      time: "Now",
      ip: ip,
      status: "investigating",
      details: `Performing automated security footprint inspection on outbound source node IP: ${ip}. Running lookup on reputation parameters.`,
      remediation: "N/A"
    };

    setAnalyzingAlert(targetAlert);
    setAnalysisResult(null);
    setActiveTab("security-logs"); // Switch tabs to see drawer

    try {
      const response = await fetch("/api/security/ip-advisor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ip })
      });
      const data = await response.json();
      setAnalysisResult({
        executiveSummary: `Threat intelligence analysis on node IP ${ip} (${data.reputation || "Suspicious"}).`,
        technicalAnalysis: `IP address reputation associated with ${data.organization || "Unknown Cloud Infrastructure"}. Primary threat vector classified as: ${data.threatType || "Automated Vulnerability Enumeration"}. Summary: ${data.summary}`,
        potentialImpact: ["Automated crawler scraping sensitive endpoints.", "Distributed network enumeration and DDoS coordination."],
        remediationSteps: [
          `Firewall: ${data.mitigation || "Add security override rule."}`,
          "Synchronize blacklists with Edge proxy layers.",
          "Enable rate-limiting limits for auth parameters."
        ],
        aiThreatRating: data.reputation === "Malicious" ? 95 : 65
      });
    } catch (e) {
      setAnalysisResult({
        executiveSummary: "Threat intelligence database reached lookup rate limits.",
        technicalAnalysis: "Check GEMINI_API_KEY parameters to enable unlimited smart advisor consultations.",
        potentialImpact: ["Undetected proxy subnet routing."],
        remediationSteps: ["Perform local sub-class domain matches."],
        aiThreatRating: 50
      });
    }
  };

  // Render view based on active menu tab
  const renderTabContent = () => {
    switch (activeTab) {
      case "dashboard":
        return (
          <DashboardView
            stats={stats}
            alerts={alerts}
            ipThreats={ipThreats}
            auditLogs={auditLogs}
            onAnalyzeAlert={handleAnalyzeAlert}
            onIpLookup={handleIpLookup}
            onBlockIp={handleBlockIp}
            setActiveTab={setActiveTab}
            searchQuery={searchQuery}
          />
        );
      case "api-monitor":
        return <ApiMonitorView />;
      case "security-logs":
      case "alerts":
        return (
          <SecurityLogsView
            alerts={alerts}
            onAnalyzeAlert={handleAnalyzeAlert}
            analyzingAlert={analyzingAlert}
            analysisResult={analysisResult}
            setAnalyzingAlert={setAnalyzingAlert}
            setAnalysisResult={setAnalysisResult}
            onRefreshAlerts={fetchTelemetry}
          />
        );
      case "vulnerability-scanner":
        return <VulnerabilityScannerView />;
      case "attack-map":
        return <AttackMapView />;
      case "security-health":
        return <SecurityHealthView />;
      case "traffic-analysis":
        return <TrafficAnalysisView />;
      case "waf":
        return <WafDashboardView />;
      case "rate-limiting":
        return <RateLimitingView />;
      case "top-threats":
        return <TopThreatsView />;
      
      // Secondary fallback views to show high-fidelity placeholders matching dashboard tabs
      case "users":
        return <UserManagementView />;
      case "api-keys":
        return <ApiKeyRegistryView />;
      case "reports":
        return <ComplianceReportsView />;
      case "audit-trail":
        return (
          <div className="bg-cyber-card border border-cyber-border rounded-xl p-5 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-semibold text-gray-200 text-sm">Comprehensive System Audit Trail</h3>
                <p className="text-xs text-gray-500 mt-0.5">Full historical records mapping admin settings modifications and session state changes.</p>
              </div>
              <span className="font-mono text-[10px] text-gray-500">Total logs: {auditLogs.length}</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-cyber-border text-[10px] uppercase font-mono tracking-wider text-gray-500">
                    <th className="pb-3 pl-2">User Node</th>
                    <th className="pb-3">Action Completed</th>
                    <th className="pb-3">IP Coordinates</th>
                    <th className="pb-3 text-right">System Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cyber-border/40 text-xs text-gray-300">
                  {auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-cyber-dark/40 transition">
                      <td className="py-3 pl-2 font-mono text-brand-blue font-semibold">{log.user}</td>
                      <td className="py-3 font-sans">{log.action}</td>
                      <td className="py-3 font-mono text-gray-400 text-[11px]">{log.ip}</td>
                      <td className="py-3 text-right font-mono text-gray-500 text-[10px]">{log.time}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      case "settings":
        return (
          <DashboardSettingsView
            pollIntervalMs={pollIntervalMs}
            setPollIntervalMs={setPollIntervalMs}
            systemStatus={systemStatus}
            setSystemStatus={setSystemStatus}
          />
        );
      case "mfa":
        return <MfaEnrollmentView />;
      case "breach-lookup":
        return <BreachLookupView />;
      case "password-tester":
        return <PasswordTesterView />;
      default:
        return (
          <div className="text-center text-gray-500 py-20">
            View under construction. Selected Tab: {activeTab}
          </div>
        );
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-cyber-dark text-gray-100 font-sans">
      
      {/* Mobile Sidebar Backdrop overlay */}
      {mobileOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Left Collapsible & Mobile Drawer Sidebar */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        alertCount={alerts.filter(a => a.status === "active").length}
        systemStatus={systemStatus}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      {/* Main Panel Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        
        {/* Top Control Bar */}
        <Topbar 
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          systemStatus={systemStatus}
          setSystemStatus={setSystemStatus}
          onToggleMobileSidebar={() => setMobileOpen(!mobileOpen)}
        />

        {/* Dynamic Screen Content container */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 space-y-6">
          
          {/* Welcome Alert banner if secure */}
          {activeTab === "dashboard" && systemStatus === "Secure" && (
            <div className="bg-green-500/10 border border-green-500/20 p-3 rounded-xl flex items-center justify-between text-xs text-green-400">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 animate-bounce" />
                <span>All security vectors are online and reports confirm **0 active intrusions**. Edge WAF routing parameters optimized.</span>
              </div>
              <button 
                onClick={() => setSystemStatus("Warning")}
                className="text-[10px] font-mono hover:underline cursor-pointer opacity-75"
              >
                Simulate Warning Threat
              </button>
            </div>
          )}

          {/* Welcome Alert banner if warning */}
          {activeTab === "dashboard" && systemStatus === "Warning" && (
            <div className="bg-amber-500/10 border border-amber-500/20 p-3 rounded-xl flex items-center justify-between text-xs text-amber-400">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 animate-pulse" />
                <span>Anomaly warning: Elevated failed logins registered from cloud subnets. Verify brute force protocols.</span>
              </div>
              <button 
                onClick={() => setSystemStatus("Secure")}
                className="text-[10px] font-mono hover:underline cursor-pointer opacity-75"
              >
                Clear Warnings
              </button>
            </div>
          )}

          {/* Welcome Alert banner if critical */}
          {activeTab === "dashboard" && systemStatus === "Critical" && (
            <div className="bg-red-500/15 border border-red-500/30 p-3 rounded-xl flex items-center justify-between text-xs text-red-400 animate-pulse">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 animate-spin" />
                <span>**CRITICAL ALARM**: Mass Layer 7 volumetric flood targeting Payments API endpoint. Block subnets immediately.</span>
              </div>
              <button 
                onClick={() => setSystemStatus("Secure")}
                className="text-[10px] font-mono hover:underline cursor-pointer opacity-75"
              >
                Acknowledge Threat
              </button>
            </div>
          )}

          {/* Screen Content Render */}
          {renderTabContent()}

        </main>
      </div>

    </div>
  );
}
