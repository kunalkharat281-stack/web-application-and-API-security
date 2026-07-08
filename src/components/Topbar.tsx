import { useState } from "react";
import { Search, Bell, Settings, Maximize2, User, ChevronDown, CheckCircle, ShieldAlert, Menu } from "lucide-react";

interface TopbarProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  systemStatus: string;
  setSystemStatus: (status: "Secure" | "Warning" | "Critical") => void;
  onToggleMobileSidebar?: () => void;
}

export default function Topbar({ searchQuery, setSearchQuery, systemStatus, setSystemStatus, onToggleMobileSidebar }: TopbarProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const mockNotifications = [
    { id: 1, title: "SQL Injection Blocked", desc: "Blocked traffic from 185.234.216.34", time: "2 mins ago", type: "alert" },
    { id: 2, title: "Vulnerability Scan Complete", desc: "0 critical vulnerabilities found", time: "15 mins ago", type: "success" },
    { id: 3, title: "Brute Force Warning", desc: "Failed logins on admin console", time: "30 mins ago", type: "warning" },
    { id: 4, title: "SSL Certification Active", desc: "Renews in 45 days automatically", time: "1 hour ago", type: "info" }
  ];

  const handleFullscreen = () => {
    try {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().then(() => {
          setIsFullscreen(true);
        }).catch(() => {});
      } else {
        if (document.exitFullscreen) {
          document.exitFullscreen();
          setIsFullscreen(false);
        }
      }
    } catch (e) {
      // Graceful fallback for iframes where fullscreen might be blocked
      setIsFullscreen(!isFullscreen);
    }
  };

  return (
    <header className="bg-cyber-card border-b border-cyber-border h-16 flex items-center justify-between px-4 sm:px-6 flex-shrink-0 relative z-30">
      {/* Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleMobileSidebar}
          className="lg:hidden p-1.5 text-gray-400 hover:text-white rounded-lg hover:bg-cyber-border/40 transition cursor-pointer"
          title="Toggle Navigation Menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="font-display font-semibold text-xs md:text-sm tracking-wide text-gray-100 uppercase hidden sm:block">
          Web Application & API Security Dashboard
        </h1>
        <div className="sm:hidden text-brand-blue font-bold font-display text-xs sm:text-sm tracking-wider">
          SECURE-GATE
        </div>
      </div>

      {/* Center Search Bar */}
      <div className="flex-1 max-w-md mx-6">
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search threats, IPs, paths or vulnerabilities..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-cyber-dark border border-cyber-border rounded-lg pl-9 pr-4 py-1.5 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-brand-blue/50 focus:ring-1 focus:ring-brand-blue/30 transition-all font-sans"
            id="global-search-input"
          />
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-4">
        {/* Fullscreen Button */}
        <button
          onClick={handleFullscreen}
          className="text-gray-400 hover:text-gray-100 p-1.5 rounded-lg hover:bg-cyber-border/50 transition cursor-pointer hidden md:block"
          title="Toggle Fullscreen"
        >
          <Maximize2 className={`w-4 h-4 ${isFullscreen ? "text-brand-blue" : ""}`} />
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowProfileMenu(false);
            }}
            className="text-gray-400 hover:text-gray-100 p-1.5 rounded-lg hover:bg-cyber-border/50 transition cursor-pointer relative"
            id="notifications-bell-btn"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-0.5 right-0.5 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-cyber-card border border-cyber-border rounded-lg shadow-xl py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="flex items-center justify-between px-4 py-1.5 border-b border-cyber-border">
                <span className="text-xs font-semibold text-gray-200">Recent Security Alerts</span>
                <span className="text-[10px] text-brand-blue hover:underline cursor-pointer">Mark all read</span>
              </div>
              <div className="max-h-64 overflow-y-auto divide-y divide-cyber-border/60">
                {mockNotifications.map((notif) => (
                  <div key={notif.id} className="p-3 hover:bg-cyber-dark/40 transition cursor-pointer text-xs">
                    <div className="flex justify-between items-start mb-0.5">
                      <span className="font-semibold text-gray-300 flex items-center gap-1">
                        {notif.type === "alert" || notif.type === "warning" ? (
                          <ShieldAlert className="w-3.5 h-3.5 text-red-500 flex-shrink-0" />
                        ) : (
                          <CheckCircle className="w-3.5 h-3.5 text-green-500 flex-shrink-0" />
                        )}
                        {notif.title}
                      </span>
                      <span className="text-[9px] text-gray-500 font-mono">{notif.time}</span>
                    </div>
                    <p className="text-gray-400 text-[11px] leading-relaxed pl-4.5">{notif.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* System Settings State Toggle (Helper tool for quick state demonstration) */}
        <div className="hidden lg:flex items-center gap-1 bg-cyber-dark border border-cyber-border rounded-lg px-2 py-1 text-[10px] font-mono">
          <span className="text-gray-500">SIM STATUS:</span>
          <select 
            value={systemStatus} 
            onChange={(e) => setSystemStatus(e.target.value as any)}
            className="bg-transparent text-brand-blue font-semibold focus:outline-none cursor-pointer"
          >
            <option value="Secure" className="bg-cyber-dark text-green-500">SECURE</option>
            <option value="Warning" className="bg-cyber-dark text-amber-500">WARNING</option>
            <option value="Critical" className="bg-cyber-dark text-red-500">CRITICAL</option>
          </select>
        </div>

        {/* User Profile dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setShowProfileMenu(!showProfileMenu);
              setShowNotifications(false);
            }}
            className="flex items-center gap-2.5 p-1.5 rounded-lg hover:bg-cyber-border/50 transition cursor-pointer"
            id="user-profile-menu-btn"
          >
            <div className="w-8 h-8 rounded-full bg-brand-blue/10 border border-brand-blue/30 flex items-center justify-center text-brand-blue font-semibold text-xs">
              AD
            </div>
            <div className="hidden md:block text-left text-xs">
              <div className="font-semibold text-gray-200">Admin</div>
              <div className="text-[10px] text-gray-400 font-mono">Super Admin</div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
          </button>

          {/* Profile Dropdown */}
          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-48 bg-cyber-card border border-cyber-border rounded-lg shadow-xl py-1.5 z-50 text-xs">
              <div className="px-4 py-2 border-b border-cyber-border">
                <p className="font-semibold text-gray-200">Security Team</p>
                <p className="text-[10px] text-gray-400 font-mono">admin@securegate.io</p>
              </div>
              <button 
                onClick={() => { setShowProfileMenu(false); alert("Auditing simulation logs triggered."); }}
                className="w-full text-left px-4 py-2 text-gray-300 hover:bg-cyber-border/40 hover:text-white transition"
              >
                Security Logs Export
              </button>
              <button 
                onClick={() => { setShowProfileMenu(false); alert("WAF configuration refreshed."); }}
                className="w-full text-left px-4 py-2 text-gray-300 hover:bg-cyber-border/40 hover:text-white transition"
              >
                Sync WAF Rules
              </button>
              <div className="border-t border-cyber-border my-1"></div>
              <button 
                onClick={() => { setShowProfileMenu(false); alert("Logging out (Simulation)..."); }}
                className="w-full text-left px-4 py-2 text-red-400 hover:bg-red-500/10 hover:text-red-300 transition"
              >
                Logout Session
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
