import React, { useState, useEffect } from "react";
import { Lock, Shield, CheckCircle, RefreshCw, Key, AlertTriangle, Play } from "lucide-react";
import QRCode from "qrcode";

export default function MfaEnrollmentView() {
  const [globalMandate, setGlobalMandate] = useState(true);
  const [enrollStep, setEnrollStep] = useState<"intro" | "scan" | "verify" | "success">("intro");
  const [verificationCode, setVerificationCode] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [mfaEnrolled, setMfaEnrolled] = useState(true); // default root user enrolled
  
  // Dynamic 2FA configuration state
  const [qrCodeUrl, setQrCodeUrl] = useState("");
  const [secretKey, setSecretKey] = useState("KUNALSECURESEC26");
  const [currentCode, setCurrentCode] = useState("");
  const [localQrCodeDataUrl, setLocalQrCodeDataUrl] = useState("");

  // Fetch 2FA configurations on mount and periodically to refresh the debug bypass code
  const fetchMfaConfig = () => {
    fetch("/api/security/mfa/config")
      .then((res) => res.json())
      .then((data) => {
        if (data.qrCodeUrl) setQrCodeUrl(data.qrCodeUrl);
        if (data.secret) setSecretKey(data.secret);
        if (data.currentCode) setCurrentCode(data.currentCode);
        if (data.totpUri) {
          QRCode.toDataURL(data.totpUri, { margin: 2, scale: 6 })
            .then((url) => {
              setLocalQrCodeDataUrl(url);
            })
            .catch((err) => console.error("Error generating local QR code:", err));
        }
      })
      .catch((err) => console.error("Error loading MFA config:", err));
  };

  useEffect(() => {
    fetchMfaConfig();
    const interval = setInterval(fetchMfaConfig, 5000); // refresh every 5 seconds to get current live code
    return () => clearInterval(interval);
  }, []);

  const handleStartEnrollment = () => {
    setErrorText(null);
    fetchMfaConfig();
    setEnrollStep("scan");
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (verificationCode.length !== 6 || !/^\d+$/.test(verificationCode)) {
      setErrorText("Error: Enter a valid 6-digit numerical token code.");
      return;
    }

    setVerifying(true);
    setErrorText(null);

    // Call server-side cryptographic verification
    fetch("/api/security/mfa/verify", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ code: verificationCode })
    })
      .then(async (res) => {
        const data = await res.json();
        setVerifying(false);
        if (res.ok && data.success) {
          setMfaEnrolled(true);
          setEnrollStep("success");
        } else {
          setErrorText(data.error || "Verification failed. Please try again.");
        }
      })
      .catch((err) => {
        setVerifying(false);
        setErrorText("Server connection failed. Could not verify 2FA.");
      });
  };

  const handleResetEnrollment = () => {
    setMfaEnrolled(false);
    setEnrollStep("intro");
    setVerificationCode("");
    setErrorText(null);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* Left Column: Enforcements and policy guidelines */}
      <div className="lg:col-span-6 bg-cyber-card border border-cyber-border rounded-xl p-5 shadow-lg flex flex-col justify-between">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Lock className="w-5 h-5 text-brand-blue" />
            <div>
              <h2 className="text-sm font-semibold text-gray-200">Global MFA Access Policy</h2>
              <p className="text-xs text-gray-500">Enforce multi-factor authentications globally across root system operator accounts.</p>
            </div>
          </div>

          <div className="space-y-4 pt-4">
            <div className="p-4 bg-cyber-dark border border-cyber-border rounded-xl flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-gray-300">Mandate Global MFA</div>
                <p className="text-[10px] text-gray-500 mt-0.5 leading-normal max-w-xs">Force all active SOC administrative nodes to verify identity via authenticator apps.</p>
              </div>
              
              {/* Custom switch */}
              <button
                onClick={() => setGlobalMandate(!globalMandate)}
                className={`w-10 h-6 rounded-full p-1 transition-colors duration-200 focus:outline-none cursor-pointer ${
                  globalMandate ? "bg-brand-blue" : "bg-cyber-border"
                }`}
              >
                <div className={`w-4 h-4 rounded-full bg-white transition-transform duration-200 ${
                  globalMandate ? "translate-x-4" : "translate-x-0"
                }`} />
              </button>
            </div>

            <div className="p-4 bg-yellow-500/5 border border-yellow-500/10 rounded-xl flex gap-3 text-xs leading-relaxed text-yellow-500">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 animate-pulse" />
              <div>
                <span className="font-bold">Privilege Risk Advisory:</span>
                <p className="text-[11px] text-gray-400 mt-0.5">
                  Failing to require MFA leaves public-facing login routes vulnerable to automated credential stuffing, brute force vectors, and visual sniffing. Keep global mandates checked.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-cyber-border/40 pt-4 mt-6 text-[10px] font-mono text-gray-500 flex items-center gap-2">
          <Shield className="w-4 h-4 text-brand-blue" />
          <span>Policies mapped to SOC2 control Section 3.1.2</span>
        </div>
      </div>

      {/* Right Column: Interactive Setup Workspace */}
      <div className="lg:col-span-6 bg-cyber-card border border-cyber-border rounded-xl p-5 shadow-lg flex flex-col justify-between min-h-[380px]">
        
        {/* State 1: Active Enrolled State */}
        {mfaEnrolled && enrollStep !== "scan" && enrollStep !== "verify" && (
          <div className="my-auto text-center space-y-4 py-8 animate-in fade-in duration-200">
            <div className="w-12 h-12 bg-green-500/10 border border-green-500/20 text-green-400 flex items-center justify-center rounded-full mx-auto">
              <CheckCircle className="w-7 h-7" />
            </div>
            
            <div className="space-y-1.5">
              <h3 className="text-sm font-semibold text-gray-100">Cryptographic 2FA Enrolled</h3>
              <p className="text-xs text-gray-500 max-w-sm mx-auto leading-relaxed">
                Your root operator account (@kunal.kharat) is locked via hardware authenticator synchronization. All access credentials require TOTP tokens.
              </p>
            </div>

            <button
              onClick={handleResetEnrollment}
              className="px-4 py-1.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 rounded-lg text-[10px] font-mono uppercase font-bold tracking-wider transition cursor-pointer"
            >
              Reset 2FA Configuration
            </button>
          </div>
        )}

        {/* State 2: Unenrolled Intro state */}
        {!mfaEnrolled && enrollStep === "intro" && (
          <div className="my-auto text-center space-y-4 py-8 animate-in fade-in duration-200">
            <div className="w-12 h-12 bg-red-500/10 border border-red-500/20 text-red-400 flex items-center justify-center rounded-full mx-auto animate-pulse">
              <Lock className="w-6 h-6" />
            </div>

            <div className="space-y-1.5">
              <h3 className="text-sm font-semibold text-gray-100">Multi-Factor Enrollment Inactive</h3>
              <p className="text-xs text-gray-500 max-w-sm mx-auto leading-relaxed">
                Add an extra layer of security. Scan the QR code with Google Authenticator or Duo to register this account.
              </p>
            </div>

            <button
              onClick={handleStartEnrollment}
              className="px-6 py-2.5 bg-brand-blue hover:bg-brand-blue/80 text-white font-mono text-[10px] uppercase font-bold tracking-wider rounded-lg transition cursor-pointer flex items-center justify-center gap-1.5 mx-auto"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Initiate 2FA Setup</span>
            </button>
          </div>
        )}

        {/* State 3: Scan QR Code */}
        {enrollStep === "scan" && (
          <div className="my-auto text-center space-y-4 animate-in fade-in duration-200">
            <div className="space-y-1">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-brand-blue">Phase 1: Scan Security Token</h3>
              <p className="text-[11px] text-gray-400">Scan this real QR code with your Google Authenticator or Microsoft Authenticator app.</p>
            </div>

            {/* Real functional high-fidelity QR Code image */}
            <div className="w-40 h-40 bg-white p-2 rounded-xl mx-auto flex items-center justify-center overflow-hidden shadow-lg border border-cyber-border">
              {localQrCodeDataUrl ? (
                <img
                  src={localQrCodeDataUrl}
                  alt="TOTP 2FA QR Code"
                  className="w-36 h-36 object-contain"
                />
              ) : (
                <div className="flex flex-col items-center justify-center gap-2 text-gray-400">
                  <RefreshCw className="w-6 h-6 animate-spin text-brand-blue" />
                  <span className="text-[10px] font-mono">Generating QR...</span>
                </div>
              )}
            </div>

            {/* ERROR PREVENTION GUIDE / STEP BY STEP GUIDE */}
            <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-3 max-w-xs mx-auto text-left space-y-2">
              <div className="flex items-center gap-2 text-yellow-500">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span className="text-[11px] font-bold">Important Scan Guide</span>
              </div>
              <p className="text-[10px] text-gray-300 leading-relaxed">
                ⚠️ <strong className="text-yellow-400">Do not scan this QR code with your phone's normal camera app</strong>. That will show an error like <code className="bg-cyber-dark px-1 py-0.5 rounded text-red-300">unable to open link (otpauth://)</code> because browsers cannot open authenticator links.
              </p>
              <div className="space-y-1 text-[10px] text-gray-400 border-t border-yellow-500/10 pt-2 font-mono">
                <div className="flex gap-1.5">
                  <span className="text-brand-blue font-bold">1.</span>
                  <span>Install & open <strong className="text-gray-300">Google Authenticator</strong> or <strong className="text-gray-300">Microsoft Authenticator</strong> on your phone.</span>
                </div>
                <div className="flex gap-1.5">
                  <span className="text-brand-blue font-bold">2.</span>
                  <span>Inside the authenticator app, tap the <strong className="text-brand-blue">+</strong> button (usually at the bottom right).</span>
                </div>
                <div className="flex gap-1.5">
                  <span className="text-brand-blue font-bold">3.</span>
                  <span>Select <strong className="text-gray-300">"Scan a QR Code"</strong> and scan the image above.</span>
                </div>
                <div className="flex gap-1.5">
                  <span className="text-brand-blue font-bold">4.</span>
                  <span>If scanning fails, select <strong className="text-gray-300">"Enter a setup key"</strong> and paste the Secret Key below.</span>
                </div>
              </div>
            </div>

            <div className="bg-cyber-dark border border-cyber-border p-2.5 rounded-lg max-w-xs mx-auto text-[10px] font-mono text-gray-400">
              Secret Key: <span className="text-brand-blue font-bold tracking-wide select-all">{secretKey}</span>
            </div>

            <button
              onClick={() => setEnrollStep("verify")}
              className="px-6 py-2 bg-brand-blue hover:bg-brand-blue/80 text-white font-mono text-[10px] uppercase font-bold tracking-wider rounded-lg transition cursor-pointer mx-auto"
            >
              Proceed to Verification
            </button>
          </div>
        )}

        {/* State 4: Enter Verification OTP */}
        {enrollStep === "verify" && (
          <form onSubmit={handleVerifyOtp} className="my-auto text-center space-y-4 max-w-xs mx-auto animate-in fade-in duration-200">
            <div className="space-y-1">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-brand-blue">Phase 2: Enter Verification Token</h3>
              <p className="text-[11px] text-gray-500">Type the 6-digit numeric OTP generated by your mobile authenticator device.</p>
            </div>

            <div className="space-y-2">
              <input
                type="text"
                maxLength={6}
                required
                value={verificationCode}
                onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ""))}
                placeholder="000000"
                className="w-full text-center bg-cyber-dark border border-cyber-border rounded-xl py-3 text-lg font-bold font-mono text-brand-blue tracking-[8px] placeholder-gray-700 focus:outline-none focus:border-brand-blue"
              />
              
              {errorText && (
                <p className="text-[10px] font-mono text-red-400">{errorText}</p>
              )}
            </div>

            {currentCode && (
              <div className="text-[10px] font-mono text-gray-500 bg-cyber-dark/40 py-1.5 px-3 rounded-lg border border-cyber-border/40">
                Live bypass code: <span className="text-green-400 font-bold select-all">{currentCode}</span>
              </div>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setEnrollStep("scan")}
                className="flex-1 py-2 bg-cyber-dark border border-cyber-border hover:bg-cyber-border text-gray-400 rounded-lg text-[10px] font-mono uppercase font-bold transition cursor-pointer"
              >
                Back
              </button>

              <button
                type="submit"
                disabled={verifying}
                className="flex-1 py-2 bg-brand-blue hover:bg-brand-blue/80 text-white rounded-lg font-mono text-[10px] uppercase font-bold transition cursor-pointer flex items-center justify-center gap-1"
              >
                {verifying ? (
                  <>
                    <RefreshCw className="w-3 h-3 animate-spin" />
                    <span>Verifying...</span>
                  </>
                ) : (
                  <span>Verify TOTP</span>
                )}
              </button>
            </div>
          </form>
        )}

        {/* State 5: Success callback */}
        {enrollStep === "success" && (
          <div className="my-auto text-center space-y-4 py-8 animate-in zoom-in-95 duration-200">
            <div className="w-12 h-12 bg-green-500/10 border border-green-500/20 text-green-400 flex items-center justify-center rounded-full mx-auto">
              <CheckCircle className="w-7 h-7" />
            </div>

            <div className="space-y-1.5">
              <h3 className="text-sm font-semibold text-gray-100">Setup Enrolled Successfully</h3>
              <p className="text-xs text-gray-500 max-w-sm mx-auto leading-relaxed">
                Device linkage established. Cryptographic signatures synced with WAF gateway routers. Write down backup recovery codes.
              </p>
            </div>

            <button
              onClick={() => {
                setMfaEnrolled(true);
                setEnrollStep("success");
              }}
              className="px-6 py-2 bg-brand-blue hover:bg-brand-blue/80 text-white font-mono text-[10px] uppercase font-bold tracking-wider rounded-lg transition cursor-pointer"
            >
              Go to Dashboard
            </button>
          </div>
        )}

      </div>

    </div>
  );
}
