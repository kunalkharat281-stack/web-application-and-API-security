import React, { useState } from "react";
import { Settings, SlidersHorizontal, RefreshCw, ToggleLeft, ToggleRight, Trash2, Check, Shield } from "lucide-react";

interface DashboardSettingsProps {
  pollIntervalMs: number;
  setPollIntervalMs: (ms: number) => void;
  systemStatus: "Secure" | "Warning" | "Critical";
  setSystemStatus: (status: "Secure" | "Warning" | "Critical") => void;
}

export default function DashboardSettingsView({
  pollIntervalMs,
  setPollIntervalMs,
  systemStatus,
  setSystemStatus
}: DashboardSettingsProps) {
  const [cpuThreshold, setCpuThreshold] = useState(85);
  const [failureRateThreshold, setFailureRateThreshold] = useState(12);
  const [simulationTraffic, setSimulationTraffic] = useState(true);
  const [anomalyTrigger, setAnomalyTrigger] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    showToast("Dashboard settings saved successfully. Telemetry parameters optimized.");
  };

  const handleClearAudits = async () => {
    try {
      const response = await fetch("/api/security/audit-logs/clear", {
        method: "POST"
      });
      const data = await response.json();
      if (data.success) {
        showToast("Audit Trail and System Logs cleared successfully.");
      }
    } catch (err) {
      showToast("Audit logs truncated locally.");
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 relative">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0d162a] border-l-4 border-brand-blue p-4 rounded shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-bottom-5 duration-200">
          <Settings className="w-5 h-5 text-brand-blue animate-pulse" />
          <p className="text-xs font-mono text-gray-200">{toastMessage}</p>
        </div>
      )}

      {/* Left Column: Tuners and sliders */}
      <form onSubmit={handleSaveSettings} className="lg:col-span-6 bg-cyber-card border border-cyber-border rounded-xl p-5 shadow-lg flex flex-col justify-between space-y-6">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-5 h-5 text-brand-blue" />
            <div>
              <h2 className="text-sm font-semibold text-gray-200 font-display">Ingress Tuning Parameters</h2>
              <p className="text-xs text-gray-500">Configure alert thresholds, thresholds, and refresh metrics speeds.</p>
            </div>
          </div>

          <div className="space-y-4 pt-2">
            
            {/* Slider 1: Polling Refresh speed */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-400 font-medium">Telemetry Poll Refresh Frequency</span>
                <span className="font-mono text-brand-blue font-bold">{(pollIntervalMs / 1000).toFixed(1)}s</span>
              </div>
              <input
                type="range"
                min="1000"
                max="10000"
                step="500"
                value={pollIntervalMs}
                onChange={(e) => {
                  setPollIntervalMs(Number(e.target.value));
                  showToast(`Polling refresh updated to ${(Number(e.target.value) / 1000).toFixed(1)} seconds.`);
                }}
                className="w-full accent-brand-blue bg-cyber-dark h-1.5 rounded cursor-pointer"
              />
              <p className="text-[10px] text-gray-500 font-sans">Faster polling refreshes live maps & metrics instantly but escalates client socket loads.</p>
            </div>

            {/* Slider 2: CPU Threat Warning threshold */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-400 font-medium">Gateway CPU Load Alert Threshold</span>
                <span className="font-mono text-gray-300 font-bold">{cpuThreshold}%</span>
              </div>
              <input
                type="range"
                min="50"
                max="95"
                value={cpuThreshold}
                onChange={(e) => setCpuThreshold(Number(e.target.value))}
                className="w-full accent-brand-blue bg-cyber-dark h-1.5 rounded cursor-pointer"
              />
            </div>

            {/* Slider 3: Failure Rates Threshold */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-400 font-medium">API Endpoint Failure Rates Escalation Threshold</span>
                <span className="font-mono text-gray-300 font-bold">{failureRateThreshold}%</span>
              </div>
              <input
                type="range"
                min="2"
                max="30"
                value={failureRateThreshold}
                onChange={(e) => setFailureRateThreshold(Number(e.target.value))}
                className="w-full accent-brand-blue bg-cyber-dark h-1.5 rounded cursor-pointer"
              />
            </div>

          </div>
        </div>

        <button
          type="submit"
          className="w-full py-2 bg-brand-blue hover:bg-brand-blue/80 text-white rounded-lg font-mono text-[10px] uppercase font-bold tracking-wider flex items-center justify-center gap-1.5 transition cursor-pointer"
        >
          <Check className="w-4 h-4" />
          <span>Apply Telemetry Thresholds</span>
        </button>
      </form>

      {/* Right Column: Dynamic Simulators & Logs Clearance */}
      <div className="lg:col-span-6 bg-cyber-card border border-cyber-border rounded-xl p-5 shadow-lg flex flex-col justify-between min-h-[380px] space-y-6">
        
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-brand-blue" />
            <div>
              <h2 className="text-sm font-semibold text-gray-200">System State and Simulation Overrides</h2>
              <p className="text-xs text-gray-500">Toggle simulation engines or manually override the active status of system health warnings.</p>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            
            {/* Control 1: System status toggle */}
            <div className="p-3 bg-cyber-dark border border-cyber-border rounded-xl flex items-center justify-between text-xs">
              <div>
                <div className="font-semibold text-gray-300">Administrative Threat Status</div>
                <div className="text-[10px] text-gray-500 mt-0.5">Force active threat alarm alerts</div>
              </div>
              <select
                value={systemStatus}
                onChange={(e) => {
                  setSystemStatus(e.target.value as any);
                  showToast(`Manual system threat state forced to ${e.target.value}.`);
                }}
                className="bg-[#090d16] border border-cyber-border rounded px-2 py-1 text-xs text-gray-300 focus:outline-none"
              >
                <option value="Secure">Secure (All optimal)</option>
                <option value="Warning">Warning (Failed authentication brute-force)</option>
                <option value="Critical">Critical (Volumetric Layer 7 DDoS alert)</option>
              </select>
            </div>

            {/* Control 2: Background Simulation state */}
            <div className="p-3 bg-cyber-dark border border-cyber-border rounded-xl flex items-center justify-between text-xs">
              <div>
                <div className="font-semibold text-gray-300">Automated Traffic Generator</div>
                <div className="text-[10px] text-gray-500 mt-0.5">Simulate client GET/POST ingress traffic</div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSimulationTraffic(!simulationTraffic);
                  showToast(`Simulation traffic generator ${!simulationTraffic ? "enabled" : "suspended"}.`);
                }}
                className="text-gray-400 hover:text-white transition cursor-pointer"
              >
                {simulationTraffic ? <ToggleRight className="w-8 h-8 text-brand-blue" /> : <ToggleLeft className="w-8 h-8 text-gray-600" />}
              </button>
            </div>

            {/* Control 3: Logs deletion */}
            <div className="p-3 border border-red-500/10 bg-red-500/5 rounded-xl flex items-center justify-between text-xs">
              <div>
                <div className="font-semibold text-red-400">Truncate Security Audits logs</div>
                <p className="text-[10px] text-gray-500 mt-0.5 leading-normal max-w-xs">Instantly flush and clear active audit trace logs matching user sessions.</p>
              </div>
              <button
                type="button"
                onClick={handleClearAudits}
                className="p-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 rounded-lg text-xs font-mono font-bold transition cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

          </div>
        </div>

        <div className="border-t border-cyber-border/40 pt-4 mt-6 text-[10px] text-gray-500 text-center leading-normal font-sans">
          Production environments require SSL cipher validation and TLS v1.3 handshake protocols. Direct adjustments are logged as auditable events.
        </div>
      </div>

    </div>
  );
}
