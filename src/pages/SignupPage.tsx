import { motion } from "framer-motion";
import { useState } from "react";
import { UserPlus, Eye, EyeOff, Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";

const SignupPage = () => {
  const [showPass, setShowPass] = useState(false);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { signUp } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim().length < 3) {
      toast.error("Username must be at least 3 characters");
      return;
    }
    setLoading(true);
    const { error } = await signUp(email, password, username.trim());
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Account created! Check your email for the verification link.");
      navigate(`/verify-email?email=${encodeURIComponent(email)}`);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background grid-bg p-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="gradient-card rounded-2xl p-8 w-full max-w-md glow-green"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-display font-bold text-primary text-glow-green">CodeWarrior</h1>
          <p className="text-sm text-muted-foreground mt-1">Join the arena</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs text-muted-foreground font-mono uppercase tracking-wider">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full mt-1 bg-secondary text-foreground px-4 py-3 rounded-lg border border-border focus:outline-none focus:ring-1 focus:ring-primary font-body placeholder:text-muted-foreground"
              placeholder="code_warrior_42"
              required
              minLength={3}
              maxLength={30}
            />
          </div>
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
          <div>
            <label className="text-xs text-muted-foreground font-mono uppercase tracking-wider">Password</label>
            <div className="relative">
              <input
                type={showPass ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full mt-1 bg-secondary text-foreground px-4 py-3 rounded-lg border border-border focus:outline-none focus:ring-1 focus:ring-primary font-body placeholder:text-muted-foreground"
                placeholder="••••••••"
                required
                minLength={6}
              />
              <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground mt-0.5">
                {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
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
              <><UserPlus className="h-4 w-4" /> Create Account</>
            )}
          </motion.button>
        </form>

        <p className="text-center text-sm text-muted-foreground mt-6">
          Already have an account?{" "}
          <Link to="/login" className="text-primary hover:underline font-semibold">
            Sign in
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default SignupPage;
