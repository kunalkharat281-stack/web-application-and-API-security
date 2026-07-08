import React, { useState, useEffect } from "react";
import { 
  Lock, 
  Eye, 
  EyeOff, 
  Check, 
  X, 
  Copy, 
  CheckCircle, 
  RefreshCw, 
  ShieldAlert, 
  ShieldCheck, 
  KeyRound,
  Cpu,
  Info,
  Zap,
  HelpCircle
} from "lucide-react";

export default function PasswordTesterView() {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [copied, setCopied] = useState(false);

  // Generator State
  const [genLength, setGenLength] = useState(16);
  const [genUpper, setGenUpper] = useState(true);
  const [genLower, setGenLower] = useState(true);
  const [genNumbers, setGenNumbers] = useState(true);
  const [genSymbols, setGenSymbols] = useState(true);
  const [generatedPassword, setGeneratedPassword] = useState("");
  const [copiedGen, setCopiedGen] = useState(false);

  // Analyze password metrics
  const evaluatePassword = (pwd: string) => {
    const checks = {
      length: pwd.length >= 12,
      minLength: pwd.length >= 8,
      upper: /[A-Z]/.test(pwd),
      lower: /[a-z]/.test(pwd),
      number: /[0-9]/.test(pwd),
      symbol: /[^A-Za-z0-9]/.test(pwd),
      noRepeat: !/(.)\1{2,}/.test(pwd), // No 3+ identical repeating chars (e.g. "aaa")
      noKeyboardWalk: !/1234|qwer|asdf|zxcv/i.test(pwd),
    };

    // Calculate keyspace size
    let poolSize = 0;
    if (checks.lower) poolSize += 26;
    if (checks.upper) poolSize += 26;
    if (checks.number) poolSize += 10;
    if (checks.symbol) poolSize += 33;

    // Calculate entropy: E = L * log2(poolSize)
    const entropy = pwd.length > 0 && poolSize > 0 
      ? Math.round(pwd.length * Math.log2(poolSize)) 
      : 0;

    // Score from 0 to 100 based on length, complexity and entropy
    let score = 0;
    if (pwd.length > 0) {
      // Base points for length
      score += Math.min(pwd.length * 4, 40); 
      // Multiplier/Bonus for variety
      if (checks.lower) score += 10;
      if (checks.upper) score += 10;
      if (checks.number) score += 10;
      if (checks.symbol) score += 15;
      // Subtract penalty for repeating characters
      if (!checks.noRepeat) score -= 15;
      if (!checks.noKeyboardWalk) score -= 10;
      // Cap/Align score based on actual entropy
      if (entropy < 25) score = Math.min(score, 25);
      else if (entropy < 50) score = Math.min(score, 50);
      else if (entropy < 75) score = Math.min(score, 75);
      else score = Math.min(score + 10, 100);
    }
    
    score = Math.max(0, Math.min(score, 100));

    // Determine strength level
    let strength: "Very Weak" | "Weak" | "Moderate" | "Strong" | "Military-Grade" = "Very Weak";
    let colorClass = "text-red-500 bg-red-500/10 border-red-500/20";
    let progressColor = "bg-red-500";
    
    if (score >= 90 && pwd.length >= 14) {
      strength = "Military-Grade";
      colorClass = "text-cyan-400 bg-cyan-500/10 border-cyan-500/20";
      progressColor = "bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.5)]";
    } else if (score >= 75) {
      strength = "Strong";
      colorClass = "text-green-400 bg-green-500/10 border-green-500/20";
      progressColor = "bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.4)]";
    } else if (score >= 50) {
      strength = "Moderate";
      colorClass = "text-amber-400 bg-amber-500/10 border-amber-500/20";
      progressColor = "bg-amber-500";
    } else if (score >= 25) {
      strength = "Weak";
      colorClass = "text-orange-400 bg-orange-500/10 border-orange-500/20";
      progressColor = "bg-orange-500";
    }

    // Calculate crack times:
    // Typical PC (Consumer Desktop with Hashcat): ~10 billion guesses/sec (10^10)
    // Professional Cracking Rig (Enterprise GPU cluster): ~100 trillion guesses/sec (10^14)
    const pcGuessesPerSec = 1e10;
    const rigGuessesPerSec = 1e14;
    
    const totalGuesses = poolSize > 0 && pwd.length > 0 ? Math.pow(poolSize, pwd.length) : 0;
    
    const formatTime = (seconds: number) => {
      if (seconds <= 0) return "Instantly";
      if (seconds < 1) return "Sub-second";
      if (seconds < 60) return `${Math.round(seconds)} seconds`;
      const minutes = seconds / 60;
      if (minutes < 60) return `${Math.round(minutes)} minutes`;
      const hours = minutes / 60;
      if (hours < 24) return `${Math.round(hours)} hours`;
      const days = hours / 24;
      if (days < 365) return `${Math.round(days)} days`;
      const years = days / 365;
      if (years < 1000) return `${Math.round(years)} years`;
      if (years < 1e6) return `${Math.round(years / 1000)}k years`;
      if (years < 1e9) return `${Math.round(years / 1e6)} million years`;
      if (years < 1e12) return `${Math.round(years / 1e9)} billion years`;
      return "Trillions of years";
    };

    const pcCrackTime = formatTime(totalGuesses / pcGuessesPerSec);
    const rigCrackTime = formatTime(totalGuesses / rigGuessesPerSec);

    return {
      checks,
      entropy,
      score,
      strength,
      colorClass,
      progressColor,
      pcCrackTime,
      rigCrackTime,
      poolSize
    };
  };

  const analysis = evaluatePassword(password);

  // Generate strong password
  const generatePassword = () => {
    const uppercaseChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const lowercaseChars = "abcdefghijklmnopqrstuvwxyz";
    const numberChars = "0123456789";
    const symbolChars = "!@#$%^&*()_+-=[]{}|;:,.<>?";

    let pool = "";
    if (genUpper) pool += uppercaseChars;
    if (genLower) pool += lowercaseChars;
    if (genNumbers) pool += numberChars;
    if (genSymbols) pool += symbolChars;

    if (!pool) {
      setGeneratedPassword("");
      return;
    }

    let result = "";
    // Ensure at least one of each selected set is in the password to start
    const mandatoryChars: string[] = [];
    if (genUpper) mandatoryChars.push(uppercaseChars[Math.floor(Math.random() * uppercaseChars.length)]);
    if (genLower) mandatoryChars.push(lowercaseChars[Math.floor(Math.random() * lowercaseChars.length)]);
    if (genNumbers) mandatoryChars.push(numberChars[Math.floor(Math.random() * numberChars.length)]);
    if (genSymbols) mandatoryChars.push(symbolChars[Math.floor(Math.random() * symbolChars.length)]);

    // Fill the rest randomly
    for (let i = mandatoryChars.length; i < genLength; i++) {
      const randomIndex = Math.floor(Math.random() * pool.length);
      result += pool[randomIndex];
    }

    // Shuffle the result with mandatory characters included
    const finalArray = [...mandatoryChars, ...result.split("")];
    for (let i = finalArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [finalArray[i], finalArray[j]] = [finalArray[j], finalArray[i]];
    }

    const finalPass = finalArray.join("").substring(0, genLength);
    setGeneratedPassword(finalPass);
    setCopiedGen(false);
  };

  // Run generation once on mount or when settings change
  useEffect(() => {
    generatePassword();
  }, [genLength, genUpper, genLower, genNumbers, genSymbols]);

  const copyToClipboard = (text: string, isGen: boolean) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    if (isGen) {
      setCopiedGen(true);
      setTimeout(() => setCopiedGen(false), 2000);
    } else {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300" id="password-tester-view">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-cyber-card border border-cyber-border rounded-xl p-5 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-brand-blue/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="space-y-1 relative z-10">
          <div className="flex items-center gap-2 text-brand-blue">
            <KeyRound className="w-5 h-5" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider">ENTROPY DEFENSE UNIT</span>
          </div>
          <h2 className="text-lg font-display font-bold text-gray-100">Cryptographic Password Strength Analyzer</h2>
          <p className="text-xs text-gray-500">
            Determine password complexity, calculate shannon entropy, and benchmark hypothetical decryption times instantly.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-cyber-dark px-3 py-1.5 rounded-lg border border-cyber-border/80 self-start md:self-auto">
          <Zap className="w-4 h-4 text-brand-blue" />
          <span className="text-[10px] font-mono text-gray-400">Analysis Engine: <strong className="text-brand-blue">REALTIME</strong></span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Real-time Strength Tester Panel */}
        <div className="lg:col-span-7 bg-cyber-card border border-cyber-border rounded-xl p-6 shadow-lg space-y-6">
          <div className="space-y-2">
            <h3 className="text-xs font-mono font-bold uppercase text-gray-400 tracking-wider">
              Input Password to Benchmark
            </h3>
            
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Type a password to test..."
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-cyber-dark/80 border border-cyber-border rounded-lg pl-4 pr-24 py-3 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue/30 transition font-mono tracking-wider"
                id="tester-pwd-input"
              />
              
              <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="p-1.5 text-gray-400 hover:text-gray-200 hover:bg-cyber-border/40 rounded transition"
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
                
                <button
                  type="button"
                  onClick={() => copyToClipboard(password, false)}
                  disabled={!password}
                  className="p-1.5 text-gray-400 hover:text-gray-200 hover:bg-cyber-border/40 rounded transition disabled:opacity-40 disabled:cursor-not-allowed"
                  title="Copy to Clipboard"
                >
                  {copied ? <CheckCircle className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          {password ? (
            <div className="space-y-5 animate-in fade-in duration-200">
              
              {/* Strength Level & Gauge */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-mono uppercase text-gray-500 tracking-wider">Composite Strength:</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider border ${analysis.colorClass}`}>
                      {analysis.strength}
                    </span>
                  </div>
                  <span className="text-xs font-mono font-bold text-gray-300">{analysis.score}%</span>
                </div>
                
                {/* Score Progress Bar */}
                <div className="h-2 w-full bg-cyber-dark rounded-full overflow-hidden border border-cyber-border/50">
                  <div 
                    className={`h-full transition-all duration-300 ${analysis.progressColor}`}
                    style={{ width: `${analysis.score}%` }}
                  ></div>
                </div>
              </div>

              {/* Entropy Stats Grid */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                <div className="bg-cyber-dark/60 border border-cyber-border/40 p-3 rounded-lg text-center space-y-1">
                  <div className="text-[9px] font-mono text-gray-500 uppercase tracking-wider">Bit Entropy</div>
                  <div className="text-base font-bold font-mono text-brand-blue">{analysis.entropy} <span className="text-[10px] font-normal text-gray-500">bits</span></div>
                </div>
                <div className="bg-cyber-dark/60 border border-cyber-border/40 p-3 rounded-lg text-center space-y-1">
                  <div className="text-[9px] font-mono text-gray-500 uppercase tracking-wider">Key Pools</div>
                  <div className="text-base font-bold font-mono text-gray-300">{analysis.poolSize} <span className="text-[10px] font-normal text-gray-500">chars</span></div>
                </div>
                <div className="col-span-2 md:col-span-1 bg-cyber-dark/60 border border-cyber-border/40 p-3 rounded-lg text-center space-y-1 flex flex-col justify-center">
                  <div className="text-[9px] font-mono text-gray-500 uppercase tracking-wider">Audit Result</div>
                  <div className={`text-xs font-mono font-bold uppercase ${analysis.score >= 75 ? "text-green-400" : "text-orange-400"}`}>
                    {analysis.score >= 75 ? "✓ PASSES AUDIT" : "⚠ FAILS AUDIT"}
                  </div>
                </div>
              </div>

              {/* Bruteforce Benchmark Speeds */}
              <div className="border border-cyber-border rounded-xl p-4 bg-cyber-dark/40 space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-gray-300 uppercase tracking-wider border-b border-cyber-border/40 pb-2">
                  <Cpu className="w-4 h-4 text-brand-blue" />
                  <span>Hypothetical Brute-Force Speeds</span>
                </div>
                
                <div className="space-y-2 text-xs font-mono">
                  <div className="flex justify-between items-center py-1">
                    <span className="text-gray-400">Standard Consumer Desktop (10B hashes/s):</span>
                    <span className={`font-bold ${analysis.score >= 50 ? "text-green-400" : "text-red-400"}`}>
                      {analysis.pcCrackTime}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-t border-cyber-border/20">
                    <span className="text-gray-400">Enterprise GPU Cracking Rig (100T hashes/s):</span>
                    <span className={`font-bold ${analysis.score >= 75 ? "text-cyan-400" : "text-red-400"}`}>
                      {analysis.rigCrackTime}
                    </span>
                  </div>
                </div>
              </div>

              {/* Security Audit Requirement Checklist */}
              <div className="space-y-2.5">
                <div className="text-[10px] font-mono uppercase text-gray-500 tracking-wider">
                  Tactical Complexity Requirements
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs font-mono">
                  
                  <div className="flex items-center gap-2 bg-cyber-dark/50 border border-cyber-border/40 p-2.5 rounded-lg">
                    {analysis.checks.minLength ? (
                      <Check className="w-4 h-4 text-green-400 shrink-0" />
                    ) : (
                      <X className="w-4 h-4 text-red-400 shrink-0" />
                    )}
                    <span className={analysis.checks.minLength ? "text-gray-300" : "text-gray-500"}>
                      At least 8 characters
                    </span>
                  </div>

                  <div className="flex items-center gap-2 bg-cyber-dark/50 border border-cyber-border/40 p-2.5 rounded-lg">
                    {analysis.checks.length ? (
                      <Check className="w-4 h-4 text-green-400 shrink-0" />
                    ) : (
                      <X className="w-4 h-4 text-orange-400 shrink-0" />
                    )}
                    <span className={analysis.checks.length ? "text-gray-300" : "text-gray-500"}>
                      Optimal length (≥ 12 characters)
                    </span>
                  </div>

                  <div className="flex items-center gap-2 bg-cyber-dark/50 border border-cyber-border/40 p-2.5 rounded-lg">
                    {analysis.checks.upper ? (
                      <Check className="w-4 h-4 text-green-400 shrink-0" />
                    ) : (
                      <X className="w-4 h-4 text-red-400 shrink-0" />
                    )}
                    <span className={analysis.checks.upper ? "text-gray-300" : "text-gray-500"}>
                      Uppercase character (A-Z)
                    </span>
                  </div>

                  <div className="flex items-center gap-2 bg-cyber-dark/50 border border-cyber-border/40 p-2.5 rounded-lg">
                    {analysis.checks.lower ? (
                      <Check className="w-4 h-4 text-green-400 shrink-0" />
                    ) : (
                      <X className="w-4 h-4 text-red-400 shrink-0" />
                    )}
                    <span className={analysis.checks.lower ? "text-gray-300" : "text-gray-500"}>
                      Lowercase character (a-z)
                    </span>
                  </div>

                  <div className="flex items-center gap-2 bg-cyber-dark/50 border border-cyber-border/40 p-2.5 rounded-lg">
                    {analysis.checks.number ? (
                      <Check className="w-4 h-4 text-green-400 shrink-0" />
                    ) : (
                      <X className="w-4 h-4 text-red-400 shrink-0" />
                    )}
                    <span className={analysis.checks.number ? "text-gray-300" : "text-gray-500"}>
                      Numeric digit (0-9)
                    </span>
                  </div>

                  <div className="flex items-center gap-2 bg-cyber-dark/50 border border-cyber-border/40 p-2.5 rounded-lg">
                    {analysis.checks.symbol ? (
                      <Check className="w-4 h-4 text-green-400 shrink-0" />
                    ) : (
                      <X className="w-4 h-4 text-red-400 shrink-0" />
                    )}
                    <span className={analysis.checks.symbol ? "text-gray-300" : "text-gray-500"}>
                      Special symbol (!@#$ etc.)
                    </span>
                  </div>

                  <div className="flex items-center gap-2 bg-cyber-dark/50 border border-cyber-border/40 p-2.5 rounded-lg col-span-1 md:col-span-2">
                    {analysis.checks.noRepeat ? (
                      <Check className="w-4 h-4 text-green-400 shrink-0" />
                    ) : (
                      <X className="w-4 h-4 text-red-400 shrink-0" />
                    )}
                    <span className={analysis.checks.noRepeat ? "text-gray-300" : "text-red-400"}>
                      No repeating identical characters (e.g. "aaa")
                    </span>
                  </div>

                  <div className="flex items-center gap-2 bg-cyber-dark/50 border border-cyber-border/40 p-2.5 rounded-lg col-span-1 md:col-span-2">
                    {analysis.checks.noKeyboardWalk ? (
                      <Check className="w-4 h-4 text-green-400 shrink-0" />
                    ) : (
                      <X className="w-4 h-4 text-red-400 shrink-0" />
                    )}
                    <span className={analysis.checks.noKeyboardWalk ? "text-gray-300" : "text-red-400"}>
                      No obvious keyboard walks/patterns (e.g. "qwer", "1234")
                    </span>
                  </div>

                </div>
              </div>

            </div>
          ) : (
            <div className="bg-cyber-dark/30 border border-dashed border-cyber-border rounded-xl p-10 text-center text-gray-500 space-y-2 py-16">
              <Lock className="w-8 h-8 text-gray-600 mx-auto" />
              <h4 className="text-xs font-semibold text-gray-400 font-mono">No Credentials Inputted</h4>
              <p className="text-[10px] text-gray-500 max-w-xs mx-auto">
                Begin typing a password in the input field above to analyze its cryptographic vulnerability parameters in real-time.
              </p>
            </div>
          )}
        </div>

        {/* High-Entropy Password Generator Panel */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-cyber-card border border-cyber-border rounded-xl p-6 shadow-lg space-y-5 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-brand-blue/5 rounded-full blur-2xl pointer-events-none"></div>
            
            <div className="space-y-1 relative z-10">
              <h3 className="text-xs font-mono font-bold uppercase text-brand-blue tracking-wider">
                Generator Console
              </h3>
              <p className="text-[11px] text-gray-500">
                Instantly compile high-entropy, mathematically secure passwords.
              </p>
            </div>

            {/* Generated Output */}
            <div className="bg-cyber-dark border border-cyber-border rounded-lg p-3.5 flex justify-between items-center font-mono text-xs select-all break-all text-gray-200">
              <span className="tracking-wide text-brand-blue font-bold">{generatedPassword || "Select filters..."}</span>
              <div className="flex gap-1.5 ml-2">
                <button
                  type="button"
                  onClick={generatePassword}
                  className="p-1.5 text-gray-400 hover:text-white rounded hover:bg-cyber-border transition shrink-0"
                  title="Regenerate Password"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => copyToClipboard(generatedPassword, true)}
                  disabled={!generatedPassword}
                  className="p-1.5 text-gray-400 hover:text-white rounded hover:bg-cyber-border transition disabled:opacity-40 shrink-0"
                  title="Copy generated password"
                >
                  {copiedGen ? (
                    <CheckCircle className="w-3.5 h-3.5 text-green-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            {/* Generator Settings */}
            <div className="space-y-4 pt-1">
              
              {/* Length Selector */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-mono text-gray-400">
                  <span>Password Length:</span>
                  <span className="text-brand-blue font-bold">{genLength} chars</span>
                </div>
                <input
                  type="range"
                  min="8"
                  max="64"
                  value={genLength}
                  onChange={(e) => setGenLength(parseInt(e.target.value))}
                  className="w-full accent-brand-blue cursor-pointer h-1 bg-cyber-dark rounded-lg border-none"
                  id="pwd-length-slider"
                />
              </div>

              {/* Character Filters */}
              <div className="space-y-2">
                <div className="text-[10px] font-mono uppercase text-gray-500 tracking-wider">
                  Character Selection Filters
                </div>
                
                <div className="space-y-2 text-xs font-mono">
                  
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={genUpper}
                      onChange={(e) => setGenUpper(e.target.checked)}
                      className="rounded border-cyber-border text-brand-blue focus:ring-brand-blue bg-cyber-dark w-4 h-4"
                    />
                    <span className="text-gray-300 group-hover:text-white transition">Uppercase Characters (A-Z)</span>
                  </label>

                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={genLower}
                      onChange={(e) => setGenLower(e.target.checked)}
                      className="rounded border-cyber-border text-brand-blue focus:ring-brand-blue bg-cyber-dark w-4 h-4"
                    />
                    <span className="text-gray-300 group-hover:text-white transition">Lowercase Characters (a-z)</span>
                  </label>

                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={genNumbers}
                      onChange={(e) => setGenNumbers(e.target.checked)}
                      className="rounded border-cyber-border text-brand-blue focus:ring-brand-blue bg-cyber-dark w-4 h-4"
                    />
                    <span className="text-gray-300 group-hover:text-white transition">Numeric Digits (0-9)</span>
                  </label>

                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={genSymbols}
                      onChange={(e) => setGenSymbols(e.target.checked)}
                      className="rounded border-cyber-border text-brand-blue focus:ring-brand-blue bg-cyber-dark w-4 h-4"
                    />
                    <span className="text-gray-300 group-hover:text-white transition">Special Symbols (!@#$ etc.)</span>
                  </label>

                </div>
              </div>

            </div>
          </div>

          {/* Secure Tips Card */}
          <div className="bg-brand-blue/5 border border-brand-blue/15 rounded-xl p-4 space-y-2 text-[11px] text-gray-400 leading-relaxed">
            <div className="flex items-center gap-1.5 text-brand-blue font-bold font-mono">
              <Info className="w-3.5 h-3.5" />
              <span>PASSWORDS vs PASSPHRASES</span>
            </div>
            <p>
              While short passwords with high-complexity character mixes are secure, long <strong>Passphrases</strong> (4-5 random words coupled together, e.g. <code className="bg-cyber-dark text-cyan-300 px-1 py-0.5 rounded">correct-horse-battery-staple</code>) have significantly larger entropy and are exponentially harder to crack.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}
