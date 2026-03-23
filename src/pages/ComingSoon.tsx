import { motion } from "framer-motion";
import { useLocation } from "react-router-dom";

export default function ComingSoon() {
  const location = useLocation();
  const title = location.state?.title || "Feature";

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#0a0f1c] text-white">
      <motion.div
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center"
      >
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 5 }}
          className="text-6xl mb-6"
        >
          🔒
        </motion.div>

        <h1 className="text-4xl text-[#00ff99] font-bold mb-3">
          {title}
        </h1>

        <p className="text-gray-400">
          This feature is coming soon 🚀
        </p>
      </motion.div>
    </div>
  );
}