import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, CheckCircle, XCircle } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

const AuthCallback = () => {
  const navigate = useNavigate();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");

  useEffect(() => {
    const handleCallback = async () => {
      try {
        // Supabase automatically handles the token exchange from the URL hash
        const { data, error } = await supabase.auth.getSession();
        
        if (error) {
          console.error("Auth callback error:", error);
          setStatus("error");
          toast.error("Verification failed. Please try again.");
          setTimeout(() => navigate("/login"), 3000);
          return;
        }

        // Email verified successfully — sign out and redirect to login
        if (data.session) {
          await supabase.auth.signOut();
        }
        setStatus("success");
        toast.success("Email verified! Please log in to continue.");
        setTimeout(() => navigate("/login"), 2000);
      } catch (err) {
        console.error("Callback error:", err);
        setStatus("error");
        setTimeout(() => navigate("/login"), 3000);
      }
    };

    handleCallback();
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background grid-bg p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="gradient-card rounded-2xl p-8 w-full max-w-sm text-center"
      >
        {status === "loading" && (
          <>
            <Loader2 className="h-12 w-12 text-primary animate-spin mx-auto mb-4" />
            <p className="text-foreground font-display font-bold">Verifying your email...</p>
          </>
        )}
        {status === "success" && (
          <>
            <CheckCircle className="h-12 w-12 text-primary mx-auto mb-4" />
            <p className="text-foreground font-display font-bold">You're in! 🎉</p>
            <p className="text-muted-foreground text-sm mt-2">Redirecting to the arena...</p>
          </>
        )}
        {status === "error" && (
          <>
            <XCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
            <p className="text-foreground font-display font-bold">Verification failed</p>
            <p className="text-muted-foreground text-sm mt-2">Redirecting to login...</p>
          </>
        )}
      </motion.div>
    </div>
  );
};

export default AuthCallback;
