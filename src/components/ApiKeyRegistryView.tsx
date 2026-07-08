import React, { useState, useEffect } from "react";
import { Key, Plus, Trash2, Check, Copy, ShieldCheck, Terminal, AlertTriangle } from "lucide-react";

interface ApiKeyRecord {
  id: string;
  name: string;
  token: string;
  scope: "Read Only" | "Read & Write" | "Root Access";
  environment: "Production" | "Sandbox";
  status: "Active" | "Revoked";
  requestsCount: number;
  createdAt: string;
}

export default function ApiKeyRegistryView() {
  const [keys, setKeys] = useState<ApiKeyRecord[]>([
    {
      id: "key-1",
      name: "production-public-gateway-token",
      token: "sg_sk_prod_948afbc2410a56bd1b",
      scope: "Read Only",
      environment: "Production",
      status: "Active",
      requestsCount: 42100,
      createdAt: "May 02, 2026"
    },
    {
      id: "key-2",
      name: "soc-telemetry-integrator-key",
      token: "sg_sk_prod_a0e882c9f4d1a5518b",
      scope: "Read & Write",
      environment: "Production",
      status: "Active",
      requestsCount: 14500,
      createdAt: "May 10, 2026"
    },
    {
      id: "key-3",
      name: "sandbox-developers-sandbox",
      token: "sg_sk_test_6153bca5eef224c88b",
      scope: "Root Access",
      environment: "Sandbox",
      status: "Active",
      requestsCount: 2310,
      createdAt: "Jun 14, 2026"
    }
  ]);

  const [newName, setNewName] = useState("");
  const [newScope, setNewScope] = useState<"Read Only" | "Read & Write" | "Root Access">("Read Only");
  const [newEnv, setNewEnv] = useState<"Production" | "Sandbox">("Production");
  const [showAddForm, setShowAddForm] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Slowly tick up requestsCount to simulate active production loads on keys
  useEffect(() => {
    const interval = setInterval(() => {
      setKeys(prev => prev.map(k => {
        if (k.status === "Active") {
          const delta = Math.floor(Math.random() * 4) + 1;
          return { ...k, requestsCount: k.requestsCount + delta };
        }
        return k;
      }));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleCreateKey = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const prefix = newEnv === "Production" ? "prod" : "test";
    const randHex = Array.from({ length: 18 }, () => Math.floor(Math.random() * 16).toString(16)).join("");
    const generatedToken = `sg_sk_${prefix}_${randHex}`;

    const newKey: ApiKeyRecord = {
      id: `key-${Math.random().toString(36).substr(2, 5)}`,
      name: newName.trim().replace(/\s+/g, "-").toLowerCase(),
      token: generatedToken,
      scope: newScope,
      environment: newEnv,
      status: "Active",
      requestsCount: 0,
      createdAt: new Date().toLocaleDateString([], { month: 'short', day: '2-digit', year: 'numeric' })
    };

    setKeys([...keys, newKey]);
    setNewName("");
    setShowAddForm(false);
    showToast(`API Token ${newKey.name} generated successfully.`);
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedId(id);
      showToast("Token copied securely to clipboard.");
      setTimeout(() => setCopiedId(null), 2000);
    });
  };

  const toggleKeyStatus = (id: string) => {
    setKeys(prev => prev.map(k => {
      if (k.id === id) {
        const nextStatus = k.status === "Active" ? "Revoked" : "Active";
        showToast(`Token '${k.name}' status has been updated to ${nextStatus}.`);
        return { ...k, status: nextStatus };
      }
      return k;
    }));
  };

  const handleDeleteKey = (id: string) => {
    const target = keys.find(k => k.id === id);
    setKeys(prev => prev.filter(k => k.id !== id));
    if (target) {
      showToast(`API Token '${target.name}' permanently deleted.`);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Toast Banner */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0d162a] border-l-4 border-brand-blue p-4 rounded shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-bottom-5 duration-200">
          <Key className="w-5 h-5 text-brand-blue animate-pulse" />
          <p className="text-xs font-mono text-gray-200">{toastMessage}</p>
        </div>
      )}

      {/* Intro Header */}
      <div className="bg-cyber-card border border-cyber-border rounded-xl p-5 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-gray-200 flex items-center gap-2">
            <Key className="w-4 h-4 text-brand-blue" />
            Ingress API Token Registry
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">Generate high-entropy access credentials to link server components with external microservices.</p>
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="px-4 py-2 bg-brand-blue hover:bg-brand-blue/80 text-white rounded-lg text-[10px] font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 transition cursor-pointer shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{showAddForm ? "Cancel Request" : "Generate Token"}</span>
        </button>
      </div>

      {/* New Key Request Form */}
      {showAddForm && (
        <form onSubmit={handleCreateKey} className="bg-cyber-card border border-brand-blue/20 p-5 rounded-xl space-y-4 shadow-lg animate-in fade-in duration-200">
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-brand-blue flex items-center gap-1.5">
            <Plus className="w-4 h-4" />
            Request Secure Bearer Token Authentication
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-mono text-gray-400 block">Token Alias Descriptor</label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="eg. slack-webhooks-broadcaster"
                className="w-full bg-cyber-dark border border-cyber-border rounded-lg px-3 py-2 text-xs text-gray-200 placeholder-gray-600 focus:outline-none focus:border-brand-blue"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase font-mono text-gray-400 block">Clearance Level (Scope)</label>
              <select
                value={newScope}
                onChange={(e) => setNewScope(e.target.value as any)}
                className="w-full bg-cyber-dark border border-cyber-border rounded-lg px-3 py-2 text-xs text-gray-300 focus:outline-none focus:border-brand-blue"
              >
                <option value="Read Only">Read Only (Telemetry fetchers)</option>
                <option value="Read & Write">Read & Write (Security operator integrations)</option>
                <option value="Root Access">Root Access (Admin overrides)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase font-mono text-gray-400 block">Operational Environment</label>
              <select
                value={newEnv}
                onChange={(e) => setNewEnv(e.target.value as any)}
                className="w-full bg-cyber-dark border border-cyber-border rounded-lg px-3 py-2 text-xs text-gray-300 focus:outline-none focus:border-brand-blue"
              >
                <option value="Production">Production (sg_sk_prod_*)</option>
                <option value="Sandbox">Sandbox / Development (sg_sk_test_*)</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="px-6 py-2 bg-brand-blue hover:bg-brand-blue/80 text-white font-mono text-[10px] uppercase font-bold tracking-wider rounded-lg cursor-pointer transition"
            >
              Issue High-Entropy Token
            </button>
          </div>
        </form>
      )}

      {/* API Keys Table */}
      <div className="bg-cyber-card border border-cyber-border rounded-xl p-5 shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-cyber-border text-[10px] uppercase font-mono tracking-wider text-gray-500">
                <th className="pb-3 pl-2">Token Name / Descriptor</th>
                <th className="pb-3">Secret Bearer Signature</th>
                <th className="pb-3">Clearance Scope</th>
                <th className="pb-3">Environment</th>
                <th className="pb-3">Current Status</th>
                <th className="pb-3">Simulated Load Rates</th>
                <th className="pb-3 text-right pr-2">Revocation Nodes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cyber-border/40 text-xs text-gray-300">
              {keys.map((k) => (
                <tr key={k.id} className={`hover:bg-cyber-dark/30 transition ${k.status === "Revoked" ? "opacity-60" : ""}`}>
                  
                  {/* Name */}
                  <td className="py-4 pl-2 font-semibold text-gray-200">
                    <div className="flex items-center gap-2">
                      <Terminal className="w-3.5 h-3.5 text-brand-blue shrink-0" />
                      <span>{k.name}</span>
                    </div>
                  </td>

                  {/* Token Signature */}
                  <td className="py-4 font-mono text-[11px] text-gray-400">
                    <div className="flex items-center gap-2">
                      <span className="bg-cyber-dark px-2 py-1 rounded border border-cyber-border select-all">{k.token}</span>
                      <button
                        onClick={() => handleCopy(k.id, k.token)}
                        className="text-gray-500 hover:text-white p-1 hover:bg-cyber-border rounded transition cursor-pointer"
                        title="Copy Key securely"
                      >
                        {copiedId === k.id ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </td>

                  {/* Scope */}
                  <td className="py-4 font-mono text-[11px]">
                    <span className={`px-1.5 py-0.5 rounded ${
                      k.scope === "Root Access" ? "text-red-400 bg-red-500/5 border border-red-500/10" :
                      k.scope === "Read & Write" ? "text-amber-400 bg-amber-500/5 border border-amber-500/10" :
                      "text-gray-400 bg-gray-500/5 border border-gray-500/10"
                    }`}>
                      {k.scope}
                    </span>
                  </td>

                  {/* Env */}
                  <td className="py-4 font-mono text-[11px]">
                    <span className={`font-semibold ${k.environment === "Production" ? "text-brand-blue" : "text-purple-400"}`}>
                      {k.environment}
                    </span>
                  </td>

                  {/* Status */}
                  <td className="py-4">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold border ${
                      k.status === "Active" 
                        ? "bg-green-500/10 text-green-400 border-green-500/20" 
                        : "bg-red-500/10 text-red-400 border-red-500/20"
                    }`}>
                      {k.status}
                    </span>
                  </td>

                  {/* Live Requests Rate */}
                  <td className="py-4 font-mono text-[11px]">
                    <span className="font-bold text-gray-300">{k.requestsCount.toLocaleString()}</span>
                    <span className="text-[9px] text-gray-500 ml-1">api/reqs</span>
                  </td>

                  {/* Actions */}
                  <td className="py-4 text-right pr-2">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => toggleKeyStatus(k.id)}
                        className={`px-2 py-1 rounded border text-[9px] font-mono font-bold uppercase tracking-wider cursor-pointer transition ${
                          k.status === "Active"
                            ? "bg-amber-500/10 hover:bg-amber-500/20 border-amber-500/20 text-amber-400"
                            : "bg-green-500/10 hover:bg-green-500/20 border-green-500/20 text-green-400"
                        }`}
                      >
                        {k.status === "Active" ? "Revoke" : "Restore"}
                      </button>

                      <button
                        onClick={() => handleDeleteKey(k.id)}
                        className="p-1 rounded border bg-red-500/10 hover:bg-red-500/20 border-red-500/20 text-red-400 hover:border-red-500/40 cursor-pointer transition"
                        title="Delete key"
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
