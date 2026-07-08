import { useState, useEffect } from "react";
import { 
  LayoutDashboard, 
  Activity, 
  ShieldAlert, 
  Radar, 
  Globe, 
  Brain, 
  Bell, 
  Users, 
  Key, 
  BarChart3, 
  ClipboardList, 
  Settings, 
  Shield, 
  LogOut,
  ShieldCheck,
  Menu,
  X,
  Mail,
  KeyRound,
  Network,
  Flame,
  Sliders
} from "lucide-react";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  alertCount: number;
  systemStatus: "Secure" | "Warning" | "Critical";
  mobileOpen?: boolean;
  onClose?: () => void;
}

export default function Sidebar({ activeTab, setActiveTab, alertCount, systemStatus, mobileOpen, onClose }: SidebarProps) {
  const [currentTime, setCurrentTime] = useState<string>("");
  const [currentDate, setCurrentDate] = useState<string>("");
  const [collapsed, setCollapsed] = useState<boolean>(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      setCurrentDate(now.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "api-monitor", label: "API Monitor", icon: Activity },
    { id: "traffic-analysis", label: "Traffic Analysis", icon: Network },
    { id: "waf", label: "WAF (Firewall)", icon: Shield },
    { id: "rate-limiting", label: "Rate Limiting", icon: Sliders },
    { id: "top-threats", label: "Top Threats", icon: Flame },
    { id: "security-logs", label: "Security Logs", icon: ShieldAlert },
    { id: "vulnerability-scanner", label: "Vulnerability Scanner", icon: Radar },
    { id: "attack-map", label: "Attack Map", icon: Globe },
    { id: "security-health", label: "Security Health", icon: ShieldCheck },
    { id: "alerts", label: "Alerts & Notifications", icon: Bell, badge: alertCount },
    { id: "users", label: "User Management", icon: Users },
    { id: "api-keys", label: "API Keys", icon: Key },
    { id: "reports", label: "Reports", icon: BarChart3 },
    { id: "audit-trail", label: "Audit Trail", icon: ClipboardList },
    { id: "settings", label: "Settings", icon: Settings },
    { id: "mfa", label: "Two-Factor Auth", icon: Shield },
    { id: "breach-lookup", label: "Breach Lookup", icon: Mail },
    { id: "password-tester", label: "Password Test", icon: KeyRound },
  ];

  return (
    <aside 
      className={`bg-cyber-card border-r border-cyber-border flex flex-col h-screen transition-all duration-300 select-none 
        lg:static fixed top-0 bottom-0 left-0 z-50
        ${collapsed ? "lg:w-16" : "lg:w-64"} 
        ${mobileOpen ? "translate-x-0 w-64" : "-translate-x-full lg:translate-x-0 w-64"}
      `}
      id="app-sidebar"
    >
      {/* Brand Header */}
      <div className="p-4 border-b border-cyber-border flex items-center justify-between h-16">
        {!collapsed && (
          <div className="flex items-center gap-2 font-display font-bold text-sm tracking-wider text-brand-blue animate-pulse">
            <Shield className="w-5 h-5 text-brand-blue" />
            <span>SECURE-GATE</span>
          </div>
        )}
        {collapsed && (
          <Shield className="w-6 h-6 text-brand-blue mx-auto animate-pulse" />
        )}
        <button 
          onClick={() => setCollapsed(!collapsed)}
          className="text-gray-400 hover:text-white p-1 rounded hover:bg-cyber-border transition"
          title={collapsed ? "Expand Sidebar" : "Collapse Sidebar"}
        >
          {collapsed ? <Menu className="w-4 h-4" /> : <X className="w-4 h-4" />}
        </button>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 overflow-y-auto px-2 py-4 space-y-1">
        {menuItems.map((item) => {
          const IconComponent = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                onClose?.();
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-all group relative ${
                isActive 
                  ? "bg-brand-blue text-white shadow-lg shadow-brand-blue/20" 
                  : "text-gray-400 hover:text-white hover:bg-cyber-border/40"
              }`}
              id={`sidebar-item-${item.id}`}
            >
              <IconComponent className={`w-4 h-4 flex-shrink-0 ${isActive ? "text-white" : "text-gray-400 group-hover:text-white"}`} />
              
              {!collapsed && (
                <span className="truncate flex-1 text-left">{item.label}</span>
              )}

              {!collapsed && item.badge !== undefined && item.badge > 0 && (
                <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${isActive ? "bg-white text-brand-blue" : "bg-red-500 text-white"}`}>
                  {item.badge}
                </span>
              )}

              {/* Tooltip for collapsed mode */}
              {collapsed && (
                <div className="absolute left-full ml-2 px-2 py-1 bg-cyber-dark border border-cyber-border text-white text-xs rounded opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-opacity duration-200 whitespace-nowrap z-50 shadow-md">
                  {item.label} {item.badge ? `(${item.badge})` : ""}
                </div>
              )}
            </button>
          );
        })}
      </nav>

      {/* System Status Footer */}
      <div className="p-4 border-t border-cyber-border text-xs text-gray-400">
        {!collapsed ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] uppercase tracking-wider font-semibold">System Status</span>
              <div className="flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${
                  systemStatus === "Secure" ? "bg-green-500 animate-ping" : systemStatus === "Warning" ? "bg-amber-500" : "bg-red-500"
                }`}></span>
                <span className={`font-semibold ${
                  systemStatus === "Secure" ? "text-green-500" : systemStatus === "Warning" ? "text-amber-500" : "text-red-500"
                }`}>
                  {systemStatus}
                </span>
              </div>
            </div>
            <div className="space-y-0.5 font-mono text-[10px] text-gray-500">
              <div>Last Updated:</div>
              <div className="text-gray-300 font-medium">{currentTime}</div>
              <div className="text-gray-400 text-[9px]">{currentDate}</div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <span className={`w-2 h-2 rounded-full ${
              systemStatus === "Secure" ? "bg-green-500" : systemStatus === "Warning" ? "bg-amber-500" : "bg-red-500"
            }`} title={`Status: ${systemStatus}`}></span>
            <ShieldCheck className="w-4 h-4 text-gray-500" title="Secure Gate Active" />
          </div>
        )}
      </div>
    </aside>
  );
}
