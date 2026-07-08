import React, { useState, useEffect, useRef } from "react";
import { 
  Activity, 
  Wifi, 
  Settings, 
  AlertTriangle, 
  CheckCircle2, 
  Zap, 
  RefreshCw, 
  Play, 
  Square, 
  Search, 
  Globe, 
  ShieldAlert, 
  Server, 
  Sliders, 
  X, 
  Radio,
  ArrowDown,
  ArrowUp,
  Cpu,
  CornerDownRight,
  Filter,
  Shield,
  Trash2
} from "lucide-react";

interface TrafficPoint {
  time: string;
  ingress: number;
  egress: number;
  latency: number;
  packets: number;
}

interface Packet {
  id: string;
  timestamp: string;
  source: string;
  destination: string;
  protocol: string;
  length: number;
  info: string;
  status: "allowed" | "blocked";
  severity: "High" | "Medium" | "Low";
}

interface TrafficControls {
  rateLimit: number;
  ddosMode: boolean;
  blockedIpsCount: number;
  blockedIps: string[];
}

export default function TrafficAnalysisView() {
  const [history, setHistory] = useState<TrafficPoint[]>([]);
  const [controls, setControls] = useState<TrafficControls>({
    rateLimit: 1500,
    ddosMode: false,
    blockedIpsCount: 0,
    blockedIps: []
  });

  const [packets, setPackets] = useState<Packet[]>([]);
  const [loading, setLoading] = useState(true);
  const [isLiveActive, setIsLiveActive] = useState(true);
  
  // Filtering and search states
  const [packetSearch, setPacketSearch] = useState("");
  const [selectedProtocol, setSelectedProtocol] = useState<string>("All");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  
  // Firewall rule input
  const [newBlockIp, setNewBlockIp] = useState("");
  
  // Routing simulation
  const [tracerouteHost, setTracerouteHost] = useState("api.securegate.net");
  const [isTracing, setIsTracing] = useState(false);
  const [traceLogs, setTraceLogs] = useState<string[]>([]);

  // SVG Chart ref and dimensions
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 600, height: 260 });

  // Handle container resizing
  useEffect(() => {
    if (!containerRef.current) return;
    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const { width } = entry.contentRect;
        setDimensions({ width: Math.max(300, width), height: 260 });
      }
    });
    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  // Fetch metrics & controls
  const fetchTrafficMetrics = async () => {
    try {
      const res = await fetch("/api/security/traffic/stats");
      const data = await res.json();
      if (data.history) {
        setHistory(data.history);
      }
      if (data.controls) {
        setControls(data.controls);
      }
    } catch (err) {
      console.error("Error fetching traffic metrics:", err);
    }
  };

  // Fetch packets
  const fetchPackets = async () => {
    try {
      const res = await fetch("/api/security/traffic/packets");
      const data = await res.json();
      if (data.packets) {
        setPackets(prev => {
          // Merge old and new packets, limit to 40 items
          const merged = [...data.packets, ...prev];
          return merged.slice(0, 40);
        });
      }
    } catch (err) {
      console.error("Error fetching packets:", err);
    }
  };

  // Interval for polling data
  useEffect(() => {
    fetchTrafficMetrics();
    fetchPackets();
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!isLiveActive) return;

    const timer = setInterval(() => {
      fetchTrafficMetrics();
      fetchPackets();
    }, 2500);

    return () => clearInterval(timer);
  }, [isLiveActive, controls.ddosMode]);

  // Handle posting controls
  const updateControls = async (payload: any) => {
    try {
      const res = await fetch("/api/security/traffic/control", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.controls) {
        setControls(data.controls);
      }
      fetchTrafficMetrics();
    } catch (err) {
      console.error("Error updating controls:", err);
    }
  };

  const handleRateLimitChange = (val: number) => {
    updateControls({ rateLimit: val });
  };

  const handleToggleDdos = () => {
    updateControls({ ddosMode: !controls.ddosMode });
  };

  const handleBlockIp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBlockIp.trim()) return;
    updateControls({ blockIp: newBlockIp.trim() });
    setNewBlockIp("");
  };

  const handleUnblockIp = (ip: string) => {
    updateControls({ unblockIp: ip });
  };

  const handleResetControls = () => {
    updateControls({ reset: true });
    setPackets([]);
    setTraceLogs([]);
  };

  // Traceroute action
  const handleRunTraceroute = async () => {
    if (!tracerouteHost.trim()) return;
    setIsTracing(true);
    setTraceLogs([]);

    const steps = [
      `traceroute to ${tracerouteHost.trim()} (172.217.16.142), 30 hops max, 60 byte packets`,
      ` 1  10.0.0.1 (gateway-vlan12.securegate.net)  0.345 ms  0.220 ms  0.198 ms`,
      ` 2  192.168.100.254 (isp-backbone-hop2.net)  2.410 ms  2.204 ms  2.115 ms`,
      ` 3  72.14.238.11 (edge-router-01.city-exchange.org)  8.120 ms  7.980 ms  8.002 ms`,
      ` 4  142.250.230.122 (core-routing-sea.google.com)  12.441 ms  11.890 ms  12.025 ms`,
      ` 5  216.239.54.19 (google-anycast-cdn.net)  14.321 ms  14.101 ms  13.998 ms`,
      ` 6  ${tracerouteHost.trim()} (target-active.securegate.net)  15.202 ms [ICMP Destination Reachable]`
    ];

    for (let i = 0; i < steps.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 500));
      setTraceLogs(prev => [...prev, steps[i]]);
    }
    setIsTracing(false);
  };

  // Chart computations
  const maxIngressVal = Math.max(...history.map(h => h.ingress), 100);
  const maxEgressVal = Math.max(...history.map(h => h.egress), 100);
  const maxVal = Math.max(maxIngressVal, maxEgressVal, controls.rateLimit * 1.1, 1000);

  const paddingLeft = 45;
  const paddingRight = 15;
  const paddingTop = 25;
  const paddingBottom = 30;

  const chartWidth = dimensions.width - paddingLeft - paddingRight;
  const chartHeight = dimensions.height - paddingTop - paddingBottom;

  const getX = (index: number) => {
    if (history.length <= 1) return paddingLeft;
    return paddingLeft + (index / (history.length - 1)) * chartWidth;
  };

  const getY = (val: number) => {
    return paddingTop + chartHeight - (val / maxVal) * chartHeight;
  };

  // Build SVG Paths for Area & Line
  let ingressPath = "";
  let egressPath = "";
  let ingressAreaPath = "";
  let egressAreaPath = "";

  if (history.length > 0) {
    // Ingress Line & Area
    ingressPath = `M ${getX(0)} ${getY(history[0].ingress)}`;
    ingressAreaPath = `M ${getX(0)} ${getY(0)} L ${getX(0)} ${getY(history[0].ingress)}`;

    for (let i = 1; i < history.length; i++) {
      ingressPath += ` L ${getX(i)} ${getY(history[i].ingress)}`;
      ingressAreaPath += ` L ${getX(i)} ${getY(history[i].ingress)}`;
    }
    ingressAreaPath += ` L ${getX(history.length - 1)} ${getY(0)} Z`;

    // Egress Line & Area
    egressPath = `M ${getX(0)} ${getY(history[0].egress)}`;
    egressAreaPath = `M ${getX(0)} ${getY(0)} L ${getX(0)} ${getY(history[0].egress)}`;

    for (let i = 1; i < history.length; i++) {
      egressPath += ` L ${getX(i)} ${getY(history[i].egress)}`;
      egressAreaPath += ` L ${getX(i)} ${getY(history[i].egress)}`;
    }
    egressAreaPath += ` L ${getX(history.length - 1)} ${getY(0)} Z`;
  }

  // Live Metrics
  const currentIngress = history.length > 0 ? history[history.length - 1].ingress : 0;
  const currentEgress = history.length > 0 ? history[history.length - 1].egress : 0;
  const currentLatency = history.length > 0 ? history[history.length - 1].latency : 0;
  const currentPackets = history.length > 0 ? history[history.length - 1].packets : 0;

  // Filtered Packet stream
  const filteredPackets = packets.filter(p => {
    const matchesSearch = p.source.toLowerCase().includes(packetSearch.toLowerCase()) || 
                          p.info.toLowerCase().includes(packetSearch.toLowerCase()) || 
                          p.protocol.toLowerCase().includes(packetSearch.toLowerCase());
    
    const matchesProtocol = selectedProtocol === "All" || p.protocol.toUpperCase().includes(selectedProtocol.toUpperCase());
    const matchesStatus = statusFilter === "All" || p.status === statusFilter;

    return matchesSearch && matchesProtocol && matchesStatus;
  });

  // Calculate Protocol Distributions
  const totalProtocolCount = packets.length || 1;
  const protocolBreakdown = packets.reduce((acc, p) => {
    const proto = p.protocol.toUpperCase().includes("SYN") ? "TCP" : p.protocol;
    acc[proto] = (acc[proto] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="space-y-6 animate-in fade-in duration-300" id="traffic-analysis-view">
      
      {/* Banner / Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-cyber-card border border-cyber-border rounded-xl p-5 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-brand-blue/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="space-y-1 relative z-10">
          <div className="flex items-center gap-2 text-brand-blue">
            <Activity className="w-5 h-5 animate-pulse text-cyan-400" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400">NETWORK TUNNEL MONITOR</span>
          </div>
          <h2 className="text-lg font-display font-bold text-gray-100">Midnight Operator Traffic Analyzer</h2>
          <p className="text-xs text-gray-500">
            Real-time deep packet capture, firewall access logs, routing diagnostics, and dynamic bandwidth traffic constraints.
          </p>
        </div>
        
        <div className="flex items-center gap-2.5 z-10">
          <button
            onClick={() => setIsLiveActive(!isLiveActive)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-mono transition duration-200 cursor-pointer ${
              isLiveActive 
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400" 
                : "bg-gray-500/10 border-gray-500/20 text-gray-400"
            }`}
          >
            {isLiveActive ? (
              <>
                <Radio className="w-3.5 h-3.5 animate-pulse" />
                <span>LIVE FEED ACTIVE</span>
              </>
            ) : (
              <>
                <X className="w-3.5 h-3.5" />
                <span>FEED PAUSED</span>
              </>
            )}
          </button>
          
          <button
            onClick={handleResetControls}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-cyber-border bg-cyber-dark hover:bg-cyber-border/40 text-gray-400 hover:text-white text-xs font-mono transition duration-200 cursor-pointer"
            title="Reset Traffic Parameters"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">RESET STATE</span>
          </button>
        </div>
      </div>

      {/* Grid: Indicators */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Ingress throughput */}
        <div className="bg-cyber-card border border-cyber-border p-4 rounded-xl flex items-center justify-between relative overflow-hidden group">
          <div className="space-y-1">
            <span className="text-[10px] text-gray-500 uppercase tracking-wider font-mono">Ingress Volume</span>
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-bold font-display text-cyan-400">{currentIngress}</span>
              <span className="text-[10px] text-gray-500 font-mono">KB/s</span>
            </div>
            <div className="flex items-center gap-1 text-[9px] font-mono text-gray-400">
              <ArrowDown className="w-3 h-3 text-cyan-400" />
              <span>Throughput Limit: {controls.rateLimit} KB/s</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-cyan-400/10 border border-cyan-400/20 flex items-center justify-center text-cyan-400">
            <ArrowDown className="w-5 h-5 animate-bounce" />
          </div>
        </div>

        {/* Egress throughput */}
        <div className="bg-cyber-card border border-cyber-border p-4 rounded-xl flex items-center justify-between relative overflow-hidden group">
          <div className="space-y-1">
            <span className="text-[10px] text-gray-500 uppercase tracking-wider font-mono">Egress Volume</span>
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-bold font-display text-emerald-400">{currentEgress}</span>
              <span className="text-[10px] text-gray-500 font-mono">KB/s</span>
            </div>
            <div className="flex items-center gap-1 text-[9px] font-mono text-gray-400">
              <ArrowUp className="w-3 h-3 text-emerald-400" />
              <span>Handoff Peak: {Math.max(...history.map(h => h.egress), 150)} KB/s</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <ArrowUp className="w-5 h-5" />
          </div>
        </div>

        {/* Latency */}
        <div className={`bg-cyber-card border p-4 rounded-xl flex items-center justify-between relative overflow-hidden transition-all duration-300 ${
          controls.ddosMode ? "border-red-500/30 bg-red-950/5" : "border-cyber-border"
        }`}>
          <div className="space-y-1">
            <span className="text-[10px] text-gray-500 uppercase tracking-wider font-mono">Gate Latency</span>
            <div className="flex items-baseline gap-1">
              <span className={`text-xl font-bold font-display ${controls.ddosMode ? "text-red-400" : "text-amber-400"}`}>
                {currentLatency}
              </span>
              <span className="text-[10px] text-gray-500 font-mono">ms</span>
            </div>
            <span className={`text-[9px] font-mono block ${controls.ddosMode ? "text-red-500 font-bold" : "text-gray-500"}`}>
              {controls.ddosMode ? "Buffer Queues Exhausted" : "Operational Standard (Excellent)"}
            </span>
          </div>
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
            controls.ddosMode ? "bg-red-500/10 border border-red-500/20 text-red-400" : "bg-amber-500/10 border border-amber-500/20 text-amber-400"
          }`}>
            <Wifi className={`w-5 h-5 ${controls.ddosMode ? "animate-ping" : ""}`} />
          </div>
        </div>

        {/* Live Packets */}
        <div className="bg-cyber-card border border-cyber-border p-4 rounded-xl flex items-center justify-between relative overflow-hidden group">
          <div className="space-y-1">
            <span className="text-[10px] text-gray-500 uppercase tracking-wider font-mono">Live Packets/sec</span>
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-bold font-display text-purple-400">{currentPackets}</span>
              <span className="text-[10px] text-gray-500 font-mono">pps</span>
            </div>
            <div className="text-[9px] font-mono text-gray-500 flex items-center gap-1">
              <Cpu className="w-3 h-3 text-purple-400" />
              <span>Ingress Frames: {(currentPackets * 0.6).toFixed(0)} pps</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
            <Activity className="w-5 h-5 animate-pulse" />
          </div>
        </div>

      </div>

      {/* Main Grid: Live Area Chart & Traffic Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Real-time Bezier Ingress/Egress Chart */}
        <div className="lg:col-span-8 bg-cyber-card border border-cyber-border rounded-xl p-5 shadow-lg flex flex-col justify-between" ref={containerRef}>
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 border-b border-cyber-border/40 pb-3">
              <div>
                <h3 className="text-xs uppercase tracking-wider font-display font-bold text-gray-200 flex items-center gap-2">
                  Real-Time Traffic Stream Volume
                  <span className="flex h-1.5 w-1.5 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-cyan-400"></span>
                  </span>
                </h3>
                <p className="text-[11px] text-gray-500">
                  Dynamic area charting comparing ingress (incoming) and egress (outgoing) bandwidth streams.
                </p>
              </div>
              
              <div className="flex items-center gap-3.5 text-[10px] font-mono">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-1.5 bg-cyan-400 rounded-sm inline-block"></span>
                  <span className="text-gray-300 font-bold">Ingress</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-1.5 bg-emerald-400 rounded-sm inline-block"></span>
                  <span className="text-gray-300 font-bold">Egress</span>
                </div>
              </div>
            </div>

            {loading ? (
              <div className="h-60 flex flex-col items-center justify-center gap-2 font-mono text-xs text-gray-500">
                <RefreshCw className="w-5 h-5 animate-spin text-brand-blue" />
                <span>Synchronizing network buffer streams...</span>
              </div>
            ) : history.length === 0 ? (
              <div className="h-60 flex flex-col items-center justify-center text-center gap-2 font-mono text-xs text-gray-500 border border-dashed border-cyber-border rounded-lg">
                <Sliders className="w-6 h-6 text-gray-600" />
                <span>No active telemetry logs loaded. Ensure live feed is turned on.</span>
              </div>
            ) : (
              <div className="relative overflow-visible">
                <svg width={dimensions.width} height={dimensions.height} className="overflow-visible">
                  {/* Grid Lines */}
                  {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
                    const y = paddingTop + ratio * chartHeight;
                    const valueLabel = Math.round(maxVal - ratio * maxVal);
                    return (
                      <g key={idx}>
                        <line 
                          x1={paddingLeft} 
                          y1={y} 
                          x2={dimensions.width - paddingRight} 
                          y2={y} 
                          stroke="#141d2e" 
                          strokeDasharray={idx === 4 ? "0" : "3 3"} 
                        />
                        <text 
                          x={paddingLeft - 8} 
                          y={y + 3} 
                          fill="#475569" 
                          className="text-[9px] font-mono" 
                          textAnchor="end"
                        >
                          {valueLabel >= 1000 ? `${(valueLabel / 1000).toFixed(1)}M` : `${valueLabel}`}
                        </text>
                      </g>
                    );
                  })}

                  {/* Vertical time axis indicators */}
                  {history.map((pt, idx) => {
                    if (idx % 4 !== 0) return null;
                    const x = getX(idx);
                    return (
                      <g key={idx}>
                        <line 
                          x1={x} 
                          y1={paddingTop} 
                          x2={x} 
                          y2={paddingTop + chartHeight} 
                          stroke="#141d2e" 
                          strokeDasharray="2 2" 
                        />
                        <text 
                          x={x} 
                          y={paddingTop + chartHeight + 16} 
                          fill="#475569" 
                          className="text-[8px] font-mono" 
                          textAnchor="middle"
                        >
                          {pt.time}
                        </text>
                      </g>
                    );
                  })}

                  {/* Gradient defs for neat areas */}
                  <defs>
                    <linearGradient id="ingressGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#00e5ff" stopOpacity="0.15" />
                      <stop offset="100%" stopColor="#00e5ff" stopOpacity="0.0" />
                    </linearGradient>
                    <linearGradient id="egressGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" stopOpacity="0.1" />
                      <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {/* Rate limit reference threshold line */}
                  <line 
                    x1={paddingLeft} 
                    y1={getY(controls.rateLimit)} 
                    x2={dimensions.width - paddingRight} 
                    y2={getY(controls.rateLimit)} 
                    stroke="#ef4444" 
                    strokeWidth="1" 
                    strokeDasharray="5 4" 
                    className="opacity-70"
                  />
                  <text 
                    x={dimensions.width - paddingRight - 4} 
                    y={getY(controls.rateLimit) - 5} 
                    fill="#f87171" 
                    className="text-[8px] font-mono font-bold" 
                    textAnchor="end"
                  >
                    Rate Cap: {controls.rateLimit} KB/s
                  </text>

                  {/* Egress Area & Stroke */}
                  {egressAreaPath && (
                    <path d={egressAreaPath} fill="url(#egressGrad)" className="transition-all duration-300" />
                  )}
                  {egressPath && (
                    <path d={egressPath} fill="none" stroke="#10b981" strokeWidth="1.5" strokeLinecap="round" className="transition-all duration-300" />
                  )}

                  {/* Ingress Area & Stroke */}
                  {ingressAreaPath && (
                    <path d={ingressAreaPath} fill="url(#ingressGrad)" className="transition-all duration-300" />
                  )}
                  {ingressPath && (
                    <path d={ingressPath} fill="none" stroke="#00e5ff" strokeWidth="2" strokeLinecap="round" className="transition-all duration-300" />
                  )}

                  {/* Active end point pulsers */}
                  {history.length > 0 && (
                    <>
                      <circle 
                        cx={getX(history.length - 1)} 
                        cy={getY(currentIngress)} 
                        r="4" 
                        fill="#00e5ff" 
                        stroke="#05070f" 
                        strokeWidth="1.5" 
                      />
                      <circle 
                        cx={getX(history.length - 1)} 
                        cy={getY(currentEgress)} 
                        r="3.5" 
                        fill="#10b981" 
                        stroke="#05070f" 
                        strokeWidth="1.5" 
                      />
                    </>
                  )}
                </svg>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between text-[10px] font-mono text-gray-500 pt-3 border-t border-cyber-border/40 mt-4">
            <span>Interval: 2.5s Polling</span>
            <span>Scale Resolution: KB/s vs Time</span>
          </div>
        </div>

        {/* Tactical Control Room (Load / Cap / Blocks) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Tactical Rate Limiting & Attacks */}
          <div className="bg-cyber-card border border-cyber-border rounded-xl p-5 shadow-lg space-y-4">
            <div className="flex items-center gap-2 border-b border-cyber-border/40 pb-3">
              <Sliders className="w-4 h-4 text-cyan-400" />
              <h4 className="text-xs font-mono font-bold uppercase text-gray-200 tracking-wider">Gateway Controller</h4>
            </div>

            {/* DDoS Attack switch */}
            <div className={`p-3.5 rounded-xl border transition-all duration-200 ${
              controls.ddosMode 
                ? "bg-red-500/10 border-red-500/30 text-red-400" 
                : "bg-cyber-dark/60 border-cyber-border text-gray-300"
            }`}>
              <div className="flex items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="text-xs font-bold font-mono uppercase tracking-wider flex items-center gap-1.5">
                    {controls.ddosMode && <span className="w-2 h-2 rounded-full bg-red-500 animate-ping inline-block"></span>}
                    <span>DDoS Simulation Mode</span>
                  </div>
                  <p className="text-[10px] text-gray-500 leading-relaxed">
                    Force incoming UDP/SYN traffic flood to test gateway resilience and rate capping policies.
                  </p>
                </div>

                <button
                  onClick={handleToggleDdos}
                  className={`px-3 py-1.5 rounded-lg font-mono text-[10px] font-bold uppercase cursor-pointer transition ${
                    controls.ddosMode 
                      ? "bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-500/20" 
                      : "bg-cyber-border hover:bg-cyber-border-highlight text-gray-400 hover:text-white"
                  }`}
                >
                  {controls.ddosMode ? "STOP" : "START"}
                </button>
              </div>
            </div>

            {/* Ingress Rate Limiter slider */}
            <div className="space-y-2">
              <div className="flex justify-between items-center font-mono text-[10px]">
                <span className="text-gray-400">Ingress Rate Cap:</span>
                <span className="text-cyan-400 font-bold">{controls.rateLimit} KB/s</span>
              </div>
              <input 
                type="range" 
                min="200" 
                max="4000" 
                step="100"
                value={controls.rateLimit}
                onChange={(e) => handleRateLimitChange(parseInt(e.target.value))}
                className="w-full h-1.5 bg-cyber-dark border border-cyber-border rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
              <div className="flex justify-between items-center text-[9px] font-mono text-gray-500">
                <span>Tight (200 KB/s)</span>
                <span>Standard (1500)</span>
                <span>Unrestricted (4000)</span>
              </div>
            </div>
          </div>

          {/* Firewall rules IP Blocks */}
          <div className="bg-cyber-card border border-cyber-border rounded-xl p-5 shadow-lg space-y-4">
            <div className="flex items-center gap-2 border-b border-cyber-border/40 pb-3">
              <Shield className="w-4 h-4 text-cyan-400" />
              <h4 className="text-xs font-mono font-bold uppercase text-gray-200 tracking-wider">Firewall Rule Policies</h4>
            </div>

            <form onSubmit={handleBlockIp} className="flex gap-2">
              <input 
                type="text" 
                placeholder="Block IP e.g. 185.234.216.34" 
                value={newBlockIp}
                onChange={(e) => setNewBlockIp(e.target.value)}
                className="flex-1 bg-cyber-dark border border-cyber-border rounded-lg px-2.5 py-1.5 text-xs text-gray-300 font-mono focus:outline-none focus:border-cyan-400/80"
              />
              <button 
                type="submit" 
                className="bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white border border-red-500/20 px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold transition cursor-pointer"
              >
                BLOCK
              </button>
            </form>

            {/* Blocked IP List */}
            <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
              {controls.blockedIps.length === 0 ? (
                <p className="text-[10px] text-gray-500 font-mono italic text-center py-2.5 border border-dashed border-cyber-border/80 rounded-lg">
                  No explicit IP bans configured.
                </p>
              ) : (
                controls.blockedIps.map((ip) => (
                  <div key={ip} className="flex items-center justify-between bg-cyber-dark/80 border border-cyber-border px-2.5 py-1.5 rounded-lg text-[10px] font-mono">
                    <span className="text-red-400 font-bold">{ip}</span>
                    <button 
                      onClick={() => handleUnblockIp(ip)}
                      className="text-gray-500 hover:text-cyan-400 transition cursor-pointer"
                      title="Unblock IP"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

      </div>

      {/* Grid: Traceroute and Protocol Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Diagnostic traceroute */}
        <div className="lg:col-span-7 bg-cyber-card border border-cyber-border rounded-xl p-5 shadow-lg space-y-4">
          <div className="flex items-center justify-between border-b border-cyber-border/40 pb-3">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-cyan-400" />
              <h4 className="text-xs font-mono font-bold uppercase text-gray-200 tracking-wider">Route Diagnostics (ICMP Trace)</h4>
            </div>
            <span className="text-[9px] font-mono text-gray-500">Live Port Ping</span>
          </div>

          <div className="flex gap-2">
            <input 
              type="text" 
              value={tracerouteHost} 
              onChange={(e) => setTracerouteHost(e.target.value)}
              placeholder="Enter host or IP address" 
              className="flex-1 bg-cyber-dark border border-cyber-border rounded-lg px-2.5 py-1.5 text-xs text-gray-300 font-mono focus:outline-none focus:border-cyan-400/80"
              disabled={isTracing}
            />
            <button 
              onClick={handleRunTraceroute}
              disabled={isTracing}
              className="bg-cyan-400 hover:bg-cyan-500 text-black px-4 py-1.5 rounded-lg text-xs font-mono font-bold transition cursor-pointer disabled:opacity-50"
            >
              {isTracing ? "TRACING..." : "TRACE ROUTE"}
            </button>
          </div>

          <div className="bg-[#05070f] border border-cyber-border rounded-lg p-3.5 font-mono text-[10px] text-gray-400 space-y-1 h-36 overflow-y-auto">
            {traceLogs.length === 0 ? (
              <div className="h-full flex items-center justify-center text-gray-600 italic">
                Input host and launch query diagnostics.
              </div>
            ) : (
              traceLogs.map((log, idx) => (
                <div key={idx} className="flex items-start gap-1">
                  {idx > 0 && <CornerDownRight className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />}
                  <span className={`${idx === 0 ? "text-cyan-400 font-bold" : "text-gray-300"}`}>{log}</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Traffic Protocol Breakdowns */}
        <div className="lg:col-span-5 bg-cyber-card border border-cyber-border rounded-xl p-5 shadow-lg space-y-4">
          <div className="flex items-center justify-between border-b border-cyber-border/40 pb-3">
            <div className="flex items-center gap-2">
              <Server className="w-4 h-4 text-cyan-400" />
              <h4 className="text-xs font-mono font-bold uppercase text-gray-200 tracking-wider">Protocol Density Breakdowns</h4>
            </div>
            <span className="text-[9px] font-mono text-gray-500">Telemetry Audit</span>
          </div>

          <div className="space-y-3.5">
            {Object.keys(protocolBreakdown).length === 0 ? (
              <p className="text-[10px] text-gray-500 font-mono italic text-center py-8">
                Awaiting dynamic frames sequence...
              </p>
            ) : (
              Object.entries(protocolBreakdown).map(([proto, count]) => {
                const percentage = Math.round((Number(count) / totalProtocolCount) * 100);
                return (
                  <div key={proto} className="space-y-1">
                    <div className="flex justify-between items-center text-[10px] font-mono">
                      <span className="text-gray-300 font-bold">{proto}</span>
                      <span className="text-cyan-400">{count} frames ({percentage}%)</span>
                    </div>
                    <div className="h-2 w-full bg-cyber-dark rounded-full overflow-hidden border border-cyber-border/40 relative">
                      <div 
                        className={`h-full transition-all duration-500 ${
                          proto === "HTTPS" ? "bg-cyan-400" :
                          proto === "WebSocket" ? "bg-purple-400" :
                          proto === "gRPC" ? "bg-emerald-400" :
                          proto === "DNS" ? "bg-amber-400" :
                          "bg-blue-500"
                        }`}
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>

      {/* Packet capture logs */}
      <div className="bg-cyber-card border border-cyber-border rounded-xl p-5 shadow-lg space-y-4">
        
        {/* Filter controls header */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 border-b border-cyber-border/40 pb-4">
          <div className="space-y-1">
            <h3 className="text-xs uppercase tracking-wider font-display font-bold text-gray-200 flex items-center gap-2">
              Live Deep Packet Inspection Consoles
              <span className="px-2 py-0.5 rounded text-[8px] bg-cyan-400/10 text-cyan-400 border border-cyan-400/20 font-mono">TCPDUMP ACTIVE</span>
            </h3>
            <p className="text-[11px] text-gray-500">
              Filtered lists of live network packet segments received by secure administrative tunnel ingress interfaces.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Search input */}
            <div className="relative">
              <Search className="absolute left-2.5 top-2 w-3.5 h-3.5 text-gray-500" />
              <input 
                type="text" 
                placeholder="Search Src, Protocol, Info..." 
                value={packetSearch}
                onChange={(e) => setPacketSearch(e.target.value)}
                className="bg-cyber-dark border border-cyber-border rounded-lg pl-8 pr-3 py-1.5 text-xs text-gray-300 font-mono focus:outline-none focus:border-cyan-400/80 w-52"
              />
            </div>

            {/* Protocol select */}
            <div className="flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-gray-500" />
              <select 
                value={selectedProtocol}
                onChange={(e) => setSelectedProtocol(e.target.value)}
                className="bg-cyber-dark border border-cyber-border rounded-lg px-2.5 py-1.5 text-xs font-mono text-gray-300 focus:outline-none focus:border-cyan-400 cursor-pointer"
              >
                <option value="All">All Protocols</option>
                <option value="HTTPS">HTTPS</option>
                <option value="WebSocket">WebSocket</option>
                <option value="gRPC">gRPC</option>
                <option value="DNS">DNS</option>
                <option value="TCP">TCP</option>
              </select>
            </div>

            {/* Status select */}
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-cyber-dark border border-cyber-border rounded-lg px-2.5 py-1.5 text-xs font-mono text-gray-300 focus:outline-none focus:border-cyan-400 cursor-pointer"
            >
              <option value="All">All Actions</option>
              <option value="allowed">Allowed Only</option>
              <option value="blocked">Blocked Only</option>
            </select>
          </div>
        </div>

        {/* Live Packet capture entries table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono text-[11px] min-w-[700px]">
            <thead>
              <tr className="border-b border-cyber-border/40 text-gray-500 text-[10px] uppercase pb-2">
                <th className="py-2.5 font-bold">TIMESTAMP</th>
                <th className="py-2.5 font-bold">PROTOCOL</th>
                <th className="py-2.5 font-bold">SOURCE</th>
                <th className="py-2.5 font-bold">DESTINATION</th>
                <th className="py-2.5 font-bold">LENGTH</th>
                <th className="py-2.5 font-bold">STATUS</th>
                <th className="py-2.5 font-bold">INFO SUMMARY</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cyber-border/20 text-gray-300">
              {filteredPackets.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-gray-500 italic">
                    No packet records matched the filtered query parameters.
                  </td>
                </tr>
              ) : (
                filteredPackets.map((pkt) => (
                  <tr key={pkt.id} className="hover:bg-cyber-dark/40 transition">
                    <td className="py-2.5 text-gray-500 font-bold">{pkt.timestamp}</td>
                    <td className="py-2.5">
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                        pkt.protocol.includes("SYN") ? "bg-red-500/10 text-red-400 border border-red-500/15" :
                        pkt.protocol === "HTTPS" ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/15" :
                        pkt.protocol === "WebSocket" ? "bg-purple-500/10 text-purple-400 border border-purple-500/15" :
                        pkt.protocol === "gRPC" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/15" :
                        pkt.protocol === "DNS" ? "bg-amber-500/10 text-amber-400 border border-amber-500/15" :
                        "bg-blue-500/10 text-blue-400 border border-blue-500/15"
                      }`}>
                        {pkt.protocol}
                      </span>
                    </td>
                    <td className="py-2.5 font-bold text-gray-200">{pkt.source}</td>
                    <td className="py-2.5 text-gray-400">{pkt.destination}</td>
                    <td className="py-2.5 text-gray-400">{pkt.length} B</td>
                    <td className="py-2.5">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                        pkt.status === "blocked" 
                          ? "bg-red-500/10 text-red-400 border border-red-500/20" 
                          : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                      }`}>
                        {pkt.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-2.5 text-gray-300 max-w-sm truncate" title={pkt.info}>
                      {pkt.info}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
}
