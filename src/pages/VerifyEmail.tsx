import { motion } from "framer-motion";
import { useState, useRef, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { RefreshCw, CheckCircle, ArrowLeft, Loader2, ShieldCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const VerifyEmail = () => {
  const [searchParams] = useSearchParams();
  const email = searchParams.get("email") || "";
  const [resending, setResending] = useState(false);
  
  const [verifying, setVerifying] = useState(false);
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [cooldown, setCooldown] = useState(0);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleOtpChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-submit when all 6 digits are filled
    const code = newOtp.join("");
    if (code.length === 6) {
      setTimeout(() => autoVerify(code), 150);
    }
  };

  const autoVerify = async (code: string) => {
    setVerifying(true);
    const { error } = await supabase.auth.verifyOtp({
      email,
      token: code,
      type: "signup",
    });
    setVerifying(false);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Email verified! Redirecting to login...");
      await supabase.auth.signOut();
      navigate("/login");
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    const newOtp = [...otp];
    for (let i = 0; i < 6; i++) {
      newOtp[i] = pasted[i] || "";
    }
    setOtp(newOtp);
    const nextEmpty = newOtp.findIndex((v) => !v);
    inputRefs.current[nextEmpty === -1 ? 5 : nextEmpty]?.focus();
  };

  const handleVerify = async () => {
    const code = otp.join("");
    if (code.length !== 6) {
      toast.error("Please enter the 6-digit code");
      return;
    }
    await autoVerify(code);
  };

  const handleResend = async () => {
    if (!email) return;
    setResending(true);
    const { error } = await supabase.auth.resend({
      type: "signup",
      email,
    });
    setResending(false);
    if (error) {
      toast.error(error.message);
    } else {
      setCooldown(60);
      toast.success("Verification code resent!");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background grid-bg p-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="gradient-card rounded-2xl p-8 w-full max-w-md text-center"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          className="w-20 h-20 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center mx-auto mb-6"
        >
          <ShieldCheck className="w-10 h-10 text-primary" />
        </motion.div>

        <h1 className="text-2xl font-display font-bold text-foreground mb-2">
          Verify Your Email
        </h1>
        <p className="text-muted-foreground text-sm mb-1">
          We sent a 6-digit code to
        </p>
        <p className="text-primary font-mono text-sm font-semibold mb-6 break-all">
          {email}
        </p>

        {/* OTP Input */}
        <div className="flex justify-center gap-2 mb-6" onPaste={handlePaste}>
          {otp.map((digit, i) => (
            <input
              key={i}
              ref={(el) => { inputRefs.current[i] = el; }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleOtpChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              className="w-12 h-14 text-center text-xl font-mono font-bold bg-secondary text-foreground rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all"
            />
          ))}
        </div>

        <motion.button
          onClick={handleVerify}
          disabled={verifying || otp.join("").length !== 6}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="w-full bg-primary text-primary-foreground py-3 rounded-lg font-display font-bold glow-green flex items-center justify-center gap-2 disabled:opacity-50 mb-4"
        >
          {verifying ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <><ShieldCheck className="h-4 w-4" /> Verify & Enter Arena</>
          )}
        </motion.button>

        <p className="text-muted-foreground text-xs mb-4">
          Didn't receive the code? Check spam or resend below.
        </p>

        <motion.button
          onClick={handleResend}
          disabled={resending || cooldown > 0}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="w-full bg-secondary text-secondary-foreground py-3 rounded-lg font-display font-bold flex items-center justify-center gap-2 border border-border hover:border-primary/50 transition-colors disabled:opacity-50 mb-4"
        >
          {resending ? (
            <RefreshCw className="h-4 w-4 animate-spin" />
          ) : cooldown > 0 ? (
            <><CheckCircle className="h-4 w-4 text-primary" /> Resend in {cooldown}s</>
          ) : (
            <><RefreshCw className="h-4 w-4" /> Resend Code</>
          )}
        </motion.button>

        <button
          onClick={() => navigate("/login")}
          className="text-muted-foreground text-sm hover:text-foreground transition-colors flex items-center justify-center gap-1 mx-auto"
        >
          <ArrowLeft className="h-3 w-3" /> Back to login
        </button>
      </motion.div>
    </div>
  );
};

export default VerifyEmail;
