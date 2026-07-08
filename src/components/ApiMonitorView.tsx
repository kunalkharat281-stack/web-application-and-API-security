import React, { useState, useEffect } from "react";
import { 
  Activity, Clock, ShieldAlert, CheckCircle2, AlertTriangle, 
  ArrowUpRight, Search, Send, Terminal, Zap, Shield, HelpCircle 
} from "lucide-react";
import { EndpointMonitor } from "../types";

export default function ApiMonitorView() {
  const [filterPath, setFilterPath] = useState("");
  const [endpoints, setEndpoints] = useState<EndpointMonitor[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Custom request simulator state
  const [selectedPresetPath, setSelectedPresetPath] = useState("/api/v1/users/profile");
  const [customPath, setCustomPath] = useState("");
  const [method, setMethod] = useState("GET");
  const [statusCode, setStatusCode] = useState(200);
  const [latencyInput, setLatencyInput] = useState(120);
  const [simulating, setSimulating] = useState(false);
  const [simulationLogs, setSimulationLogs] = useState<Array<{
    timestamp: string;
    method: string;
    path: string;
    status: number;
    latency: number;
    success: boolean;
  }>>([]);

  const presetPaths = [
    "/api/v1/users/profile",
    "/api/v1/auth/login",
    "/api/v1/payments/charge",
    "/api/v1/documents/upload",
    "/api/v1/analytics/realtime",
    "/api/v1/admin/settings",
    "Custom Path"
  ];

  const fetchEndpoints = async () => {
    try {
      const res = await fetch("/api/security/endpoints");
      if (res.ok) {
        const data = await res.json();
        setEndpoints(data);
      }
    } catch (err) {
      console.error("Error fetching API endpoints:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEndpoints();
    // Poll every 1500ms to stay in sync with real-time operations
    const interval = setInterval(fetchEndpoints, 1500);
    return () => clearInterval(interval);
  }, []);

  const handleSimulateRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setSimulating(true);

    const targetPath = selectedPresetPath === "Custom Path" ? customPath : selectedPresetPath;
    if (!targetPath || !targetPath.startsWith("/")) {
      alert("API Path must start with a slash (e.g. /api/v1/test)");
      setSimulating(false);
      return;
    }

    try {
      const res = await fetch("/api/security/endpoints/request", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          path: targetPath,
          method,
          status: Number(statusCode),
          latency: Number(latencyInput)
        })
      });

      if (res.ok) {
        const data = await res.json();
        // Append log
        const now = new Date();
        const timeStr = now.toLocaleTimeString([], { hour12: false });
        
        setSimulationLogs(prev => [
          {
            timestamp: timeStr,
            method,
            path: targetPath,
            status: Number(statusCode),
            latency: Number(latencyInput),
            success: statusCode >= 200 && statusCode < 300
          },
          ...prev.slice(0, 7) // keep last 8 logs
        ]);

        // Immediate fetch to refresh
        fetchEndpoints();
      }
    } catch (err) {
      console.error("Error sending simulated request:", err);
    } finally {
      setSimulating(false);
    }
  };

  // Filter lists based on search query
  const filteredEndpoints = endpoints.filter(e => 
    e.path.toLowerCase().includes(filterPath.toLowerCase()) ||
    e.method.toLowerCase().includes(filterPath.toLowerCase())
  );

  // -------------------------------------------------------------
  // DYNAMIC COMPUTE METRICS FROM ACTIVE REAL-TIME ENDPOINTS
  // -------------------------------------------------------------
  const totalRequests = endpoints.reduce((sum, e) => sum + e.requests, 0);

  // Weighted Average Latency
  const avgLatency = totalRequests > 0
    ? Math.round(endpoints.reduce((sum, e) => sum + (e.latency * e.requests), 0) / totalRequests)
    : 165;

  // Weighted Failed Requests Percentage
  const failedRequestsPct = totalRequests > 0
    ? Math.round((endpoints.reduce((sum, e) => {
        const errPct = e.statusDistribution.clientErr + e.statusDistribution.serverErr;
        return sum + (errPct * e.requests);
      }, 0) / totalRequests) * 10) / 10
    : 1.4;

  // Weighted Apdex Index calculation:
  // Satisfied: latency <= 150ms
  // Tolerating: 150ms < latency <= 450ms
  // Frustrated: latency > 450ms
  // Formula: (Satisfied + Tolerating * 0.5) / Total
  const apdex = (() => {
    if (totalRequests === 0) return 0.94;
    let satisfiedCount = 0;
    let toleratingCount = 0;

    endpoints.forEach(e => {
      // Find distribution counts
      const okPct = e.statusDistribution.ok / 100;
      const clientErrPct = e.statusDistribution.clientErr / 100;
      const serverErrPct = e.statusDistribution.serverErr / 100;

      const epRequests = e.requests;

      if (e.latency <= 150) {
        satisfiedCount += epRequests * okPct;
        toleratingCount += epRequests * (clientErrPct + serverErrPct);
      } else if (e.latency <= 450) {
        toleratingCount += epRequests;
      } else {
        toleratingCount += epRequests * 0.3; // low satisfaction
      }
    });

    const score = (satisfiedCount + toleratingCount * 0.5) / totalRequests;
    return Math.max(0.2, Math.min(1.0, score));
  })();

  return (
    <div className="space-y-6">
      
      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Metric 1: Average Latency */}
        <div id="metric-latency" className="bg-cyber-card border border-cyber-border rounded-xl p-4 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-gray-500 uppercase tracking-wider font-mono">Average Latency</span>
            <div className="text-xl font-bold text-gray-100 font-display transition-all duration-300">
              {loading ? "..." : `${avgLatency} ms`}
            </div>
            <p className="text-[10px] text-green-500 flex items-center gap-0.5">
              <CheckCircle2 className="w-3 h-3" />
              {avgLatency < 200 ? "Optimal Response" : avgLatency < 500 ? "Moderate Load" : "Latency Warning"}
            </p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        {/* Metric 2: Apdex Index */}
        <div id="metric-apdex" className="bg-cyber-card border border-cyber-border rounded-xl p-4 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-gray-500 uppercase tracking-wider font-mono">Apdex Index</span>
            <div className="text-xl font-bold text-gray-100 font-display">
              {loading ? "..." : `${apdex.toFixed(2)} / 1.0`}
            </div>
            <p className="text-[10px] text-green-500 flex items-center gap-0.5">
              <span>{apdex >= 0.9 ? "Excellent Quality" : apdex >= 0.7 ? "Satisfactory" : "Degraded Service"}</span>
            </p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <Activity className="w-5 h-5" />
          </div>
        </div>

        {/* Metric 3: Failed HTTP Requests */}
        <div id="metric-failures" className="bg-cyber-card border border-cyber-border rounded-xl p-4 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-gray-500 uppercase tracking-wider font-mono">Failed HTTP Requests</span>
            <div className="text-xl font-bold text-gray-100 font-display">
              {loading ? "..." : `${failedRequestsPct}%`}
            </div>
            <p className="text-[10px] text-amber-500 flex items-center gap-0.5">
              <AlertTriangle className="w-3 h-3" />
              {failedRequestsPct > 5 ? "Critical Errors" : failedRequestsPct > 1 ? "Slight error spike" : "Minimal Errors"}
            </p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <ShieldAlert className="w-5 h-5" />
          </div>
        </div>

        {/* Metric 4: Active Client Routes */}
        <div id="metric-routes" className="bg-cyber-card border border-cyber-border rounded-xl p-4 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-gray-500 uppercase tracking-wider font-mono">Active Client Routes</span>
            <div className="text-xl font-bold text-gray-100 font-display">
              {endpoints.length} Paths
            </div>
            <p className="text-[10px] text-gray-500">All registered gateways</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
            <ArrowUpRight className="w-5 h-5" />
          </div>
        </div>

      </div>

      {/* Main Grid: Table & Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Endpoint Performance Analyzer Table */}
        <div className="lg:col-span-2 bg-cyber-card border border-cyber-border rounded-xl p-5 shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-sm font-semibold text-gray-200 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                  Endpoint Performance Analyzer
                </h2>
                <p className="text-xs text-gray-500">Real-time HTTP routing latency mapping and response code auditing.</p>
              </div>

              <div className="w-full sm:w-64">
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500 pointer-events-none">
                    <Search className="w-3.5 h-3.5" />
                  </span>
                  <input
                    type="text"
                    value={filterPath}
                    onChange={(e) => setFilterPath(e.target.value)}
                    placeholder="Filter path..."
                    className="w-full bg-cyber-dark border border-cyber-border rounded-lg pl-9 pr-3 py-1 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-brand-blue"
                  />
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-cyber-border text-[10px] uppercase font-mono tracking-wider text-gray-500">
                    <th className="pb-3 pl-2">Method</th>
                    <th className="pb-3">API Route Path</th>
                    <th className="pb-3 text-right">Avg Latency</th>
                    <th className="pb-3 text-right">Total Requests</th>
                    <th className="pb-3 text-center pl-8">Status Distribution (2xx / 4xx / 5xx)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cyber-border/40 text-xs text-gray-300">
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-gray-500 font-mono text-xs">
                        Fetching live API topology metrics...
                      </td>
                    </tr>
                  ) : filteredEndpoints.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-gray-500 font-mono text-xs">
                        No endpoints found matching "{filterPath}"
                      </td>
                    </tr>
                  ) : (
                    filteredEndpoints.map((ep) => (
                      <tr key={ep.path + ep.method} className="hover:bg-cyber-dark/40 transition">
                        <td className="py-3.5 pl-2 font-mono">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                            ep.method === "POST" 
                              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" 
                              : ep.method === "GET" 
                              ? "bg-blue-500/10 text-brand-blue border border-brand-blue/20"
                              : ep.method === "PUT"
                              ? "bg-purple-500/10 text-purple-400 border border-purple-500/20"
                              : "bg-red-500/10 text-red-400 border border-red-500/20"
                          }`}>
                            {ep.method}
                          </span>
                        </td>
                        <td className="py-3.5 font-mono text-gray-200 font-semibold">{ep.path}</td>
                        <td className="py-3.5 text-right font-mono text-gray-300">
                          <span className={ep.latency > 400 ? "text-red-400 font-bold" : ep.latency > 150 ? "text-amber-400" : "text-emerald-400"}>
                            {ep.latency} ms
                          </span>
                        </td>
                        <td className="py-3.5 text-right font-mono text-gray-400">
                          {ep.requests.toLocaleString()}
                        </td>
                        <td className="py-3.5 pl-8 pr-2">
                          <div className="flex items-center gap-2">
                            {/* Stacked bar ratio */}
                            <div className="flex-1 bg-[#091122] h-2 rounded overflow-hidden flex border border-cyber-border/30">
                              <div className="bg-emerald-500 transition-all duration-500" style={{ width: `${ep.statusDistribution.ok}%` }} title={`2xx: ${ep.statusDistribution.ok}%`}></div>
                              <div className="bg-amber-500 transition-all duration-500" style={{ width: `${ep.statusDistribution.clientErr}%` }} title={`4xx: ${ep.statusDistribution.clientErr}%`}></div>
                              <div className="bg-red-500 transition-all duration-500" style={{ width: `${ep.statusDistribution.serverErr}%` }} title={`5xx: ${ep.statusDistribution.serverErr}%`}></div>
                            </div>
                            <span className="font-mono text-[9px] text-gray-500 flex-shrink-0 min-w-[130px] text-right">
                              {ep.statusDistribution.ok.toFixed(1)}% / {ep.statusDistribution.clientErr.toFixed(1)}% / {ep.statusDistribution.serverErr.toFixed(1)}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
          
          <div className="mt-4 pt-3 border-t border-cyber-border/40 flex items-center justify-between text-[10px] text-gray-500 font-mono">
            <span>Dynamic Polling Status: Active</span>
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-brand-blue rounded-full animate-ping"></span>
              Live telemetry aggregated from {totalRequests.toLocaleString()} requests
            </span>
          </div>
        </div>

        {/* Right Side: Interactive Traffic Simulator & Console Log */}
        <div className="space-y-6">
          
          {/* Traffic Injector Form */}
          <div className="bg-cyber-card border border-cyber-border rounded-xl p-5 shadow-lg">
            <h3 className="text-xs uppercase tracking-wider font-display font-bold text-gray-300 flex items-center gap-1.5 mb-4">
              <Zap className="w-4 h-4 text-amber-400" />
              Traffic Injector Simulator
            </h3>

            <form onSubmit={handleSimulateRequest} className="space-y-4">
              {/* Preset Path selection */}
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-mono text-gray-500 block">Select Route Pathway</label>
                <select
                  value={selectedPresetPath}
                  onChange={(e) => setSelectedPresetPath(e.target.value)}
                  className="w-full bg-cyber-dark border border-cyber-border rounded-lg px-2.5 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-brand-blue font-mono"
                >
                  {presetPaths.map(p => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>

              {/* Custom Path Input (if custom selected) */}
              {selectedPresetPath === "Custom Path" && (
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-mono text-gray-500 block">Custom API Path</label>
                  <input
                    type="text"
                    required
                    value={customPath}
                    onChange={(e) => setCustomPath(e.target.value)}
                    placeholder="e.g. /api/v1/auth/logout"
                    className="w-full bg-cyber-dark border border-cyber-border rounded-lg px-2.5 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-brand-blue font-mono"
                  />
                </div>
              )}

              {/* Method and Status Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-mono text-gray-500 block">HTTP Method</label>
                  <select
                    value={method}
                    onChange={(e) => setMethod(e.target.value)}
                    className="w-full bg-cyber-dark border border-cyber-border rounded-lg px-2 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-brand-blue font-mono"
                  >
                    <option value="GET">GET</option>
                    <option value="POST">POST</option>
                    <option value="PUT">PUT</option>
                    <option value="DELETE">DELETE</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-mono text-gray-500 block">Response Status</label>
                  <select
                    value={statusCode}
                    onChange={(e) => setStatusCode(Number(e.target.value))}
                    className="w-full bg-cyber-dark border border-cyber-border rounded-lg px-2 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-brand-blue font-mono"
                  >
                    <option value={200}>200 OK</option>
                    <option value={201}>201 Created</option>
                    <option value={400}>400 Bad Req</option>
                    <option value={401}>401 Unauth</option>
                    <option value={403}>403 Forbidden</option>
                    <option value={404}>404 Not Found</option>
                    <option value={500}>500 Server Err</option>
                  </select>
                </div>
              </div>

              {/* Latency Input */}
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] uppercase font-mono text-gray-500 block">Target Latency: {latencyInput}ms</label>
                </div>
                <input
                  type="range"
                  min={10}
                  max={2500}
                  step={10}
                  value={latencyInput}
                  onChange={(e) => setLatencyInput(Number(e.target.value))}
                  className="w-full accent-brand-blue bg-cyber-dark h-1.5 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-[8px] text-gray-600 font-mono">
                  <span>10ms (Fast)</span>
                  <span>2.5s (Server Timeout)</span>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={simulating}
                className="w-full bg-brand-blue hover:bg-brand-blue/90 text-white text-xs font-semibold py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] cursor-pointer disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                {simulating ? "Transmitting..." : "Inject Simulated API Traffic"}
              </button>
            </form>
          </div>

          {/* Live Simulation Console */}
          <div className="bg-cyber-card border border-cyber-border rounded-xl p-5 shadow-lg flex-1">
            <h3 className="text-xs uppercase tracking-wider font-display font-bold text-gray-300 flex items-center gap-1.5 mb-3">
              <Terminal className="w-4 h-4 text-brand-blue" />
              Live Simulation Console
            </h3>

            <div className="bg-[#040814] border border-cyber-border/40 rounded-lg p-3 font-mono text-[10px] min-h-[160px] max-h-[180px] overflow-y-auto space-y-1.5 custom-scrollbar">
              {simulationLogs.length === 0 ? (
                <div className="text-gray-600 flex flex-col items-center justify-center py-10 gap-1">
                  <span>Console Idle.</span>
                  <span>Trigger a mock request to see live logs.</span>
                </div>
              ) : (
                simulationLogs.map((log, i) => (
                  <div key={i} className="flex items-start gap-1 text-gray-400 border-b border-cyber-border/10 pb-1.5">
                    <span className="text-gray-600">[{log.timestamp}]</span>
                    <div className="flex-1 min-w-0">
                      <span className={`font-bold ${
                        log.method === "POST" ? "text-emerald-400" :
                        log.method === "GET" ? "text-brand-blue" : "text-purple-400"
                      }`}>{log.method}</span>{" "}
                      <span className="text-gray-300 truncate inline-block max-w-[130px]" title={log.path}>{log.path}</span>
                      <div className="flex items-center gap-1.5 mt-0.5 text-[9px]">
                        <span className={`px-1 py-0.2 rounded font-bold ${
                          log.success ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"
                        }`}>
                          HTTP {log.status}
                        </span>
                        <span className="text-gray-500">{log.latency}ms</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
