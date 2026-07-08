import React, { useState } from "react";
import { Users, UserPlus, Shield, ShieldAlert, CheckCircle, Ban, Trash2, Key, RefreshCw } from "lucide-react";

interface UserRecord {
  id: string;
  username: string;
  fullName: string;
  role: "Owner" | "SOC Auditor" | "Developer" | "Viewer";
  status: "Active" | "Suspended";
  mfaEnabled: boolean;
  lastActive: string;
}

export default function UserManagementView() {
  const [users, setUsers] = useState<UserRecord[]>([
    { id: "usr-1", username: "kunal.kharat", fullName: "Kunal Kharat", role: "Owner", status: "Active", mfaEnabled: true, lastActive: "Just now" },
    { id: "usr-2", username: "sec_agent_01", fullName: "Security Agent 01", role: "SOC Auditor", status: "Active", mfaEnabled: true, lastActive: "4 mins ago" },
    { id: "usr-3", username: "john_dev", fullName: "John Developer", role: "Developer", status: "Active", mfaEnabled: false, lastActive: "2 hours ago" },
    { id: "usr-4", username: "viewer_audit", fullName: "Compliance Auditor", role: "Viewer", status: "Suspended", mfaEnabled: false, lastActive: "3 days ago" },
  ]);

  const [newUsername, setNewUsername] = useState("");
  const [newFullName, setNewFullName] = useState("");
  const [newRole, setNewRole] = useState<"Owner" | "SOC Auditor" | "Developer" | "Viewer">("SOC Auditor");
  const [newMfa, setNewMfa] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUsername.trim() || !newFullName.trim()) return;

    // Check if duplicate
    if (users.some(u => u.username.toLowerCase() === newUsername.toLowerCase())) {
      showToast("Error: Username already exists.");
      return;
    }

    const newUser: UserRecord = {
      id: `usr-${Math.random().toString(36).substr(2, 5)}`,
      username: newUsername.trim().toLowerCase(),
      fullName: newFullName.trim(),
      role: newRole,
      status: "Active",
      mfaEnabled: newMfa,
      lastActive: "Never"
    };

    setUsers([...users, newUser]);
    setNewUsername("");
    setNewFullName("");
    setShowAddForm(false);
    showToast(`User ${newUser.username} registered successfully.`);
  };

  const toggleStatus = (id: string) => {
    setUsers(prev => prev.map(u => {
      if (u.id === id) {
        if (u.role === "Owner") {
          showToast("Cannot suspend root Owner privilege.");
          return u;
        }
        const nextStatus = u.status === "Active" ? "Suspended" : "Active";
        showToast(`User ${u.username} state changed to ${nextStatus}.`);
        return { ...u, status: nextStatus };
      }
      return u;
    }));
  };

  const toggleMfa = (id: string) => {
    setUsers(prev => prev.map(u => {
      if (u.id === id) {
        const nextMfa = !u.mfaEnabled;
        showToast(`Two-factor configuration updated for ${u.username}.`);
        return { ...u, mfaEnabled: nextMfa };
      }
      return u;
    }));
  };

  const deleteUser = (id: string) => {
    const targetUser = users.find(u => u.id === id);
    if (targetUser?.role === "Owner") {
      showToast("Cannot delete root system account.");
      return;
    }
    setUsers(prev => prev.filter(u => u.id !== id));
    if (targetUser) {
      showToast(`User account ${targetUser.username} permanently deleted.`);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0d162a] border-l-4 border-brand-blue p-4 rounded shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-bottom-5 duration-200">
          <Shield className="w-5 h-5 text-brand-blue animate-pulse" />
          <p className="text-xs font-mono text-gray-200">{toastMessage}</p>
        </div>
      )}

      {/* Header Controls */}
      <div className="bg-cyber-card border border-cyber-border rounded-xl p-5 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-gray-200 flex items-center gap-2">
            <Users className="w-4 h-4 text-brand-blue" />
            Administrative User Directory
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">Control operational node clearance, roles, and credential parameters.</p>
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="px-4 py-2 bg-brand-blue hover:bg-brand-blue/80 text-white rounded-lg text-[10px] font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 transition cursor-pointer shrink-0"
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span>{showAddForm ? "Cancel Form" : "Register Admin"}</span>
        </button>
      </div>

      {/* Add User Form Drawer */}
      {showAddForm && (
        <form onSubmit={handleAddUser} className="bg-cyber-card border border-brand-blue/20 p-5 rounded-xl space-y-4 shadow-lg animate-in fade-in duration-200">
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-brand-blue flex items-center gap-1.5">
            <UserPlus className="w-4 h-4" />
            Provision New Security Node Account
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-mono text-gray-400 block">Username ID</label>
              <input
                type="text"
                required
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                placeholder="eg. john_auditor"
                className="w-full bg-cyber-dark border border-cyber-border rounded-lg px-3 py-2 text-xs text-gray-200 placeholder-gray-600 focus:outline-none focus:border-brand-blue"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase font-mono text-gray-400 block">Full Name</label>
              <input
                type="text"
                required
                value={newFullName}
                onChange={(e) => setNewFullName(e.target.value)}
                placeholder="eg. John Doe"
                className="w-full bg-cyber-dark border border-cyber-border rounded-lg px-3 py-2 text-xs text-gray-200 placeholder-gray-600 focus:outline-none focus:border-brand-blue"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase font-mono text-gray-400 block">Role Class</label>
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as any)}
                className="w-full bg-cyber-dark border border-cyber-border rounded-lg px-3 py-2 text-xs text-gray-300 focus:outline-none focus:border-brand-blue"
              >
                <option value="SOC Auditor">SOC Auditor</option>
                <option value="Developer">Developer</option>
                <option value="Viewer">Viewer</option>
              </select>
            </div>

            <div className="flex items-center gap-3 pt-5 pl-2">
              <input
                type="checkbox"
                id="mfa"
                checked={newMfa}
                onChange={(e) => setNewMfa(e.target.checked)}
                className="w-4 h-4 rounded border-cyber-border bg-cyber-dark text-brand-blue accent-brand-blue focus:ring-0 focus:ring-offset-0"
              />
              <label htmlFor="mfa" className="text-xs text-gray-300 cursor-pointer select-none">Require Enforced 2FA</label>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="px-6 py-2 bg-brand-blue hover:bg-brand-blue/80 text-white font-mono text-[10px] uppercase font-bold tracking-wider rounded-lg cursor-pointer transition"
            >
              Commit User Provisioning
            </button>
          </div>
        </form>
      )}

      {/* Main Directory Table */}
      <div className="bg-cyber-card border border-cyber-border rounded-xl p-5 shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-cyber-border text-[10px] uppercase font-mono tracking-wider text-gray-500">
                <th className="pb-3 pl-2">Security Identity</th>
                <th className="pb-3">Role Node</th>
                <th className="pb-3">Credential Status</th>
                <th className="pb-3">Two-Factor Authentication</th>
                <th className="pb-3">Last Active Pulse</th>
                <th className="pb-3 text-right pr-2">Security Audits</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cyber-border/40 text-xs text-gray-300">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-cyber-dark/30 transition">
                  {/* Identity */}
                  <td className="py-3.5 pl-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-cyber-dark border border-cyber-border flex items-center justify-center font-mono font-bold text-xs text-brand-blue">
                        {u.username.substring(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-semibold text-gray-200">{u.fullName}</div>
                        <div className="font-mono text-[10px] text-gray-500 mt-0.5">@{u.username}</div>
                      </div>
                    </div>
                  </td>

                  {/* Role */}
                  <td className="py-3.5">
                    <span className="font-medium text-gray-300 flex items-center gap-1.5">
                      <Shield className="w-3.5 h-3.5 text-brand-blue shrink-0" />
                      {u.role}
                    </span>
                  </td>

                  {/* Status */}
                  <td className="py-3.5">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold border ${
                      u.status === "Active" 
                        ? "bg-green-500/10 text-green-400 border-green-500/20" 
                        : "bg-red-500/10 text-red-400 border-red-500/20 animate-pulse"
                    }`}>
                      {u.status}
                    </span>
                  </td>

                  {/* 2FA */}
                  <td className="py-3.5">
                    <div className="flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={u.mfaEnabled}
                        onChange={() => toggleMfa(u.id)}
                        className="w-3.5 h-3.5 rounded border-cyber-border bg-cyber-dark text-brand-blue accent-brand-blue cursor-pointer focus:ring-0 focus:ring-offset-0"
                      />
                      <span className={`text-[10px] font-mono ${u.mfaEnabled ? "text-green-400" : "text-gray-500"}`}>
                        {u.mfaEnabled ? "ENFORCED" : "INACTIVE"}
                      </span>
                    </div>
                  </td>

                  {/* Last Active */}
                  <td className="py-3.5">
                    <span className="font-mono text-gray-400 text-[10px]">{u.lastActive}</span>
                  </td>

                  {/* Actions */}
                  <td className="py-3.5 text-right pr-2">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => toggleStatus(u.id)}
                        disabled={u.role === "Owner"}
                        title={u.status === "Active" ? "Suspend user" : "Activate user"}
                        className={`p-1.5 rounded border cursor-pointer transition ${
                          u.role === "Owner"
                            ? "border-cyber-border text-gray-600 cursor-not-allowed opacity-50"
                            : u.status === "Active"
                            ? "bg-amber-500/10 hover:bg-amber-500/20 border-amber-500/20 text-amber-400 hover:border-amber-500/40"
                            : "bg-green-500/10 hover:bg-green-500/20 border-green-500/20 text-green-400 hover:border-green-500/40"
                        }`}
                      >
                        <Ban className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => deleteUser(u.id)}
                        disabled={u.role === "Owner"}
                        title="Delete User permanently"
                        className={`p-1.5 rounded border cursor-pointer transition ${
                          u.role === "Owner"
                            ? "border-cyber-border text-gray-600 cursor-not-allowed opacity-50"
                            : "bg-red-500/10 hover:bg-red-500/20 border-red-500/20 text-red-400 hover:border-red-500/40"
                        }`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
