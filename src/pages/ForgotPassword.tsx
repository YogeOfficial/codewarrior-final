import { motion } from "framer-motion";
import { useState } from "react";
import { Mail, ArrowLeft, Loader2, CheckCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      setSent(true);
      toast.success("Password reset link sent!");
    }
  };

  if (sent) {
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
            <CheckCircle className="w-10 h-10 text-primary" />
          </motion.div>
          <h1 className="text-2xl font-display font-bold text-foreground mb-2">Check Your Email</h1>
          <p className="text-muted-foreground text-sm mb-2">We sent a password reset link to</p>
          <p className="text-primary font-mono text-sm font-semibold mb-6 break-all">{email}</p>
          <div className="bg-secondary/50 rounded-lg p-4 mb-6 text-left">
            <p className="text-foreground text-sm font-semibold mb-2">📧 Next steps:</p>
            <ol className="text-muted-foreground text-xs space-y-1 list-decimal list-inside">
              <li>Open the email we just sent</li>
              <li>Click the <span className="text-primary font-semibold">reset password link</span></li>
              <li>You'll be redirected to set a new password</li>
            </ol>
          </div>
          <Link
            to="/login"
            className="text-muted-foreground text-sm hover:text-foreground transition-colors flex items-center justify-center gap-1"
          >
            <ArrowLeft className="h-3 w-3" /> Back to login
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background grid-bg p-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="gradient-card rounded-2xl p-8 w-full max-w-md glow-green"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-display font-bold text-primary text-glow-green">CodeWarrior</h1>
          <p className="text-sm text-muted-foreground mt-1">Reset your password</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs text-muted-foreground font-mono uppercase tracking-wider">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full mt-1 bg-secondary text-foreground px-4 py-3 rounded-lg border border-border focus:outline-none focus:ring-1 focus:ring-primary font-body placeholder:text-muted-foreground"
              placeholder="warrior@code.dev"
              required
            />
          </div>

          <motion.button
            type="submit"
            disabled={loading}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full bg-primary text-primary-foreground py-3 rounded-lg font-display font-bold glow-green flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <><Mail className="h-4 w-4" /> Send Reset Link</>
            )}
          </motion.button>
        </form>

        <p className="text-center text-sm text-muted-foreground mt-6">
          <Link to="/login" className="text-primary hover:underline font-semibold flex items-center justify-center gap-1">
            <ArrowLeft className="h-3 w-3" /> Back to login
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default ForgotPassword;
