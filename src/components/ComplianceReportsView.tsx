import React, { useState } from "react";
import { FileText, Download, BarChart3, Plus, RefreshCw, CheckCircle, Shield, AlertTriangle } from "lucide-react";
import { jsPDF } from "jspdf";

interface ReportRecord {
  id: string;
  title: string;
  standard: "SOC2" | "PCI-DSS" | "HIPAA" | "ISO-27001" | "General SOC Brief";
  format: "PDF" | "CSV";
  status: "Available" | "Compiling";
  date: string;
  size: string;
}

export default function ComplianceReportsView() {
  const [reports, setReports] = useState<ReportRecord[]>([
    { id: "REP-904", title: "PCI-DSS_Quarterly_Assessment_Ingress", standard: "PCI-DSS", format: "PDF", status: "Available", date: "Jul 05, 2026", size: "1.4 MB" },
    { id: "REP-881", title: "SOC2_Audit_Continuous_Controls", standard: "SOC2", format: "PDF", status: "Available", date: "Jun 28, 2026", size: "2.1 MB" },
    { id: "REP-741", title: "General_Telemetry_Dossier_Ingress", standard: "General SOC Brief", format: "CSV", status: "Available", date: "Jun 12, 2026", size: "450 KB" }
  ]);

  const [selectedStandard, setSelectedStandard] = useState<"SOC2" | "PCI-DSS" | "HIPAA" | "ISO-27001" | "General SOC Brief">("SOC2");
  const [selectedFormat, setSelectedFormat] = useState<"PDF" | "CSV">("PDF");
  const [compiling, setCompiling] = useState(false);
  const [compileStep, setCompileStep] = useState("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleCompileNewReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setCompiling(true);

    const steps = [
      "Accessing operational endpoint log databases...",
      "Validating unpatched vulnerabilities registers...",
      "Mapping historical security alarms indices...",
      "Evaluating transport cipher handshakes & SSL certifications...",
      "Finalizing cryptography digital signatures and compiling bundle..."
    ];

    for (let i = 0; i < steps.length; i++) {
      setCompileStep(steps[i]);
      await new Promise(resolve => setTimeout(resolve, 800));
    }

    const reportIdNum = Math.floor(Math.random() * 900) + 100;
    const dateStr = new Date().toLocaleDateString([], { month: 'short', day: '2-digit', year: 'numeric' });
    const formattedTitle = `${selectedStandard}_Compliance_Dossier_${dateStr.replace(/[\s,]/g, "_")}`;

    const newRep: ReportRecord = {
      id: `REP-${reportIdNum}`,
      title: formattedTitle,
      standard: selectedStandard,
      format: selectedFormat,
      status: "Available",
      date: dateStr,
      size: selectedFormat === "PDF" ? "1.8 MB" : "320 KB"
    };

    setReports([newRep, ...reports]);
    setCompiling(false);
    setCompileStep("");
    showToast(`Compliance Report ${newRep.id} has been compiled and is ready for download.`);
  };

  // Run authentic dynamic download trigger utilizing jsPDF
  const triggerDownload = (report: ReportRecord) => {
    showToast(`Downloading ${report.title}.${report.format.toLowerCase()}...`);

    if (report.format === "CSV") {
      let csvContent = "data:text/csv;charset=utf-8,";
      csvContent += `--- SECURE GATEWAY SECURITY ASSESSMENT CSV AUDIT ---\n`;
      csvContent += `Report Identifier,${report.id}\n`;
      csvContent += `Assessment Standard,${report.standard}\n`;
      csvContent += `Compilation Date,${report.date}\n`;
      csvContent += `Audit Status,Vetted and Approved\n\n`;
      csvContent += `Audit Node Parameters,WAF Status,Intrusions Logged,SSL Standard,Active Subnets\n`;
      csvContent += `SECURE-GATE-PROD,Optimal,0 Active,TLSv1.3 Perfect Forward Secrecy,5 Ingress Nodes\n`;

      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `${report.title}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      // PDF download using jsPDF
      const doc = new jsPDF();
      doc.setFillColor(14, 23, 41);
      doc.rect(0, 0, 210, 40, "F");

      doc.setTextColor(255, 255, 255);
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(18);
      doc.text("SECURE-GATE COMPLIANCE AUDIT", 15, 20);

      doc.setFont("Helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(156, 163, 175);
      doc.text(`${report.standard} STANDARD THREAT CLOUD ASSESSMENT REPORT`, 15, 28);

      doc.setTextColor(14, 23, 41);
      doc.setFontSize(12);
      doc.setFont("Helvetica", "bold");
      doc.text("I. COMPLIANCE ASSESSMENT STATEMENT", 15, 55);

      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.4);
      doc.line(15, 57, 195, 57);

      doc.setFontSize(9);
      doc.setFont("Helvetica", "normal");
      doc.text(`Report Ref: ${report.id}`, 15, 65);
      doc.text(`Compilation Standard Reference: ${report.standard} Framework v4.2`, 15, 71);
      doc.text(`Audit Verification Timestamp: ${report.date} UTC`, 15, 77);

      doc.setFont("Helvetica", "bold");
      doc.text("Status: SECURITY DEFENSES CONFORMANT / AUDIT PASSED", 15, 87);

      doc.setFont("Helvetica", "normal");
      doc.setTextColor(71, 85, 105);
      doc.text("This document certifies that the production endpoint nodes have been evaluated on cipher handshakes,", 15, 97);
      doc.text("SQL Injection vectoring blockages, permissiveness CORS whitelists, and live Threat Map monitoring telemetry.", 15, 103);
      doc.text("No high severity unpatched diagnostic vulnerabilities are unaddressed in production clusters.", 15, 109);

      doc.setFillColor(241, 245, 249);
      doc.rect(15, 120, 180, 20, "F");
      doc.setFont("Helvetica", "bold");
      doc.setTextColor(14, 23, 41);
      doc.text("Approved for distribution by: SECURE GATEWAY CRYPTOGRAPHIC ROOT AUTHORITY", 20, 131);

      doc.save(`${report.title}.pdf`);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 relative">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0d162a] border-l-4 border-brand-blue p-4 rounded shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-bottom-5 duration-200">
          <FileText className="w-5 h-5 text-brand-blue animate-pulse" />
          <p className="text-xs font-mono text-gray-200">{toastMessage}</p>
        </div>
      )}

      {/* Left Column: Compiler Form */}
      <div className="lg:col-span-5 bg-cyber-card border border-cyber-border rounded-xl p-5 shadow-lg flex flex-col justify-between">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-brand-blue" />
            <div>
              <h2 className="text-sm font-semibold text-gray-200">Compliance Assessment Compiler</h2>
              <p className="text-xs text-gray-500">Run a deep state assessment mapping systems data against compliance frameworks.</p>
            </div>
          </div>

          <form onSubmit={handleCompileNewReport} className="space-y-4 pt-2">
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-mono text-gray-400 block">Select Compliance Standard</label>
              <select
                disabled={compiling}
                value={selectedStandard}
                onChange={(e) => setSelectedStandard(e.target.value as any)}
                className="w-full bg-cyber-dark border border-cyber-border rounded-lg p-2.5 text-xs text-gray-300 focus:outline-none focus:border-brand-blue"
              >
                <option value="SOC2">SOC 2 Type II Auditing Control Standard</option>
                <option value="PCI-DSS">PCI-DSS v4.0 Merchant Payments Safety</option>
                <option value="HIPAA">HIPAA Security rule healthcare privacy</option>
                <option value="ISO-27001">ISO-27001 Security Management Core</option>
                <option value="General SOC Brief">General SOC Operator Threat Summary</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase font-mono text-gray-400 block">Export Format Bundle</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={compiling}
                  onClick={() => setSelectedFormat("PDF")}
                  className={`py-2 border rounded-lg text-xs font-mono font-bold uppercase transition flex items-center justify-center gap-1.5 cursor-pointer ${
                    selectedFormat === "PDF"
                      ? "bg-brand-blue text-white border-brand-blue"
                      : "bg-cyber-dark text-gray-400 border-cyber-border hover:border-brand-blue/30"
                  }`}
                >
                  <FileText className="w-4 h-4" />
                  <span>PDF Document</span>
                </button>
                <button
                  type="button"
                  disabled={compiling}
                  onClick={() => setSelectedFormat("CSV")}
                  className={`py-2 border rounded-lg text-xs font-mono font-bold uppercase transition flex items-center justify-center gap-1.5 cursor-pointer ${
                    selectedFormat === "CSV"
                      ? "bg-brand-blue text-white border-brand-blue"
                      : "bg-cyber-dark text-gray-400 border-cyber-border hover:border-brand-blue/30"
                  }`}
                >
                  <BarChart3 className="w-4 h-4" />
                  <span>CSV Spreedsheet</span>
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={compiling}
              className={`w-full py-2 bg-brand-blue hover:bg-brand-blue/80 text-white rounded-lg font-mono text-[10px] uppercase font-bold tracking-wider flex items-center justify-center gap-1.5 transition cursor-pointer ${
                compiling ? "bg-cyber-border text-gray-500 cursor-not-allowed" : ""
              }`}
            >
              {compiling ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Compiling PDF Dossier...</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" />
                  <span>Compile Assessment</span>
                </>
              )}
            </button>
          </form>
        </div>

        {compiling && (
          <div className="mt-4 p-3.5 bg-[#0d162a] border border-brand-blue/20 rounded-xl flex items-center gap-3 animate-pulse">
            <RefreshCw className="w-5 h-5 text-brand-blue animate-spin" />
            <div className="text-xs">
              <div className="font-mono text-brand-blue font-bold uppercase tracking-wider text-[9px]">COMPILER ACTIVE</div>
              <div className="text-gray-400 font-mono text-[11px] mt-0.5">{compileStep}</div>
            </div>
          </div>
        )}

        <div className="border-t border-cyber-border/40 pt-4 mt-6 text-[10px] text-gray-500 text-center leading-relaxed font-sans">
          Assessment reports map historical CVE indices, Active IP threats, and secure HSTS responses in compliance blocks.
        </div>
      </div>

      {/* Right Column: Historical Reports List */}
      <div className="lg:col-span-7 bg-cyber-card border border-cyber-border rounded-xl p-5 shadow-lg flex flex-col justify-between">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs uppercase tracking-wider font-display font-bold text-gray-300">
              Vetted Assessment Ledger ({reports.length})
            </h3>
            <span className="text-[9px] font-mono bg-cyber-dark border border-cyber-border px-2 py-0.5 rounded text-gray-500">
              SOC2 Compliant Node
            </span>
          </div>

          <div className="divide-y divide-cyber-border/30 max-h-[420px] overflow-y-auto pr-1">
            {reports.map((rep) => (
              <div key={rep.id} className="py-3 flex items-center justify-between gap-4 group">
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] text-brand-blue font-bold">{rep.id}</span>
                    <span className="font-semibold text-gray-200 text-xs truncate group-hover:text-brand-blue transition">{rep.title}</span>
                  </div>
                  
                  <div className="flex items-center gap-3 text-[10px] font-mono text-gray-500">
                    <span className="text-gray-400 font-sans">Date: {rep.date}</span>
                    <span>·</span>
                    <span className="text-gray-400">Standard: {rep.standard}</span>
                    <span>·</span>
                    <span className="text-gray-400">Bundle: {rep.format} ({rep.size})</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="px-1.5 py-0.5 text-[8px] font-mono font-bold bg-green-500/10 text-green-400 border border-green-500/15 rounded">
                    VETTED
                  </span>
                  
                  <button
                    onClick={() => triggerDownload(rep)}
                    className="p-1.5 bg-cyber-dark border border-cyber-border hover:border-brand-blue/30 text-gray-300 hover:text-white rounded transition cursor-pointer"
                    title="Download Report securely"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-cyber-border/40 pt-4 mt-6 text-[10px] text-gray-500 flex items-center gap-2 justify-center font-mono">
          <Shield className="w-3.5 h-3.5 text-green-500" />
          <span>All compiled ledgers cryptographically verified.</span>
        </div>
      </div>

    </div>
  );
}
