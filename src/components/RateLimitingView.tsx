import { useState, useEffect, FormEvent } from "react";
import { 
  Shield, 
  ShieldAlert, 
  ShieldCheck, 
  Sliders, 
  Power, 
  Terminal, 
  Plus, 
  Info, 
  RefreshCw, 
  Check, 
  Sparkles,
  Zap, 
  Trash2,
  Edit2,
  X,
  UserCheck,
  AlertTriangle,
  History,
  Timer
} from "lucide-react";

interface RateLimitRule {
  id: string;
  path: string;
  maxRequests: number;
  windowMs: number;
  enabled: boolean;
  description: string;
}

interface RateLimitConfig {
  enabled: boolean;
  rules: RateLimitRule[];
  stats: {
    scanned: number;
    blocked: number;
  };
}

interface TrackedClient {
  ip: string;
  path: string;
  requestCount: number;
  windowStart: number;
  blockedUntil: number;
  lastRequestTime: number;
}

interface SimulationLog {
  timestamp: string;
  ip: string;
  path: string;
  action: string;
  remaining: number;
  reason?: string;
}

export default function RateLimitingView() {
  const [config, setConfig] = useState<RateLimitConfig | null>(null);
  const [clients, setClients] = useState<TrackedClient[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  // Deploy custom rule state
  const [showAddRule, setShowAddRule] = useState<boolean>(false);
  const [newPath, setNewPath] = useState<string>("");
  const [newMaxRequests, setNewMaxRequests] = useState<number>(10);
  const [newWindowMs, setNewWindowMs] = useState<number>(60000);
  const [newDescription, setNewDescription] = useState<string>("");
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  // Edit rule inline state
  const [editingRuleId, setEditingRuleId] = useState<string | null>(null);
  const [editPath, setEditPath] = useState<string>("");
  const [editMaxRequests, setEditMaxRequests] = useState<number>(10);
  const [editWindowMs, setEditWindowMs] = useState<number>(60000);
  const [editDescription, setEditDescription] = useState<string>("");

  // Simulation states
  const [simIp, setSimIp] = useState<string>("198.51.100.42");
  const [simPath, setSimPath] = useState<string>("/api/v1/auth/login");
  const [simCount, setSimCount] = useState<number>(8);
  const [simulating, setSimulating] = useState<boolean>(false);
  const [simLogs, setSimLogs] = useState<SimulationLog[]>([]);
  const [simSummary, setSimSummary] = useState<string | null>(null);
  const [simBlocked, setSimBlocked] = useState<boolean>(false);

  const fetchConfig = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch("/api/ratelimit/config");
      const data = await res.json();
      setConfig(data);
    } catch (err) {
      console.error("Failed to fetch Rate Limit configuration", err);
    } finally {
      if (!silent) setLoading(false);
      setRefreshing(false);
    }
  };

  const fetchClients = async () => {
    try {
      const res = await fetch("/api/ratelimit/clients");
      const data = await res.json();
      setClients(data.clients || []);
    } catch (err) {
      console.error("Failed to fetch tracked clients", err);
    }
  };

  useEffect(() => {
    fetchConfig();
    fetchClients();

    // Setup live real-time refresh loops
    const configInterval = setInterval(() => fetchConfig(true), 2000);
    const clientsInterval = setInterval(() => fetchClients(), 2000);

    return () => {
      clearInterval(configInterval);
      clearInterval(clientsInterval);
    };
  }, []);

  const handleToggleGlobal = async () => {
    if (!config) return;
    const updated = !config.enabled;
    try {
      const res = await fetch("/api/ratelimit/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: updated })
      });
      const data = await res.json();
      if (data.success) {
        setConfig(prev => prev ? { ...prev, enabled: updated } : null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleRule = async (ruleId: string, currentEnabled: boolean) => {
    try {
      const res = await fetch("/api/ratelimit/rules/toggle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: ruleId, enabled: !currentEnabled })
      });
      const data = await res.json();
      if (data.success) {
        fetchConfig(true);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddRule = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    if (!newPath.trim()) {
      setFormError("Target Request Path is required.");
      return;
    }

    try {
      const res = await fetch("/api/ratelimit/rules/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          path: newPath,
          maxRequests: newMaxRequests,
          windowMs: newWindowMs,
          description: newDescription
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setFormSuccess(`Custom signature rule ${data.rule.id} deployed successfully!`);
        setNewPath("");
        setNewDescription("");
        fetchConfig(true);
        setTimeout(() => {
          setShowAddRule(false);
          setFormSuccess(null);
        }, 1500);
      } else {
        setFormError(data.error || "Failed to create rate limit rule.");
      }
    } catch (err) {
      setFormError("Communication error with policy engine.");
    }
  };

  const handleEditRuleClick = (rule: RateLimitRule) => {
    setEditingRuleId(rule.id);
    setEditPath(rule.path);
    setEditMaxRequests(rule.maxRequests);
    setEditWindowMs(rule.windowMs);
    setEditDescription(rule.description);
  };

  const handleSaveRuleEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingRuleId) return;

    try {
      const res = await fetch("/api/ratelimit/rules/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingRuleId,
          path: editPath,
          maxRequests: editMaxRequests,
          windowMs: editWindowMs,
          description: editDescription
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setEditingRuleId(null);
        fetchConfig(true);
      }
    } catch (err) {
      console.error("Failed to update rule parameters", err);
    }
  };

  const handleDeleteRule = async (ruleId: string) => {
    if (!confirm(`Are you sure you want to decommission the Rate Limiting rule ${ruleId}?`)) return;
    try {
      const res = await fetch("/api/ratelimit/rules/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: ruleId })
      });
      if (res.ok) {
        fetchConfig(true);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleResetClients = async () => {
    try {
      const res = await fetch("/api/ratelimit/clients/reset", { method: "POST" });
      if (res.ok) {
        setClients([]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRunSimulation = async () => {
    if (!simPath.trim()) return;
    setSimulating(true);
    setSimLogs([]);
    setSimSummary(null);

    try {
      const res = await fetch("/api/ratelimit/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ip: simIp,
          path: simPath,
          count: simCount
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSimLogs(data.logs || []);
        setSimSummary(data.message);
        setSimBlocked(data.blocked);
        fetchConfig(true);
        fetchClients();
      }
    } catch (err) {
      console.error("Simulation run failed", err);
    } finally {
      setSimulating(false);
    }
  };

  const fillTemplate = (type: string) => {
    switch (type) {
      case "bruteforce":
        setSimIp("185.234.216.34");
        setSimPath("/api/v1/auth/login");
        setSimCount(12);
        break;
      case "crawler":
        setSimIp("45.77.32.11");
        setSimPath("/api/v1/admin/dashboard");
        setSimCount(15);
        break;
      case "uploader":
        setSimIp("103.216.215.109");
        setSimPath("/api/v1/documents/upload");
        setSimCount(5);
        break;
      case "analytics":
        setSimIp("172.56.21.89");
        setSimPath("/api/v1/analytics/realtime");
        setSimCount(40);
        break;
      case "safe":
        setSimIp("192.168.1.42");
        setSimPath("/api/v1/auth/login");
        setSimCount(3);
        break;
    }
  };

  if (loading && !config) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-gray-400 space-y-4">
        <RefreshCw className="w-8 h-8 text-brand-blue animate-spin" />
        <span className="font-mono text-xs">Initializing Rate Limiting gateway monitors...</span>
      </div>
    );
  }

  const activeRulesCount = config?.rules.filter(r => r.enabled).length || 0;
  const totalRulesCount = config?.rules.length || 0;
  const blockedRate = config && config.stats.scanned > 0
    ? ((config.stats.blocked / config.stats.scanned) * 100).toFixed(2)
    : "0.00";

  return (
    <div className="space-y-6" id="ratelimit-view-container">
      {/* Top Controller Header Card */}
      <div className="bg-cyber-card border border-cyber-border rounded-xl p-6 shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2.5 mb-1.5">
            <div className={`p-1.5 rounded-lg ${config?.enabled ? "bg-brand-blue/15 text-brand-blue" : "bg-gray-500/10 text-gray-500"}`}>
              <Sliders className="w-5 h-5 animate-pulse" />
            </div>
            <h1 className="text-base font-display font-bold text-gray-100 tracking-wide">
              Rate Limiting & Traffic Shaping
            </h1>
            <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${
              config?.enabled 
                ? "bg-green-500/10 text-green-400 border-green-500/20 animate-pulse" 
                : "bg-red-500/10 text-red-400 border-red-500/20"
            }`}>
              {config?.enabled ? "Gateways Active" : "Gateways Disabled"}
            </span>
          </div>
          <p className="text-xs text-gray-400 max-w-2xl">
            Path-specific request limits, auto-ban IP quarantines, dynamic Token Bucket shaping, and real-time request burst performance simulators.
          </p>
        </div>

        {/* Control Buttons */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleToggleGlobal}
            className={`px-4 py-2 rounded-lg text-xs font-mono font-bold flex items-center gap-2 transition cursor-pointer border ${
              config?.enabled
                ? "bg-green-500/15 text-green-400 border-green-500/30 hover:bg-green-500 hover:text-white"
                : "bg-gray-500/15 text-gray-400 border-gray-500/30 hover:bg-gray-500 hover:text-white"
            }`}
          >
            <Power className="w-4 h-4" />
            <span>{config?.enabled ? "Disable Rate Limiter" : "Enable Rate Limiter"}</span>
          </button>

          <button
            onClick={() => { setRefreshing(true); fetchConfig(); fetchClients(); }}
            disabled={refreshing}
            className="p-2 bg-cyber-dark hover:bg-cyber-border/40 border border-cyber-border rounded-lg text-gray-400 hover:text-white transition cursor-pointer disabled:opacity-50"
            title="Refresh statistics"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Metrics Cards row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="ratelimit-metrics-grid">
        <div className="bg-cyber-card border border-cyber-border rounded-xl p-5 shadow-lg relative overflow-hidden">
          <div className="absolute right-0 top-0 h-full w-1/3 bg-gradient-to-l from-brand-blue/5 to-transparent pointer-events-none"></div>
          <div className="flex justify-between items-start mb-2">
            <span className="text-[10px] uppercase tracking-wider font-display font-semibold text-gray-500">
              Evaluated Packets
            </span>
            <Zap className="w-4 h-4 text-brand-blue animate-pulse" />
          </div>
          <div className="font-mono text-2xl font-bold text-gray-100 mb-1">
            {config?.stats.scanned.toLocaleString()}
          </div>
          <p className="text-[10px] text-gray-500 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
            Live API gateway telemetry
          </p>
        </div>

        <div className="bg-cyber-card border border-cyber-border rounded-xl p-5 shadow-lg relative overflow-hidden">
          <div className="absolute right-0 top-0 h-full w-1/3 bg-gradient-to-l from-red-500/5 to-transparent pointer-events-none"></div>
          <div className="flex justify-between items-start mb-2">
            <span className="text-[10px] uppercase tracking-wider font-display font-semibold text-gray-500">
              Auto-Quarantined Request Blocks
            </span>
            <ShieldAlert className="w-4 h-4 text-red-500" />
          </div>
          <div className="font-mono text-2xl font-bold text-red-400 mb-1">
            {config?.stats.blocked.toLocaleString()}
          </div>
          <p className="text-[10px] text-gray-500">
            Excess requests safely throttled at edge
          </p>
        </div>

        <div className="bg-cyber-card border border-cyber-border rounded-xl p-5 shadow-lg relative overflow-hidden">
          <div className="absolute right-0 top-0 h-full w-1/3 bg-gradient-to-l from-amber-500/5 to-transparent pointer-events-none"></div>
          <div className="flex justify-between items-start mb-2">
            <span className="text-[10px] uppercase tracking-wider font-display font-semibold text-gray-500">
              Throttled Deflection Rate
            </span>
            <Timer className="w-4 h-4 text-amber-500" />
          </div>
          <div className="font-mono text-2xl font-bold text-gray-100 mb-1">
            {blockedRate}%
          </div>
          <p className="text-[10px] text-gray-500">
            Percentage of requests rate-limited
          </p>
        </div>

        <div className="bg-cyber-card border border-cyber-border rounded-xl p-5 shadow-lg relative overflow-hidden">
          <div className="absolute right-0 top-0 h-full w-1/3 bg-gradient-to-l from-green-500/5 to-transparent pointer-events-none"></div>
          <div className="flex justify-between items-start mb-2">
            <span className="text-[10px] uppercase tracking-wider font-display font-semibold text-gray-500">
              Active Path Rule Sets
            </span>
            <ShieldCheck className="w-4 h-4 text-green-500" />
          </div>
          <div className="font-mono text-2xl font-bold text-gray-100 mb-1">
            {activeRulesCount} / {totalRulesCount}
          </div>
          <p className="text-[10px] text-gray-500">
            Active patterns and wildcard matchers
          </p>
        </div>
      </div>

      {/* Main content grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        
        {/* Rules Registry (Left 7 Columns) */}
        <div className="xl:col-span-7 space-y-6">
          <div className="bg-cyber-card border border-cyber-border rounded-xl shadow-lg overflow-hidden">
            <div className="p-5 border-b border-cyber-border flex justify-between items-center bg-cyber-dark/40">
              <div>
                <h2 className="text-xs uppercase tracking-wider font-display font-bold text-gray-300">
                  Rate Limit Routing Policies
                </h2>
                <p className="text-[10px] text-gray-500 mt-0.5">
                  Configure maximum allowed request thresholds and tracking windows for critical API routes.
                </p>
              </div>

              <button
                onClick={() => setShowAddRule(!showAddRule)}
                className="px-2.5 py-1.5 bg-brand-blue hover:bg-brand-blue/80 text-white rounded text-[10px] font-mono font-semibold flex items-center gap-1.5 cursor-pointer transition"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Deploy Rule</span>
              </button>
            </div>

            {/* Custom rule creator drawer */}
            {showAddRule && (
              <form onSubmit={handleAddRule} className="p-5 border-b border-cyber-border bg-cyber-dark/20 space-y-4">
                <div className="flex items-center gap-1.5 text-brand-blue text-xs font-mono font-bold uppercase">
                  <Sparkles className="w-4 h-4 text-brand-blue" />
                  <span>Deploy Custom Rate Limit Rule</span>
                </div>

                {formError && (
                  <div className="p-3 bg-red-500/10 border border-red-500/20 rounded text-red-400 text-xs font-sans">
                    {formError}
                  </div>
                )}

                {formSuccess && (
                  <div className="p-3 bg-green-500/10 border border-green-500/20 rounded text-green-400 text-xs font-sans">
                    {formSuccess}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2 space-y-1">
                    <label className="text-[10px] font-mono text-gray-500 block">Target URL Pattern</label>
                    <input
                      type="text"
                      value={newPath}
                      onChange={(e) => setNewPath(e.target.value)}
                      placeholder="e.g., /api/v1/auth/*"
                      className="w-full bg-cyber-dark border border-cyber-border rounded px-3 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-brand-blue font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-gray-500 block">Max Requests</label>
                    <input
                      type="number"
                      value={newMaxRequests}
                      onChange={(e) => setNewMaxRequests(Number(e.target.value))}
                      className="w-full bg-cyber-dark border border-cyber-border rounded px-3 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-brand-blue font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-gray-500 block">Window (Milliseconds)</label>
                    <select
                      value={newWindowMs}
                      onChange={(e) => setNewWindowMs(Number(e.target.value))}
                      className="w-full bg-cyber-dark border border-cyber-border rounded px-3 py-1.5 text-xs text-gray-300 focus:outline-none focus:border-brand-blue font-mono"
                    >
                      <option value="10000">10 seconds (10,000ms)</option>
                      <option value="30000">30 seconds (30,000ms)</option>
                      <option value="60000">1 minute (60,000ms)</option>
                      <option value="300000">5 minutes (300,000ms)</option>
                      <option value="3600000">1 hour (3,600,000ms)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-gray-500 block">Rule Description</label>
                    <input
                      type="text"
                      value={newDescription}
                      onChange={(e) => setNewDescription(e.target.value)}
                      placeholder="e.g., Protect login router"
                      className="w-full bg-cyber-dark border border-cyber-border rounded px-3 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-brand-blue"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddRule(false)}
                    className="px-3 py-1.5 border border-cyber-border text-gray-400 hover:text-white rounded text-[10px] font-mono transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-brand-blue hover:bg-brand-blue/85 text-white rounded text-[10px] font-mono font-bold transition cursor-pointer"
                  >
                    Deploy Rule Signature
                  </button>
                </div>
              </form>
            )}

            {/* Editing rule form overlay/drawer */}
            {editingRuleId && (
              <form onSubmit={handleSaveRuleEdit} className="p-5 border-b border-cyber-border bg-amber-500/5 space-y-4">
                <div className="flex items-center justify-between text-amber-400 text-xs font-mono font-bold uppercase">
                  <span className="flex items-center gap-1.5">
                    <Edit2 className="w-4 h-4" />
                    <span>Configure Policy Parameters ({editingRuleId})</span>
                  </span>
                  <button 
                    type="button" 
                    onClick={() => setEditingRuleId(null)}
                    className="text-gray-400 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2 space-y-1">
                    <label className="text-[10px] font-mono text-gray-500 block">Target Path Pattern</label>
                    <input
                      type="text"
                      value={editPath}
                      onChange={(e) => setEditPath(e.target.value)}
                      className="w-full bg-cyber-dark border border-cyber-border rounded px-3 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-brand-blue font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-gray-500 block">Max Requests Limit</label>
                    <input
                      type="number"
                      value={editMaxRequests}
                      onChange={(e) => setEditMaxRequests(Number(e.target.value))}
                      className="w-full bg-cyber-dark border border-cyber-border rounded px-3 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-brand-blue font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-gray-500 block">Window (ms)</label>
                    <input
                      type="number"
                      value={editWindowMs}
                      onChange={(e) => setEditWindowMs(Number(e.target.value))}
                      className="w-full bg-cyber-dark border border-cyber-border rounded px-3 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-brand-blue font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-gray-500 block">Rule Description</label>
                    <input
                      type="text"
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                      className="w-full bg-cyber-dark border border-cyber-border rounded px-3 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-brand-blue"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingRuleId(null)}
                    className="px-3 py-1.5 border border-cyber-border text-gray-400 hover:text-white rounded text-[10px] font-mono transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-amber-500/20 hover:bg-amber-500/35 border border-amber-500/30 text-amber-300 rounded text-[10px] font-mono font-bold transition cursor-pointer"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            )}

            {/* Rules Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-cyber-border/80 text-[10px] uppercase font-mono tracking-wider text-gray-500 bg-cyber-dark/10">
                    <th className="py-3 px-4">Rule Code</th>
                    <th className="py-3 px-4">Target API Path</th>
                    <th className="py-3 px-4 text-center">Burst Threshold</th>
                    <th className="py-3 px-4 text-center">Window Interval</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cyber-border/40 text-xs text-gray-300">
                  {config?.rules.map((rule) => {
                    const isCustom = rule.id.includes("CUST");
                    return (
                      <tr key={rule.id} className="hover:bg-cyber-dark/30 transition">
                        <td className="py-3.5 px-4 font-mono font-bold">
                          <div className="flex items-center gap-2">
                            <span className={`px-1.5 py-0.5 rounded text-[10px] ${
                              rule.enabled 
                                ? "bg-brand-blue/10 text-brand-blue border border-brand-blue/20" 
                                : "bg-gray-500/10 text-gray-500 border border-gray-500/20"
                            }`}>
                              {rule.id}
                            </span>
                            {isCustom && (
                              <span className="text-[9px] uppercase font-sans px-1 bg-purple-500/10 text-purple-400 rounded">
                                Custom
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="py-3.5 px-4">
                          <div className="font-mono text-gray-200 text-xs font-semibold">{rule.path}</div>
                          <div className="text-[10px] text-gray-500 font-sans mt-0.5 truncate max-w-[280px]">
                            {rule.description}
                          </div>
                        </td>

                        <td className="py-3.5 px-4 text-center font-mono font-bold text-gray-100">
                          {rule.maxRequests} reqs
                        </td>

                        <td className="py-3.5 px-4 text-center font-mono text-gray-400">
                          {(rule.windowMs / 1000).toFixed(0)}s
                        </td>

                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-2.5">
                            {/* Toggle Switch */}
                            <button
                              type="button"
                              onClick={() => handleToggleRule(rule.id, rule.enabled)}
                              className={`w-9 h-4.5 rounded-full p-0.5 transition-colors relative focus:outline-none cursor-pointer ${
                                rule.enabled ? "bg-brand-blue" : "bg-cyber-dark border border-cyber-border"
                              }`}
                              title={rule.enabled ? "Disable Rule" : "Enable Rule"}
                            >
                              <span className={`w-3.5 h-3.5 rounded-full bg-white block shadow-md transition-transform transform ${
                                rule.enabled ? "translate-x-4.5" : "translate-x-0"
                              }`}></span>
                            </button>

                            {/* Edit Button */}
                            <button
                              type="button"
                              onClick={() => handleEditRuleClick(rule)}
                              className="p-1 text-gray-400 hover:text-white hover:bg-cyber-dark rounded"
                              title="Edit Rule parameters"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>

                            {/* Delete custom rules */}
                            {isCustom && (
                              <button
                                type="button"
                                onClick={() => handleDeleteRule(rule.id)}
                                className="p-1 text-red-500 hover:text-white hover:bg-red-500/10 rounded"
                                title="Decommission Rule"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  
                  {!config?.rules.length && (
                    <tr>
                      <td colSpan={5} className="py-10 text-center font-mono text-xs text-gray-500">
                        No active Rate Limiting rules deployed in memory.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Quick Technical Architecture Reference Card */}
          <div className="bg-cyber-card border border-cyber-border rounded-xl p-5 shadow-lg flex items-start gap-4">
            <div className="p-2 bg-brand-blue/15 text-brand-blue rounded-lg">
              <Info className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="text-xs font-display font-bold text-gray-200 uppercase tracking-wider">
                Token Bucket Traffic Shaping
              </h3>
              <p className="text-[11px] text-gray-400 leading-relaxed">
                Our traffic shaper assigns buckets to each tracked IP address per route pattern. Buckets refill dynamically based on the rule window. If a bucket empties, subsequent requests suffer an immediate 429 Too Many Requests response, triggering security indicators and temporary client IP quarantines.
              </p>
            </div>
          </div>
        </div>

        {/* Simulator & Clients Tracker (Right 5 Columns) */}
        <div className="xl:col-span-5 space-y-6">
          
          {/* Traffic Burst Simulator */}
          <div className="bg-cyber-card border border-cyber-border rounded-xl shadow-lg flex flex-col overflow-hidden">
            <div className="p-5 border-b border-cyber-border bg-cyber-dark/40 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Terminal className="w-4 h-4 text-brand-blue" />
                <h2 className="text-xs uppercase tracking-wider font-display font-bold text-gray-300">
                  Rate Limit Burst Simulator
                </h2>
              </div>
            </div>

            {/* Template shortcuts */}
            <div className="p-4 border-b border-cyber-border bg-cyber-dark/20">
              <div className="text-[10px] font-mono text-gray-500 mb-2 uppercase font-bold">
                Select Client Burst Profile Templates
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => fillTemplate("bruteforce")}
                  className="px-2 py-1 bg-cyber-dark hover:bg-red-500/10 border border-cyber-border hover:border-red-500/30 text-gray-300 hover:text-red-400 font-mono text-[9px] rounded transition cursor-pointer"
                >
                  Auth Bruteforce (12 Req)
                </button>
                <button
                  type="button"
                  onClick={() => fillTemplate("crawler")}
                  className="px-2 py-1 bg-cyber-dark hover:bg-amber-500/10 border border-cyber-border hover:border-amber-500/30 text-gray-300 hover:text-amber-400 font-mono text-[9px] rounded transition cursor-pointer"
                >
                  Admin Scanning (15 Req)
                </button>
                <button
                  type="button"
                  onClick={() => fillTemplate("uploader")}
                  className="px-2 py-1 bg-cyber-dark hover:bg-yellow-500/10 border border-cyber-border hover:border-yellow-500/30 text-gray-300 hover:text-yellow-400 font-mono text-[9px] rounded transition cursor-pointer"
                >
                  Heavy Uploads (5 Req)
                </button>
                <button
                  type="button"
                  onClick={() => fillTemplate("analytics")}
                  className="px-2 py-1 bg-cyber-dark hover:bg-blue-500/10 border border-cyber-border hover:border-blue-500/30 text-gray-300 hover:text-brand-blue font-mono text-[9px] rounded transition cursor-pointer"
                >
                  Dashboard Polling (40 Req)
                </button>
                <button
                  type="button"
                  onClick={() => fillTemplate("safe")}
                  className="px-2 py-1 bg-cyber-dark hover:bg-green-500/10 border border-cyber-border hover:border-green-500/30 text-gray-300 hover:text-green-400 font-mono text-[9px] rounded transition cursor-pointer"
                >
                  Standard Browsing (3 Req)
                </button>
              </div>
            </div>

            {/* Inputs and Burst Fire Button */}
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[9px] font-mono text-gray-500 uppercase font-semibold">Simulated IP</label>
                  <input
                    type="text"
                    value={simIp}
                    onChange={(e) => setSimIp(e.target.value)}
                    className="w-full bg-cyber-dark border border-cyber-border rounded px-3 py-1.5 font-mono text-xs text-gray-300 focus:outline-none focus:border-brand-blue"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-mono text-gray-500 uppercase font-semibold">Target Route</label>
                  <input
                    type="text"
                    value={simPath}
                    onChange={(e) => setSimPath(e.target.value)}
                    className="w-full bg-cyber-dark border border-cyber-border rounded px-3 py-1.5 font-mono text-xs text-gray-300 focus:outline-none focus:border-brand-blue"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between items-center text-[9px] font-mono text-gray-500 uppercase font-semibold">
                  <span>Burst Packets Count</span>
                  <span className="text-brand-blue font-bold">{simCount} requests</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="50"
                  value={simCount}
                  onChange={(e) => setSimCount(Number(e.target.value))}
                  className="w-full accent-brand-blue h-1.5 bg-cyber-dark border border-cyber-border rounded"
                />
              </div>

              <button
                type="button"
                onClick={handleRunSimulation}
                disabled={simulating || !simPath.trim()}
                className="w-full py-2 bg-brand-blue hover:bg-brand-blue/90 disabled:bg-cyber-border disabled:text-gray-500 text-white rounded font-mono font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition"
              >
                {simulating ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Emitting Traffic Burst...</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4 animate-bounce" />
                    <span>Trigger Client Burst</span>
                  </>
                )}
              </button>

              {/* Console logs box */}
              {simSummary && (
                <div className={`p-4 border rounded-lg space-y-2.5 ${
                  simBlocked 
                    ? "bg-red-500/10 border-red-500/30 text-red-200" 
                    : "bg-green-500/10 border-green-500/30 text-green-200"
                }`}>
                  <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase">
                    {simBlocked ? (
                      <ShieldAlert className="w-4 h-4 text-red-400" />
                    ) : (
                      <ShieldCheck className="w-4 h-4 text-green-400" />
                    )}
                    <span>{simBlocked ? "Gateway Auto-Block Triggered" : "Gateway Green Transit"}</span>
                  </div>

                  <p className="text-xs text-gray-300 font-sans leading-relaxed">
                    {simSummary}
                  </p>

                  <div className="space-y-1.5 max-h-[120px] overflow-y-auto font-mono text-[9px] border-t border-cyber-border/40 pt-2.5">
                    {simLogs.map((log, index) => (
                      <div key={index} className="flex items-center justify-between text-gray-400 py-0.5">
                        <span className="flex items-center gap-1.5">
                          <span className={`w-1 h-1 rounded-full ${log.action === "Blocked" ? "bg-red-500" : "bg-green-500"}`}></span>
                          <span>{log.timestamp}</span>
                          <span className="text-gray-600">[{log.ip}]</span>
                        </span>
                        <span className={`font-bold ${log.action === "Blocked" ? "text-red-400" : "text-green-400"}`}>
                          {log.action} {log.remaining < 9999 ? `(rem: ${log.remaining})` : ""}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Tracked Clients IP Panel */}
          <div className="bg-cyber-card border border-cyber-border rounded-xl shadow-lg flex flex-col overflow-hidden">
            <div className="p-5 border-b border-cyber-border bg-cyber-dark/40 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <History className="w-4 h-4 text-brand-blue" />
                <h2 className="text-xs uppercase tracking-wider font-display font-bold text-gray-300">
                  Tracked Client IP Quarantines
                </h2>
              </div>

              <button
                type="button"
                onClick={handleResetClients}
                className="px-2 py-1 border border-red-500/30 text-red-400 hover:bg-red-500 hover:text-white rounded text-[9px] font-mono cursor-pointer transition"
              >
                Flush Tracker
              </button>
            </div>

            <div className="p-5 max-h-[340px] overflow-y-auto divide-y divide-cyber-border/40">
              {clients.map((client, idx) => {
                const now = Date.now();
                const isBlocked = client.blockedUntil > now;
                const blockRemainingMs = isBlocked ? client.blockedUntil - now : 0;
                
                return (
                  <div key={idx} className="py-3 flex flex-col gap-1.5 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <div className="flex items-center gap-1.5 font-bold">
                        <span className={`w-1.5 h-1.5 rounded-full ${isBlocked ? "bg-red-500 animate-pulse" : "bg-green-500"}`}></span>
                        <span className="text-gray-200">{client.ip}</span>
                      </div>

                      <span className={`text-[9px] px-1 rounded font-bold uppercase ${
                        isBlocked ? "bg-red-500/10 text-red-400 border border-red-500/20" : "bg-green-500/10 text-green-400 border border-green-500/20"
                      }`}>
                        {isBlocked ? "Banned" : "Safe"}
                      </span>
                    </div>

                    <div className="flex justify-between text-[10px] font-mono text-gray-500">
                      <span>Target: <code className="text-gray-300">{client.path}</code></span>
                      <span className="text-right">Hits Count: <strong className="text-amber-400">{client.requestCount}</strong></span>
                    </div>

                    {isBlocked && (
                      <div className="space-y-1">
                        <div className="flex justify-between text-[8px] font-mono text-red-400 font-bold">
                          <span>Quarantine duration remaining:</span>
                          <span>{(blockRemainingMs / 1000).toFixed(0)} seconds</span>
                        </div>
                        <div className="w-full bg-cyber-dark rounded-full h-1 border border-cyber-border overflow-hidden">
                          <div 
                            className="bg-red-500 h-full transition-all duration-1000"
                            style={{ width: `${Math.min(100, (blockRemainingMs / 30000) * 100)}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

              {!clients.length && (
                <div className="py-12 text-center text-gray-500 font-mono text-[10px] space-y-1.5">
                  <UserCheck className="w-6 h-6 text-gray-600 mx-auto" />
                  <div>No clients currently tracked in security registers.</div>
                </div>
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
