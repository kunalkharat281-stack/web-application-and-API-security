import { useState, useEffect } from "react";
import { 
  Users, 
  Cpu, 
  ShieldAlert, 
  Brain, 
  Lock, 
  ChevronRight, 
  Shield, 
  ShieldCheck, 
  RefreshCw,
  Play,
  CheckCircle,
  AlertTriangle,
  FileText,
  Search,
  ExternalLink,
  Bot,
  Download,
  FileSpreadsheet,
  Flame
} from "lucide-react";
import { jsPDF } from "jspdf";
import { Alert, IPThreat, AuditLog, APIRequestPoint } from "../types";
import { getCountryFlag } from "../utils/flags";

const MAP_COORDS: Record<string, [number, number]> = {
  "United States": [90, 65],
  "Canada": [95, 45],
  "Brazil": [140, 135],
  "Argentina": [130, 165],
  "United Kingdom": [195, 52],
  "France": [200, 62],
  "Germany": [208, 58],
  "Russia": [260, 48],
  "China": [310, 75],
  "India": [285, 95],
  "Japan": [345, 75],
  "South Korea": [338, 80],
  "Australia": [355, 155],
  "Ukraine": [232, 58],
  "Poland": [218, 55],
  "Israel": [228, 82],
  "Singapore": [312, 120],
  "Taiwan": [325, 95],
  "Turkey": [225, 72],
  "Mexico": [85, 90],
  "South Africa": [212, 155],
  "Sweden": [210, 42],
  "UAE": [245, 95],
  "Netherlands": [202, 55],
  "Spain": [192, 72]
};

interface DashboardViewProps {
  stats: any;
  alerts: Alert[];
  ipThreats: IPThreat[];
  auditLogs: AuditLog[];
  onAnalyzeAlert: (alert: Alert) => void;
  onIpLookup: (ip: string) => void;
  onBlockIp: (ip: string, block: boolean) => void;
  setActiveTab: (tab: string) => void;
  searchQuery: string;
}

export default function DashboardView({
  stats,
  alerts,
  ipThreats,
  auditLogs,
  onAnalyzeAlert,
  onIpLookup,
  onBlockIp,
  setActiveTab,
  searchQuery
}: DashboardViewProps) {
  // Keep track of active attack arcs on our flat map
  const [activeArcs, setActiveArcs] = useState<any[]>([]);
  const [processedAlertIds, setProcessedAlertIds] = useState<Set<string>>(new Set());
  const [hudText, setHudText] = useState<string>("SYSTEM SECURE - MONITORING ALL EDGE GATEWAYS");
  const [hudColor, setHudColor] = useState<string>("text-emerald-400");

  // Track and animate incoming real-time alerts on the map
  useEffect(() => {
    if (!alerts || alerts.length === 0) return;

    // Filter alerts that haven't been mapped yet
    const unmappedAlerts = alerts.filter(a => !processedAlertIds.has(a.id));

    if (unmappedAlerts.length > 0) {
      // Mark as processed
      setProcessedAlertIds(prev => {
        const next = new Set(prev);
        unmappedAlerts.forEach(a => next.add(a.id));
        return next;
      });

      // Animate the most recent alert
      const alert = unmappedAlerts[0];
      const country = alert.country || "China";
      const coords = MAP_COORDS[country] || MAP_COORDS["China"];
      
      const colors = { High: "#ef4444", Medium: "#f59e0b", Low: "#10b981" };
      const color = colors[alert.severity as keyof typeof colors] || "#3b82f6";
      const id = `arc-real-${alert.id}-${Date.now()}`;

      const newArc = {
        id,
        fromName: country,
        fromCoords: coords,
        toName: "US Secure Gateway",
        toCoords: MAP_COORDS["United States"],
        color,
        type: alert.type,
        ip: alert.ip,
        severity: alert.severity
      };

      setActiveArcs(prev => [...prev, newArc].slice(-5));
      setHudText(`ALERT DETECTED: [${alert.type.toUpperCase()}] FROM ${country} (${alert.ip}) -> GATEWAY`);
      setHudColor(alert.severity === "High" ? "text-red-400" : "text-amber-400");

      setTimeout(() => {
        setActiveArcs(prev => prev.filter(arc => arc.id !== id));
      }, 2500);
    }
  }, [alerts, processedAlertIds]);

  // Periodic fallback generator to keep map dynamic
  useEffect(() => {
    const threatTypes = [
      { type: "SQL Injection Probe", severity: "High", color: "#ef4444" },
      { type: "DDoS Flood Stream", severity: "High", color: "#ef4444" },
      { type: "Credential Stuffing", severity: "Medium", color: "#f59e0b" },
      { type: "XSS Attempt", severity: "Medium", color: "#f59e0b" },
      { type: "Directory Traversal", severity: "Medium", color: "#f59e0b" },
      { type: "API Token Bruteforce", severity: "High", color: "#ef4444" },
      { type: "Port Scan Activity", severity: "Low", color: "#10b981" }
    ];

    const fallbackInterval = setInterval(() => {
      const countryPool = Object.keys(MAP_COORDS).filter(c => c !== "United States");
      const randomCountry = countryPool[Math.floor(Math.random() * countryPool.length)];
      const threat = threatTypes[Math.floor(Math.random() * threatTypes.length)];
      const randomIp = `${Math.floor(Math.random() * 223) + 1}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
      
      const id = `arc-sim-${Date.now()}`;
      const newArc = {
        id,
        fromName: randomCountry,
        fromCoords: MAP_COORDS[randomCountry],
        toName: "US Secure Gateway",
        toCoords: MAP_COORDS["United States"],
        color: threat.color,
        type: threat.type,
        ip: randomIp,
        severity: threat.severity
      };

      setActiveArcs(prev => [...prev, newArc].slice(-5));
      setHudText(`LIVE ATTACK: [${threat.type.toUpperCase()}] FROM ${randomCountry} (${randomIp})`);
      setHudColor(threat.severity === "High" ? "text-red-400" : "text-amber-400");

      setTimeout(() => {
        setActiveArcs(prev => prev.filter(arc => arc.id !== id));
      }, 2500);

    }, 4500);

    return () => clearInterval(fallbackInterval);
  }, []);

  const [chartData, setChartData] = useState<APIRequestPoint[]>([
    { day: "May 6", get: 2400, post: 1398, put: 980, delete: 200 },
    { day: "May 7", get: 3010, post: 2210, put: 1100, delete: 400 },
    { day: "May 8", get: 2800, post: 2000, put: 1200, delete: 300 },
    { day: "May 9", get: 3500, post: 3100, put: 1800, delete: 450 },
    { day: "May 10", get: 4200, post: 3800, put: 2100, delete: 500 },
    { day: "May 11", get: 5800, post: 4800, put: 2800, delete: 600 },
    { day: "May 12", get: 6400, post: 5200, put: 3200, delete: 800 }
  ]);
  const [timeframe, setTimeframe] = useState<"This Week" | "Last Week" | "This Month">("This Week");
  const [scanning, setScanning] = useState(false);
  const [scanStep, setScanStep] = useState("");
  const [scanResults, setScanResults] = useState({
    headers: 3,
    ssl: 2,
    cors: 1,
    sensitive: 0
  });

  // Real-time scrolling API Request stream state & generator
  const [liveRequests, setLiveRequests] = useState<Array<{ id: string; method: string; path: string; status: number; ip: string; delay: number }>>([
    { id: "req-1", method: "GET", path: "/api/v1/telemetry", status: 200, ip: "192.168.1.12", delay: 45 },
    { id: "req-2", method: "POST", path: "/api/v1/auth/session", status: 201, ip: "45.77.32.11", delay: 112 },
    { id: "req-3", method: "GET", path: "/wp-content/themes", status: 404, ip: "185.234.216.34", delay: 14 }
  ]);

  useEffect(() => {
    const paths = [
      "/api/v1/telemetry", "/api/v2/payments", "/api/v1/auth/session",
      "/login.php", "/wp-admin/db_import.php", "/api/users/list",
      "/config.json", "/search.php", "/api/v2/audit-logs", "/index.html"
    ];
    const methods = ["GET", "POST", "PUT", "DELETE"];
    const statuses = [200, 201, 200, 403, 404, 500, 200];
    const ips = ["185.234.216.34", "103.216.215.109", "45.77.32.11", "89.248.165.24", "192.168.1.12"];

    const streamInterval = setInterval(() => {
      const randomPath = paths[Math.floor(Math.random() * paths.length)];
      const randomMethod = methods[Math.floor(Math.random() * methods.length)];
      const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
      const randomIp = ips[Math.floor(Math.random() * ips.length)];
      const randomDelay = Math.floor(Math.random() * 180) + 12;

      setLiveRequests(prev => [
        {
          id: "req-" + Math.random().toString(36).substr(2, 5),
          method: randomMethod,
          path: randomPath,
          status: randomStatus,
          ip: randomIp,
          delay: randomDelay
        },
        ...prev.slice(0, 2)
      ]);
    }, 1500);

    return () => clearInterval(streamInterval);
  }, []);

  // Filter lists based on search query
  const filteredAlerts = alerts.filter(a => 
    a.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.target.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.ip.includes(searchQuery)
  );

  const filteredIpThreats = ipThreats.filter(t => 
    t.ip.includes(searchQuery) ||
    t.country.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredAuditLogs = auditLogs.filter(log => 
    log.user.toLowerCase().includes(searchQuery.toLowerCase()) ||
    log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
    log.ip.includes(searchQuery)
  );

  // Fetch chart data on load and on interval
  useEffect(() => {
    const fetchChartData = () => {
      fetch(`/api/security/chart-data?timeframe=${encodeURIComponent(timeframe)}`)
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data) && data.length > 0) {
            setChartData(data);
          }
        })
        .catch(() => {});
    };

    fetchChartData();
    const interval = setInterval(fetchChartData, 1500);
    return () => clearInterval(interval);
  }, [timeframe]);

  // Dynamic calculations for live chart
  const totalGet = chartData.reduce((sum, item) => sum + (item.get || 0), 0);
  const totalPost = chartData.reduce((sum, item) => sum + (item.post || 0), 0);
  const totalPut = chartData.reduce((sum, item) => sum + (item.put || 0), 0);
  const totalDelete = chartData.reduce((sum, item) => sum + (item.delete || 0), 0);

  const maxChartValue = Math.max(
    10000,
    ...chartData.map(d => Math.max(d.get || 0, d.post || 0, d.put || 0, d.delete || 0))
  );

  const getY = (val: number) => 180 - (val / maxChartValue) * 160;

  const getPointsForField = (field: "get" | "post" | "put" | "delete") => {
    const step = chartData.length > 1 ? 408 / (chartData.length - 1) : 408;
    return chartData.map((d, i) => ({
      x: 30 + i * step,
      y: getY(d[field] || 0)
    }));
  };

  const getPoints = getPointsForField("get");
  const postPoints = getPointsForField("post");
  const putPoints = getPointsForField("put");
  const deletePoints = getPointsForField("delete");

  const getBezierPath = (points: { x: number; y: number }[]) => {
    if (points.length === 0) return "";
    let d = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      const p0 = points[i - 1];
      const p1 = points[i];
      const cp1x = (p0.x + p1.x) / 2;
      const cp1y = p0.y;
      const cp2x = (p0.x + p1.x) / 2;
      const cp2y = p1.y;
      d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p1.x} ${p1.y}`;
    }
    return d;
  };

  const getPath = getBezierPath(getPoints);
  const postPath = getBezierPath(postPoints);
  const putPath = getBezierPath(putPoints);
  const deletePath = getBezierPath(deletePoints);

  const formatLabel = (val: number) => {
    if (val === 0) return "0";
    if (val >= 1000) {
      const kVal = val / 1000;
      return kVal % 1 === 0 ? `${kVal}K` : `${kVal.toFixed(1)}K`;
    }
    return `${Math.round(val)}`;
  };

  // Vulnerability scanner run simulator
  const handleStartScan = async () => {
    setScanning(true);
    const steps = [
      "Enumerating active APIs & endpoints...",
      "Analyzing security response headers (HSTS, CSP)...",
      "Validating SSL/TLS certificates & handshakes...",
      "Testing Cross-Origin Resource Sharing (CORS) rules...",
      "Searching for sensitive sandbox tokens & path leaks..."
    ];

    for (let i = 0; i < steps.length; i++) {
      setScanStep(steps[i]);
      await new Promise(resolve => setTimeout(resolve, 800));
    }

    try {
      const response = await fetch("/api/security/start-scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetUrl: "https://secure-gateway.production.api" })
      });
      const data = await response.json();
      if (data.issues) {
        // count issues categories
        const headersCount = data.issues.filter((i: any) => i.category === "headers").length;
        const sslCount = data.issues.filter((i: any) => i.category === "ssl").length;
        const corsCount = data.issues.filter((i: any) => i.category === "cors").length;
        const sensitiveCount = data.issues.filter((i: any) => i.category === "sensitive").length;

        setScanResults({
          headers: headersCount,
          ssl: sslCount,
          cors: corsCount,
          sensitive: sensitiveCount
        });
      }
    } catch (e) {}

    setScanning(false);
    setScanStep("");
  };

  const exportToCSV = () => {
    const dateStr = new Date().toISOString().replace("T", " ").substring(0, 19);
    let csvContent = "data:text/csv;charset=utf-8,";
    
    csvContent += `--- SECURITY OPERATIONS CENTER SUMMARY REPORT ---\n`;
    csvContent += `Export Timestamp,${dateStr} UTC\n`;
    csvContent += `Active Subnets Monitored,5 Ingress Gateways\n\n`;
    
    csvContent += `--- I. KEY SYSTEM STATISTICS ---\n`;
    csvContent += `Statistic Metric,Current Value,MoM Change/Trend\n`;
    csvContent += `Total Users,${stats.totalUsers || 1248},+${stats.totalUsersTrend || "18.2"}%\n`;
    csvContent += `Total API Requests serviced,${stats.apiRequests || 67048},+${stats.apiRequestsTrend || "24.7"}%\n`;
    csvContent += `Registered Security Alerts,${stats.securityAlerts || 156},+${stats.securityAlertsTrend || "12.4"}%\n`;
    csvContent += `Security Health Score,${stats.securityHealthScore || 84}/100,Excellent Protection\n`;
    csvContent += `Active Server Sessions,${stats.activeSessions || 86},+${stats.activeSessionsTrend || "8.1"}%\n\n`;
    
    csvContent += `--- II. ACTIVE SECURITY ALERTS LOG ---\n`;
    csvContent += `Alert ID,Severity Level,Threat Category/Type,Target Host Endpoint,Trigger Source IP,Timestamp\n`;
    
    filteredAlerts.forEach((alert) => {
      const safeId = `"${alert.id.replace(/"/g, '""')}"`;
      const safeSeverity = `"${alert.severity.replace(/"/g, '""')}"`;
      const safeType = `"${alert.type.replace(/"/g, '""')}"`;
      const safeTarget = `"${alert.target.replace(/"/g, '""')}"`;
      const safeIp = `"${alert.ip.replace(/"/g, '""')}"`;
      const safeTime = `"${alert.time.replace(/"/g, '""')}"`;
      csvContent += `${safeId},${safeSeverity},${safeType},${safeTarget},${safeIp},${safeTime}\n`;
    });
    
    if (filteredAlerts.length === 0) {
      csvContent += `N/A,No active security alerts logged matching search queries,N/A,N/A,N/A,N/A\n`;
    }
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `SOC_Security_Report_${dateStr.replace(/[: ]/g, "_")}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToPDF = () => {
    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4"
    });

    // Header bar decoration
    doc.setFillColor(14, 23, 41);
    doc.rect(0, 0, 210, 35, "F");

    // Title
    doc.setTextColor(255, 255, 255);
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(20);
    doc.text("SECURITY OPERATIONS CENTER", 15, 18);

    doc.setFont("Helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(156, 163, 175);
    doc.text("DASHBOARD SECURITY DOSSIER & COMPLIANCE BRIEF", 15, 25);

    doc.setFontSize(8.5);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 150, 25);

    let y = 48;

    // Section 1
    doc.setTextColor(14, 23, 41);
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(11);
    doc.text("I. SYSTEM SECURITY STATISTICS", 15, y);
    
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.4);
    doc.line(15, y + 2, 195, y + 2);
    y += 9;

    const metrics = [
      { label: "Total Administrative Users", value: stats.totalUsers?.toLocaleString() || "1,248", trend: `+${stats.totalUsersTrend || "18.2"}%` },
      { label: "Total API Requests Serviced", value: stats.apiRequests?.toLocaleString() || "67,048", trend: `+${stats.apiRequestsTrend || "24.7"}%` },
      { label: "Security Alerts Registered", value: stats.securityAlerts?.toString() || "156", trend: `+${stats.securityAlertsTrend || "12.4"}%` },
      { label: "Security Health Score", value: `${stats.securityHealthScore || "84"}/100`, trend: "Optimal Health" },
      { label: "Active Connections / Sessions", value: stats.activeSessions?.toString() || "86", trend: `+${stats.activeSessionsTrend || "8.1"}%` }
    ];

    doc.setFont("Helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setFillColor(241, 245, 249);
    doc.rect(15, y, 180, 7, "F");
    doc.setTextColor(71, 85, 105);
    doc.text("SECURITY VECTOR", 20, y + 5);
    doc.text("CURRENT VALUE", 110, y + 5);
    doc.text("STATUS / TREND (MoM)", 155, y + 5);
    y += 7;

    doc.setFont("Helvetica", "normal");
    doc.setFontSize(8);
    metrics.forEach((m, idx) => {
      if (idx % 2 === 1) {
        doc.setFillColor(248, 250, 252);
        doc.rect(15, y, 180, 8, "F");
      }
      doc.setTextColor(30, 41, 59);
      doc.text(m.label, 20, y + 5.5);
      doc.setFont("Helvetica", "bold");
      doc.text(m.value, 110, y + 5.5);
      
      if (m.trend.includes("Risk") || m.trend.includes("Medium")) {
        doc.setTextColor(217, 119, 6);
      } else if (m.trend.includes("+")) {
        doc.setTextColor(22, 163, 74);
      } else {
        doc.setTextColor(71, 85, 105);
      }
      doc.text(m.trend, 155, y + 5.5);
      doc.setFont("Helvetica", "normal");
      y += 8;
    });

    y += 12;

    // Section 2
    doc.setTextColor(14, 23, 41);
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(11);
    doc.text("II. ACTIVE THREAT & SECURITY ALERTS LOGS", 15, y);
    
    doc.line(15, y + 2, 195, y + 2);
    y += 9;

    doc.setFont("Helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setFillColor(241, 245, 249);
    doc.rect(15, y, 180, 7, "F");
    doc.setTextColor(71, 85, 105);
    doc.text("TIME", 18, y + 5);
    doc.text("ALERT CATEGORY / TYPE", 45, y + 5);
    doc.text("SEVERITY", 108, y + 5);
    doc.text("TARGET ENDPOINT", 128, y + 5);
    doc.text("ORIGIN IP", 172, y + 5);
    y += 7;

    doc.setFont("Helvetica", "normal");
    doc.setFontSize(7.5);

    const activeAlerts = filteredAlerts.slice(0, 18);
    activeAlerts.forEach((alert, idx) => {
      if (y > 265) {
        doc.addPage();
        y = 20;
        doc.setFillColor(241, 245, 249);
        doc.rect(15, y, 180, 7, "F");
        doc.setTextColor(71, 85, 105);
        doc.setFont("Helvetica", "bold");
        doc.text("TIME", 18, y + 5);
        doc.text("ALERT CATEGORY / TYPE", 45, y + 5);
        doc.text("SEVERITY", 108, y + 5);
        doc.text("TARGET ENDPOINT", 128, y + 5);
        doc.text("ORIGIN IP", 172, y + 5);
        y += 7;
        doc.setFont("Helvetica", "normal");
      }

      if (idx % 2 === 1) {
        doc.setFillColor(248, 250, 252);
        doc.rect(15, y, 180, 7.5, "F");
      }

      doc.setTextColor(71, 85, 105);
      doc.text(alert.time, 18, y + 5);
      doc.setTextColor(30, 41, 59);
      doc.setFont("Helvetica", "bold");
      doc.text(alert.type, 45, y + 5);

      if (alert.severity === "High") {
        doc.setTextColor(220, 38, 38);
      } else {
        doc.setTextColor(217, 119, 6);
      }
      doc.text(alert.severity, 108, y + 5);

      doc.setTextColor(71, 85, 105);
      doc.setFont("Helvetica", "normal");
      doc.text(alert.target, 128, y + 5);
      doc.text(alert.ip, 172, y + 5);

      y += 7.5;
    });

    if (activeAlerts.length === 0) {
      doc.setTextColor(148, 163, 184);
      doc.text("No active security alerts matching current filters.", 20, y + 5);
    }

    const totalPages = (doc as any).internal.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      doc.setFont("Helvetica", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(148, 163, 184);
      doc.line(15, 280, 195, 280);
      doc.text("CONFIDENTIAL - SECURE API GATEWAY AUDIT SYSTEM", 15, 285);
      doc.text(`Page ${i} of ${totalPages}`, 180, 285);
    }

    doc.save("SOC_Security_Statistics_Report.pdf");
  };

  // Sparkline data coordinates
  const sparklineData = [10, 15, 8, 22, 14, 30, 25, 40, 32, 50, 42, 48];
  const sparklinePoints = sparklineData
    .map((val, i) => `${(i / (sparklineData.length - 1)) * 120},${50 - (val / 50) * 35}`)
    .join(" ");

  return (
    <div className="space-y-6">
      
      {/* Export & Controls Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-cyber-card border border-cyber-border rounded-xl p-4 shadow-lg">
        <div>
          <h1 className="text-xs uppercase tracking-wider font-display font-bold text-gray-200 flex items-center gap-2">
            <Shield className="w-4 h-4 text-brand-blue" />
            Security Control & Intelligence Hub
          </h1>
          <p className="text-[11px] text-gray-500 mt-0.5 font-sans leading-relaxed">
            Monitor real-time gateway intrusion heuristics, active threat vectors, and execute compliance audits.
          </p>
        </div>
        
        {/* Export Buttons */}
        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          <button
            onClick={exportToCSV}
            className="px-3 py-1.5 bg-cyber-dark hover:bg-cyber-border/40 border border-cyber-border hover:border-emerald-500/30 text-[10px] text-emerald-400 hover:text-emerald-300 font-mono rounded transition flex items-center gap-1.5 cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Export CSV Logs</span>
          </button>
          
          <button
            onClick={exportToPDF}
            className="px-3 py-1.5 bg-brand-blue hover:bg-brand-blue/80 text-white shadow-md shadow-brand-blue/20 border border-transparent text-[10px] font-mono rounded transition flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export PDF Dossier</span>
          </button>
        </div>
      </div>

      {/* Row 1: KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        
        {/* KPI 1: Total Users */}
        <div className="bg-cyber-card border border-cyber-border rounded-xl p-4 flex items-center justify-between shadow-lg">
          <div className="space-y-1">
            <span className="text-[10px] text-gray-500 uppercase tracking-wider font-mono">Total Users</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold font-display text-gray-100">
                {stats.totalUsers?.toLocaleString() || "1,248"}
              </span>
              <span className="text-[10px] text-green-500 font-semibold font-mono">
                +{stats.totalUsersTrend || "18.2"}%
              </span>
            </div>
            <p className="text-[9px] text-gray-500 font-sans">vs last month</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
            <Users className="w-5 h-5" />
          </div>
        </div>

        {/* KPI 2: API Requests */}
        <div className="bg-cyber-card border border-cyber-border rounded-xl p-4 flex items-center justify-between shadow-lg">
          <div className="space-y-1">
            <span className="text-[10px] text-gray-500 uppercase tracking-wider font-mono">API Requests</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold font-display text-gray-100">
                {stats.apiRequests?.toLocaleString() || "32,754"}
              </span>
              <span className="text-[10px] text-green-500 font-semibold font-mono">
                +{stats.apiRequestsTrend || "24.7"}%
              </span>
            </div>
            <p className="text-[9px] text-gray-500 font-sans">vs last month</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <Cpu className="w-5 h-5" />
          </div>
        </div>

        {/* KPI 3: Security Alerts */}
        <div className="bg-cyber-card border border-cyber-border rounded-xl p-4 flex items-center justify-between shadow-lg">
          <div className="space-y-1">
            <span className="text-[10px] text-gray-500 uppercase tracking-wider font-mono">Security Alerts</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold font-display text-gray-100">
                {stats.securityAlerts || "156"}
              </span>
              <span className="text-[10px] text-red-500 font-semibold font-mono">
                +{stats.securityAlertsTrend || "12.4"}%
              </span>
            </div>
            <p className="text-[9px] text-gray-500 font-sans">vs last month</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400">
            <ShieldAlert className="w-5 h-5" />
          </div>
        </div>

        {/* KPI 4: Security Health Score */}
        <div className="bg-cyber-card border border-cyber-border rounded-xl p-4 flex items-center justify-between shadow-lg relative overflow-hidden group">
          <div className="space-y-1 z-10">
            <span className="text-[10px] text-gray-500 uppercase tracking-wider font-mono">Security Health Score</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold font-display text-gray-100">
                {stats.securityHealthScore || "84"}/100
              </span>
              <span className="text-[10px] text-green-500 font-semibold font-mono">Excellent</span>
            </div>
            {/* Sparkline in card */}
            <div className="h-6 w-32 mt-1">
              <svg className="w-full h-full" viewBox="0 0 120 50">
                <path d={sparklinePoints} fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" />
                <circle cx="120" cy={50 - (48 / 50) * 35} r="3" fill="#10b981" />
              </svg>
            </div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 z-10">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>

        {/* KPI 5: Active Sessions */}
        <div className="bg-cyber-card border border-cyber-border rounded-xl p-4 flex items-center justify-between shadow-lg">
          <div className="space-y-1">
            <span className="text-[10px] text-gray-500 uppercase tracking-wider font-mono">Active Sessions</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold font-display text-gray-100">
                {stats.activeSessions || "86"}
              </span>
              <span className="text-[10px] text-green-500 font-semibold font-mono">
                +{stats.activeSessionsTrend || "8.1"}%
              </span>
            </div>
            <p className="text-[9px] text-gray-500 font-sans">vs last hour</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
            <Lock className="w-5 h-5" />
          </div>
        </div>

      </div>

      {/* Row 2: Charts, Maps and Alert lists */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* API Requests Overview Bezier Chart */}
        <div className="bg-cyber-card border border-cyber-border rounded-xl p-5 shadow-lg lg:col-span-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xs uppercase tracking-wider font-display font-bold text-gray-300 flex items-center gap-2">
                API Requests Overview
                <span className="flex h-1.5 w-1.5 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-blue-500"></span>
                </span>
                <span className="text-[9px] text-blue-400 font-mono font-normal tracking-normal lowercase">(live)</span>
              </h2>
              <select 
                value={timeframe}
                onChange={(e) => setTimeframe(e.target.value as any)}
                className="bg-cyber-dark border border-cyber-border rounded px-2 py-0.5 text-[10px] font-mono text-gray-400 focus:outline-none focus:border-brand-blue cursor-pointer"
              >
                <option value="This Week">This Week</option>
                <option value="Last Week">Last Week</option>
                <option value="This Month">This Month</option>
              </select>
            </div>

            {/* Custom SVG Bezier Curves chart */}
            <div className="h-56 relative w-full pr-2">
              <svg className="w-full h-full" viewBox="0 0 450 200" preserveAspectRatio="none">
                {/* Horizontal grid lines */}
                <line x1="30" y1="20" x2="440" y2="20" stroke="#1e293b" strokeDasharray="3 3" />
                <line x1="30" y1="60" x2="440" y2="60" stroke="#1e293b" strokeDasharray="3 3" />
                <line x1="30" y1="100" x2="440" y2="100" stroke="#1e293b" strokeDasharray="3 3" />
                <line x1="30" y1="140" x2="440" y2="140" stroke="#1e293b" strokeDasharray="3 3" />
                <line x1="30" y1="180" x2="440" y2="180" stroke="#334155" />

                {/* Vertical labels representation */}
                {chartData.map((d, i) => {
                  const step = chartData.length > 1 ? 408 / (chartData.length - 1) : 408;
                  const x = 30 + i * step;
                  return (
                    <text key={i} x={x} y="195" fill="#64748b" className="text-[9px] font-mono transition-all duration-500" textAnchor="middle">
                      {d.day}
                    </text>
                  );
                })}

                {/* Left vertical metrics */}
                <text x="25" y="24" fill="#64748b" className="text-[8px] font-mono" textAnchor="end">{formatLabel(maxChartValue)}</text>
                <text x="25" y="64" fill="#64748b" className="text-[8px] font-mono" textAnchor="end">{formatLabel(maxChartValue * 0.8)}</text>
                <text x="25" y="104" fill="#64748b" className="text-[8px] font-mono" textAnchor="end">{formatLabel(maxChartValue * 0.6)}</text>
                <text x="25" y="144" fill="#64748b" className="text-[8px] font-mono" textAnchor="end">{formatLabel(maxChartValue * 0.4)}</text>
                <text x="25" y="184" fill="#64748b" className="text-[8px] font-mono" textAnchor="end">0</text>

                {/* GET Request Line (Blue) */}
                {getPath && (
                  <>
                    <path d={getPath} fill="none" stroke="#3b82f6" strokeWidth="2.5" strokeLinecap="round" className="transition-all duration-500 ease-out" />
                    {getPoints.length > 0 && (
                      <circle cx={getPoints[getPoints.length - 1].x} cy={getPoints[getPoints.length - 1].y} r="3.5" fill="#3b82f6" stroke="#0e1726" strokeWidth="1.5" className="transition-all duration-500 ease-out animate-pulse" />
                    )}
                  </>
                )}

                {/* POST Request Line (Green) */}
                {postPath && (
                  <>
                    <path d={postPath} fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" className="transition-all duration-500 ease-out" />
                    {postPoints.length > 0 && (
                      <circle cx={postPoints[postPoints.length - 1].x} cy={postPoints[postPoints.length - 1].y} r="3.5" fill="#10b981" stroke="#0e1726" strokeWidth="1.5" className="transition-all duration-500 ease-out animate-pulse" />
                    )}
                  </>
                )}

                {/* PUT Request Line (Purple) */}
                {putPath && (
                  <>
                    <path d={putPath} fill="none" stroke="#8b5cf6" strokeWidth="2" strokeLinecap="round" className="transition-all duration-500 ease-out" />
                    {putPoints.length > 0 && (
                      <circle cx={putPoints[putPoints.length - 1].x} cy={putPoints[putPoints.length - 1].y} r="3.5" fill="#8b5cf6" stroke="#0e1726" strokeWidth="1.5" className="transition-all duration-500 ease-out animate-pulse" />
                    )}
                  </>
                )}

                {/* DELETE Request Line (Red) */}
                {deletePath && (
                  <>
                    <path d={deletePath} fill="none" stroke="#ef4444" strokeWidth="1.5" strokeLinecap="round" className="transition-all duration-500 ease-out" />
                    {deletePoints.length > 0 && (
                      <circle cx={deletePoints[deletePoints.length - 1].x} cy={deletePoints[deletePoints.length - 1].y} r="3.5" fill="#ef4444" stroke="#0e1726" strokeWidth="1.5" className="transition-all duration-500 ease-out animate-pulse" />
                    )}
                  </>
                )}
              </svg>
            </div>
          </div>

          {/* Legend row */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-cyber-border/40 pt-4 mt-3 text-[10px] font-mono">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-1 bg-blue-500 rounded-full inline-block"></span>
              <span className="text-gray-400">GET ({totalGet.toLocaleString()})</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-1 bg-emerald-500 rounded-full inline-block"></span>
              <span className="text-gray-400">POST ({totalPost.toLocaleString()})</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-1 bg-purple-500 rounded-full inline-block"></span>
              <span className="text-gray-400">PUT ({totalPut.toLocaleString()})</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-1 bg-red-500 rounded-full inline-block"></span>
              <span className="text-gray-400">DELETE ({totalDelete.toLocaleString()})</span>
            </div>
          </div>

          {/* Real-time incoming API request tickers */}
          <div className="mt-3.5 bg-[#091122]/60 border border-cyber-border/40 rounded-lg p-2.5 space-y-1.5 font-mono text-[9px]">
            <div className="flex items-center justify-between text-gray-500 uppercase tracking-wider text-[8px] pb-1 border-b border-cyber-border/20">
              <span>Live Request Handler Stream</span>
              <span>Delay</span>
            </div>
            <div className="space-y-1">
              {liveRequests.map((req) => (
                <div key={req.id} className="flex items-center justify-between text-gray-400">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className={`px-1 py-0.5 rounded text-[7px] font-bold ${
                      req.method === "GET" ? "bg-blue-500/10 text-blue-400" :
                      req.method === "POST" ? "bg-emerald-500/10 text-emerald-400" :
                      req.method === "PUT" ? "bg-purple-500/10 text-purple-400" :
                      "bg-red-500/10 text-red-400"
                    }`}>
                      {req.method}
                    </span>
                    <span className="text-gray-300 truncate max-w-[150px]">{req.path}</span>
                    <span className={`text-[8px] ${
                      req.status >= 200 && req.status < 300 ? "text-emerald-400" :
                      req.status === 403 || req.status === 404 ? "text-amber-400" :
                      "text-red-400"
                    }`}>
                      {req.status}
                    </span>
                    <span className="text-gray-600 truncate max-w-[90px] hidden sm:inline">({req.ip})</span>
                  </div>
                  <span className="text-gray-500 shrink-0">{req.delay}ms</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Live Cyber Attack Map */}
        <div className="bg-cyber-card border border-cyber-border rounded-xl p-5 shadow-lg lg:col-span-4 flex flex-col justify-between" id="live-cyber-attack-map-card">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-xs uppercase tracking-wider font-display font-bold text-gray-300">
                Live Cyber Attack Map
              </h2>
              <span className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-[9px] font-mono text-emerald-400 flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
                LIVE ACTIVE FEED
              </span>
            </div>

            {/* Flat world map with interactive bezier attack curves */}
            <div className="relative w-full h-48 bg-[#040814] rounded-lg overflow-hidden border border-cyber-border/60 my-2">
              <svg className="w-full h-full opacity-80" viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice">
                {/* Longitudinal grids */}
                <line x1="50" y1="0" x2="50" y2="200" stroke="#101827" strokeDasharray="2 2" strokeWidth="0.5" />
                <line x1="100" y1="0" x2="100" y2="200" stroke="#101827" strokeDasharray="2 2" strokeWidth="0.5" />
                <line x1="150" y1="0" x2="150" y2="200" stroke="#101827" strokeDasharray="2 2" strokeWidth="0.5" />
                <line x1="200" y1="0" x2="200" y2="200" stroke="#101827" strokeDasharray="2 2" strokeWidth="0.5" />
                <line x1="250" y1="0" x2="250" y2="200" stroke="#101827" strokeDasharray="2 2" strokeWidth="0.5" />
                <line x1="300" y1="0" x2="300" y2="200" stroke="#101827" strokeDasharray="2 2" strokeWidth="0.5" />
                <line x1="350" y1="0" x2="350" y2="200" stroke="#101827" strokeDasharray="2 2" strokeWidth="0.5" />

                {/* Latitudinal grids */}
                <line x1="0" y1="40" x2="400" y2="40" stroke="#101827" strokeDasharray="2 2" strokeWidth="0.5" />
                <line x1="0" y1="80" x2="400" y2="80" stroke="#101827" strokeDasharray="2 2" strokeWidth="0.5" />
                <line x1="0" y1="120" x2="400" y2="120" stroke="#101827" strokeDasharray="2 2" strokeWidth="0.5" />
                <line x1="0" y1="160" x2="400" y2="160" stroke="#101827" strokeDasharray="2 2" strokeWidth="0.5" />

                {/* SVG continents simplified representations */}
                {/* North America */}
                <path d="M 40,50 L 70,50 L 85,75 L 60,95 L 45,95 L 30,70 Z" fill="#111c30" stroke="#1e2e4a" strokeWidth="0.75" />
                {/* South America */}
                <path d="M 75,100 L 95,115 L 85,160 L 70,170 L 65,130 Z" fill="#111c30" stroke="#1e2e4a" strokeWidth="0.75" />
                {/* Eurasia */}
                <path d="M 130,40 L 220,35 L 280,45 L 310,75 L 290,110 L 220,110 L 160,80 Z" fill="#111c30" stroke="#1e2e4a" strokeWidth="0.75" />
                {/* Africa */}
                <path d="M 160,105 L 195,105 L 210,135 L 190,175 L 175,175 L 155,130 Z" fill="#111c30" stroke="#1e2e4a" strokeWidth="0.75" />
                {/* Australia */}
                <path d="M 300,135 L 330,135 L 340,160 L 310,165 Z" fill="#111c30" stroke="#1e2e4a" strokeWidth="0.75" />

                {/* Secure Gateway Target Node (United States) */}
                <circle cx="90" cy="65" r="4.5" fill="#3b82f6" className="animate-pulse" />
                <circle cx="90" cy="65" r="10" fill="none" stroke="#3b82f6" strokeWidth="1" opacity="0.4">
                  <animate attributeName="r" from="4" to="14" dur="2s" repeatCount="indefinite" />
                  <animate attributeName="opacity" from="0.6" to="0" dur="2s" repeatCount="indefinite" />
                </circle>

                {/* Render active attack curves dynamically */}
                {activeArcs.map((arc) => {
                  const [x1, y1] = arc.fromCoords || [310, 75];
                  const [x2, y2] = arc.toCoords || [90, 65];
                  const pathD = `M ${x1} ${y1} Q ${(x1 + x2) / 2} ${Math.min(y1, y2) - 30} ${x2} ${y2}`;

                  return (
                    <g key={arc.id}>
                      {/* Faint static arc curve */}
                      <path d={pathD} fill="none" stroke={arc.color} strokeWidth="1" strokeDasharray="2 2" opacity="0.2" />

                      {/* Moving laser trail */}
                      <path d={pathD} fill="none" stroke={arc.color} strokeWidth="1.5" strokeDasharray="15 150">
                        <animate attributeName="stroke-dashoffset" from="165" to="0" dur="1.8s" repeatCount="indefinite" />
                      </path>

                      {/* Source pulsing dot */}
                      <circle cx={x1} cy={y1} r="2.5" fill={arc.color}>
                        <animate attributeName="r" from="2" to="6" dur="1s" repeatCount="indefinite" />
                        <animate attributeName="opacity" from="1" to="0" dur="1s" repeatCount="indefinite" />
                      </circle>
                      <circle cx={x1} cy={y1} r="1.5" fill={arc.color} />

                      {/* Traveling data node bullet */}
                      <circle r="3" fill={arc.color} className="filter drop-shadow-[0_0_2px_rgba(255,255,255,0.8)]">
                        <animateMotion dur="1.8s" path={pathD} repeatCount="indefinite" />
                      </circle>

                      {/* Destination target collision ripple */}
                      <circle cx={x2} cy={y2} fill={arc.color} opacity="0.6">
                        <animate attributeName="r" from="3" to="20" dur="1.8s" repeatCount="indefinite" />
                        <animate attributeName="opacity" from="0.8" to="0" dur="1.8s" repeatCount="indefinite" />
                      </circle>
                    </g>
                  );
                })}
              </svg>

              {/* Real-time Streaming Ticker overlay log */}
              <div className="absolute bottom-2 left-2 right-2 bg-cyber-dark/90 border border-cyber-border/60 rounded p-2 text-[8px] font-mono flex items-center justify-between gap-2 overflow-hidden shadow-lg select-none">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="relative flex h-2 w-2 shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                  </span>
                  <span className={`${hudColor} truncate font-bold uppercase tracking-wide`}>{hudText}</span>
                </div>
                <span className="text-gray-500 text-[7px] bg-[#091122] border border-cyber-border/30 rounded px-1.5 py-0.5 shrink-0 uppercase">GATEWAY US-EAST</span>
              </div>
            </div>
          </div>

          {/* Map details & Legend */}
          <div className="flex items-center justify-between text-[10px] font-mono pt-2 border-t border-cyber-border/40">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span className="text-gray-400">Low Attack</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500"></span>
              <span className="text-gray-400">Medium Attack</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-red-500"></span>
              <span className="text-gray-400">High Attack</span>
            </div>
          </div>
        </div>

        {/* Recent Security Alerts list */}
        <div className="bg-cyber-card border border-cyber-border rounded-xl p-5 shadow-lg lg:col-span-3 flex flex-col justify-between">
          <div>
            <h2 className="text-xs uppercase tracking-wider font-display font-bold text-gray-300 mb-4">
              Recent Security Alerts
            </h2>
            
            <div className="space-y-3 max-h-56 overflow-y-auto">
              {filteredAlerts.slice(0, 5).map((alert) => (
                <div 
                  key={alert.id}
                  onClick={() => onAnalyzeAlert(alert)}
                  className="p-2 border border-cyber-border/60 hover:border-brand-blue/30 hover:bg-cyber-dark/40 rounded-lg cursor-pointer transition"
                >
                  <div className="flex justify-between items-start mb-1">
                    <span className="font-semibold text-gray-200 text-xs truncate max-w-[75%] flex items-center gap-1.5">
                      {alert.country && (
                        <span className="text-xs select-none shrink-0" title={alert.country}>
                          {getCountryFlag(alert.country)}
                        </span>
                      )}
                      <span className="truncate">{alert.type}</span>
                    </span>
                    <span className={`px-1 rounded text-[8px] font-mono font-bold ${
                      alert.severity === "High" ? "bg-red-500/10 text-red-400 border border-red-500/20" : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                    }`}>
                      {alert.severity}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-[10px] text-gray-400">
                    <span className="font-mono text-gray-500 truncate max-w-[50%]">{alert.target}</span>
                    {alert.country && (
                      <span className="text-[9px] font-mono text-gray-600 truncate max-w-[25%]">({alert.country})</span>
                    )}
                    <span className="font-mono text-gray-500 flex-shrink-0">{alert.time}</span>
                  </div>
                </div>
              ))}

              {filteredAlerts.length === 0 && (
                <div className="text-center text-gray-500 py-10 text-xs">
                  No alerts matching query.
                </div>
              )}
            </div>
          </div>

          <button
            onClick={() => setActiveTab("security-logs")}
            className="w-full mt-4 py-1.5 bg-cyber-dark hover:bg-cyber-border/40 border border-cyber-border text-[10px] text-brand-blue hover:text-white font-mono rounded transition flex items-center justify-center gap-1 cursor-pointer"
          >
            <span>View All Alerts</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

      </div>

      {/* Row 3: AI Risk Score Details, Top Attacking IPs, Audit Trail */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Security Health Details */}
        <div className="bg-cyber-card border border-cyber-border rounded-xl p-5 shadow-lg flex flex-col justify-between">
          <div>
            <h2 className="text-xs uppercase tracking-wider font-display font-bold text-gray-300 mb-4">
              Security Health Details
            </h2>

            <div className="flex flex-col items-center my-4">
              {/* Radial gauge SVG */}
              <div className="relative w-32 h-32 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="40" stroke="#1e293b" strokeWidth="8" fill="transparent" />
                  <circle 
                    cx="50" cy="50" r="40" 
                    stroke="#10b981" strokeWidth="8" fill="transparent" 
                    strokeDasharray={251.2}
                    strokeDashoffset={251.2 - (251.2 * 84) / 100}
                    strokeLinecap="round"
                    className="shadow-inner"
                  />
                </svg>
                <div className="absolute text-center">
                  <span className="text-3xl font-bold text-gray-100 font-display">84</span>
                  <div className="text-[10px] font-semibold text-emerald-500 font-mono">Excellent</div>
                </div>
              </div>
            </div>

            {/* Health details checklist */}
            <div className="space-y-2 text-[11px] font-sans">
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Firewall Integrity</span>
                <span className="font-mono text-gray-200">92/100</span>
              </div>
              <div className="w-full bg-cyber-dark h-1.5 rounded overflow-hidden">
                <div className="bg-emerald-500 h-full rounded" style={{ width: "92%" }}></div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-gray-400">MFA Enrollment Rate</span>
                <span className="font-mono text-gray-200">81/100</span>
              </div>
              <div className="w-full bg-cyber-dark h-1.5 rounded overflow-hidden">
                <div className="bg-cyan-400 h-full rounded" style={{ width: "81%" }}></div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-gray-400">SSL/TLS Compliance</span>
                <span className="font-mono text-gray-200">95/100</span>
              </div>
              <div className="w-full bg-cyber-dark h-1.5 rounded overflow-hidden">
                <div className="bg-emerald-500 h-full rounded" style={{ width: "95%" }}></div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-gray-400">API Endpoint Auth</span>
                <span className="font-mono text-gray-200">88/100</span>
              </div>
              <div className="w-full bg-cyber-dark h-1.5 rounded overflow-hidden">
                <div className="bg-cyan-500 h-full rounded" style={{ width: "88%" }}></div>
              </div>
            </div>
          </div>

          <p className="text-[10px] text-gray-500 leading-relaxed italic border-t border-cyber-border/40 pt-4 mt-4 text-center">
            "Security Health Details represent aggregated assessments of server defenses and user accounts."
          </p>
        </div>

        {/* Top Attacking Threats */}
        <div className="bg-cyber-card border border-cyber-border rounded-xl p-5 shadow-lg flex flex-col justify-between" id="top-attacking-threats-card">
          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <Flame className="w-4 h-4 text-red-500 animate-pulse" />
              <h2 className="text-xs uppercase tracking-wider font-display font-bold text-gray-300">
                Top Attacking Threats
              </h2>
            </div>
            <p className="text-[10px] text-gray-500 mb-4">
              Real-time malicious traffic telemetry, IP threat scores, and firewall gate controls.
            </p>

            <div className="overflow-x-auto divide-y divide-cyber-border/60">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="text-[9px] uppercase tracking-wider font-mono text-gray-500">
                    <th className="pb-2 font-semibold">IP Address / Risk</th>
                    <th className="pb-2 font-semibold text-right">Bursts</th>
                    <th className="pb-2 font-semibold text-right">Firewall</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cyber-border/40 text-xs">
                  {filteredIpThreats.slice(0, 5).map((threat) => {
                    const isCritical = threat.riskScore >= 80;
                    const isHigh = threat.riskScore >= 60 && threat.riskScore < 80;
                    return (
                      <tr key={threat.ip} className="hover:bg-cyber-dark/20 transition">
                        <td className="py-2.5">
                          <div className="font-mono text-gray-200 flex items-center gap-1.5">
                            <span className={`w-1.5 h-1.5 rounded-full ${isCritical ? "bg-red-500" : "bg-amber-500 animate-pulse"}`}></span>
                            <span className="hover:underline cursor-pointer font-bold" onClick={() => onIpLookup(threat.ip)}>
                              {threat.ip}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span className="text-[10px] text-gray-500 font-mono">{threat.country}</span>
                            <span className={`text-[8px] px-1 rounded-sm font-mono font-bold ${
                              isCritical ? "bg-red-500/10 text-red-400 border border-red-500/20" : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                            }`}>
                              Risk: {threat.riskScore}
                            </span>
                          </div>
                        </td>
                        <td className="py-2.5 text-right font-mono text-gray-300 font-medium">
                          {threat.requests.toLocaleString()}
                        </td>
                        <td className="py-2.5 text-right">
                          <button
                            onClick={() => onBlockIp(threat.ip, !threat.isBlocked)}
                            className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold transition cursor-pointer ${
                              threat.isBlocked 
                                ? "bg-green-500/15 text-green-400 border border-green-500/30" 
                                : "bg-red-500/15 text-red-400 border border-red-500/30 hover:bg-red-500 hover:text-white"
                            }`}
                          >
                            {threat.isBlocked ? "Blocked" : "Block"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  
                  {filteredIpThreats.length === 0 && (
                    <tr>
                      <td colSpan={3} className="text-center text-gray-500 py-10">
                        No malicious threats logged.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <button
            onClick={() => setActiveTab("top-threats")}
            className="w-full mt-4 py-1.5 bg-cyber-dark hover:bg-cyber-border/40 border border-cyber-border text-[10px] text-brand-blue hover:text-white font-mono rounded transition flex items-center justify-center gap-1 cursor-pointer"
          >
            <span>Manage Threat Intelligence</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Audit Trail (Latest Activities) */}
        <div className="bg-cyber-card border border-cyber-border rounded-xl p-5 shadow-lg flex flex-col justify-between">
          <div>
            <h2 className="text-xs uppercase tracking-wider font-display font-bold text-gray-300 mb-4">
              Audit Trail (Latest Activities)
            </h2>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="text-[9px] uppercase tracking-wider font-mono text-gray-500">
                    <th className="pb-2 font-semibold">User</th>
                    <th className="pb-2 font-semibold">Action</th>
                    <th className="pb-2 font-semibold">IP Address</th>
                    <th className="pb-2 font-semibold text-right">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cyber-border/40 text-xs">
                  {filteredAuditLogs.slice(0, 5).map((log) => (
                    <tr key={log.id} className="hover:bg-cyber-dark/20 transition">
                      <td className="py-2.5 font-mono text-brand-blue font-semibold">{log.user}</td>
                      <td className="py-2.5 text-gray-300 font-sans text-[11px]">{log.action}</td>
                      <td className="py-2.5 font-mono text-gray-500 text-[10px]">{log.ip}</td>
                      <td className="py-2.5 text-right font-mono text-gray-500 text-[10px]">{log.time}</td>
                    </tr>
                  ))}

                  {filteredAuditLogs.length === 0 && (
                    <tr>
                      <td colSpan={4} className="text-center text-gray-500 py-10">
                        No activities logged.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <button
            onClick={() => setActiveTab("audit-trail")}
            className="w-full mt-4 py-1.5 bg-cyber-dark hover:bg-cyber-border/40 border border-cyber-border text-[10px] text-brand-blue hover:text-white font-mono rounded transition flex items-center justify-center gap-1 cursor-pointer"
          >
            <span>View Full Audit Trail</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

      </div>

      {/* Row 4: API Vulnerability Scanner */}
      <div className="bg-cyber-card border border-cyber-border rounded-xl p-5 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          
          <div className="space-y-4 flex-1">
            <div>
              <h2 className="text-xs uppercase tracking-wider font-display font-bold text-gray-300">
                API Vulnerability Scanner
              </h2>
              <p className="text-[11px] text-gray-500 mt-0.5">
                Run automated diagnostics across headers, SSL encryption validation, CORS parameters, and sensitive credentials exposure.
              </p>
            </div>

            {/* Scan Categories List */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              
              {/* Missing Security Headers */}
              <div className="bg-cyber-dark border border-cyber-border rounded-lg p-3 flex items-center gap-3">
                <div className="w-8 h-8 rounded bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 font-bold font-mono text-sm flex-shrink-0">
                  {scanResults.headers}
                </div>
                <div className="text-[11px] min-w-0">
                  <div className="font-semibold text-gray-300 truncate">Missing Security Headers</div>
                  <div className="text-[9px] text-gray-500 font-mono">Issues Found</div>
                </div>
              </div>

              {/* Weak SSL Configuration */}
              <div className="bg-cyber-dark border border-cyber-border rounded-lg p-3 flex items-center gap-3">
                <div className="w-8 h-8 rounded bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 font-bold font-mono text-sm flex-shrink-0">
                  {scanResults.ssl}
                </div>
                <div className="text-[11px] min-w-0">
                  <div className="font-semibold text-gray-300 truncate">Weak SSL Configuration</div>
                  <div className="text-[9px] text-gray-500 font-mono">Issues Found</div>
                </div>
              </div>

              {/* CORS Misconfiguration */}
              <div className="bg-cyber-dark border border-cyber-border rounded-lg p-3 flex items-center gap-3">
                <div className="w-8 h-8 rounded bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center text-yellow-400 font-bold font-mono text-sm flex-shrink-0">
                  {scanResults.cors}
                </div>
                <div className="text-[11px] min-w-0">
                  <div className="font-semibold text-gray-300 truncate">CORS Misconfiguration</div>
                  <div className="text-[9px] text-gray-500 font-mono">Issues Found</div>
                </div>
              </div>

              {/* Exposed Sensitive Data */}
              <div className="bg-cyber-dark border border-cyber-border rounded-lg p-3 flex items-center gap-3">
                <div className="w-8 h-8 rounded bg-green-500/10 border border-green-500/20 flex items-center justify-center text-green-400 font-bold font-mono text-sm flex-shrink-0">
                  {scanResults.sensitive}
                </div>
                <div className="text-[11px] min-w-0">
                  <div className="font-semibold text-gray-300 truncate">Exposed Sensitive Data</div>
                  <div className="text-[9px] text-gray-500 font-mono">Issues Found</div>
                </div>
              </div>

            </div>
          </div>

          {/* Scanning Animation & Trigger Button */}
          <div className="flex items-center gap-6 md:border-l md:border-cyber-border/60 md:pl-6 min-w-[280px] justify-between">
            
            {/* Visual radar graphic */}
            <div className="relative w-16 h-16 rounded-full border border-brand-blue/30 bg-cyber-dark/40 flex items-center justify-center overflow-hidden flex-shrink-0">
              {scanning && (
                <div className="absolute inset-0 bg-brand-blue/10 rounded-full animate-radar"></div>
              )}
              {/* Radar sweep lines */}
              <div className={`absolute w-full h-0.5 bg-brand-blue/40 origin-center ${scanning ? "animate-spin" : ""}`} style={{ animationDuration: "3s" }}></div>
              <Shield className={`w-6 h-6 z-10 ${scanning ? "text-brand-blue animate-pulse" : "text-gray-500"}`} />
            </div>

            <div className="text-right space-y-1.5 flex-1 pl-4">
              {scanning ? (
                <div className="space-y-1">
                  <div className="text-[10px] text-brand-blue font-mono uppercase font-bold tracking-widest animate-pulse flex items-center justify-end gap-1">
                    <RefreshCw className="w-3 h-3 animate-spin" />
                    Scanning Active...
                  </div>
                  <div className="text-[10px] text-gray-400 font-mono max-w-[200px] truncate text-right ml-auto">
                    {scanStep}
                  </div>
                </div>
              ) : (
                <div className="space-y-0.5">
                  <div className="text-[10px] text-green-500 font-mono font-bold flex items-center justify-end gap-1">
                    <CheckCircle className="w-3.5 h-3.5" />
                    Diagnostics Complete
                  </div>
                  <div className="text-[9px] text-gray-500">Scan ran 5 mins ago</div>
                </div>
              )}

              <button
                onClick={handleStartScan}
                disabled={scanning}
                className={`px-4 py-2 rounded-lg font-mono text-[10px] uppercase font-bold tracking-wider cursor-pointer transition ${
                  scanning 
                    ? "bg-cyber-border text-gray-500 cursor-not-allowed" 
                    : "bg-brand-blue hover:bg-brand-blue/80 text-white shadow-md shadow-brand-blue/20"
                }`}
              >
                Start New Scan
              </button>
            </div>

          </div>

        </div>
      </div>

    </div>
  );
}
