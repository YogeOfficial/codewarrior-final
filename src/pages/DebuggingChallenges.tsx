import { motion } from "framer-motion";
import { Target, ChevronRight, Loader2 } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";

// Static challenges + track which user has revealed
const defaultBugs = [
  {
    id: "debug-1", title: "Fix the Array Sum", difficulty: "Beginner",
    code: `function sumArray(arr) {\n  let total = 0;\n  for (let i = 0; i <= arr.length; i++) {\n    total += arr[i];\n  }\n  return total;\n}`,
    hint: "Check the loop boundary condition",
    solution: "Change `i <= arr.length` to `i < arr.length` — arrays are 0-indexed, so `arr[arr.length]` is undefined.",
    xp: 20
  },
  {
    id: "debug-2", title: "Fix the String Reversal", difficulty: "Beginner",
    code: `function reverse(str) {\n  return str.split("").reversed().join("");\n}`,
    hint: "Check the method name for reversing an array",
    solution: "Change `.reversed()` to `.reverse()` — JavaScript uses `.reverse()` not `.reversed()`.",
    xp: 15
  },
  {
    id: "debug-3", title: "Fix the Async Fetch", difficulty: "Intermediate",
    code: `async function getData() {\n  const response = fetch("/api/data");\n  const data = response.json();\n  return data;\n}`,
    hint: "Something is missing before the fetch calls",
    solution: "Add `await` before both `fetch()` and `.json()` — async functions need await for Promises.",
    xp: 30
  },
  {
    id: "debug-4", title: "Fix the Object Comparison", difficulty: "Intermediate",
    code: `function isEqual(a, b) {\n  return a === b;\n}\nconsole.log(isEqual({x: 1}, {x: 1})); // false?`,
    hint: "Objects are compared by reference, not value",
    solution: "Use `JSON.stringify(a) === JSON.stringify(b)` or a deep comparison function — `===` compares object references.",
    xp: 25
  },
  {
    id: "debug-5", title: "Fix the Closure Bug", difficulty: "Advanced",
    code: `for (var i = 0; i < 5; i++) {\n  setTimeout(() => console.log(i), 100);\n}\n// Prints 5, 5, 5, 5, 5`,
    hint: "Think about var scoping vs let",
    solution: "Change `var` to `let` — `var` is function-scoped so all closures share the same `i`, while `let` is block-scoped.",
    xp: 40
  },
];

const DebuggingChallenges = () => {
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const { user } = useAuth();

  // Track completed debugging challenges via quiz_progress
  const { data: completedIds = [] } = useQuery({
    queryKey: ["debug-progress", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data } = await supabase
        .from("quiz_progress")
        .select("question_id")
        .eq("user_id", user.id)
        .like("question_id", "debug-%");
      return (data || []).map((d: any) => d.question_id);
    },
    enabled: !!user,
  });

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <h1 className="text-3xl font-display font-bold text-foreground flex items-center gap-3">
        <Target className="h-8 w-8 text-neon-orange" /> Debugging Challenges
      </h1>
      <p className="text-muted-foreground">Find and fix the bug! 🐛</p>

      <div className="space-y-4">
        {defaultBugs.map((bug, i) => {
          const completed = completedIds.includes(bug.id);
          return (
            <motion.div
              key={bug.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className={`gradient-card rounded-xl p-6 ${completed ? "ring-1 ring-primary/30" : ""}`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  {completed && <span className="text-xs bg-primary/20 text-primary px-2 py-0.5 rounded font-mono">✓ Solved</span>}
                  <h3 className="font-display font-bold text-foreground">{bug.title}</h3>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-mono px-2 py-0.5 rounded ${
                    bug.difficulty === "Beginner" ? "bg-neon-green/20 text-neon-green"
                    : bug.difficulty === "Intermediate" ? "bg-neon-orange/20 text-neon-orange"
                    : "bg-neon-pink/20 text-neon-pink"
                  }`}>{bug.difficulty}</span>
                  <span className="text-xs font-mono text-primary">+{bug.xp} XP</span>
                </div>
              </div>
              <pre className="bg-background p-4 rounded-lg text-sm font-mono text-foreground overflow-x-auto border border-border mb-3 whitespace-pre-wrap">
                {bug.code}
              </pre>
              <p className="text-xs text-muted-foreground mb-3">💡 Hint: {bug.hint}</p>
              {revealed[bug.id] ? (
                <div className="bg-primary/10 border border-primary/30 rounded-lg p-3">
                  <p className="text-sm text-foreground">{bug.solution}</p>
                </div>
              ) : (
                <button onClick={() => setRevealed((r) => ({ ...r, [bug.id]: true }))} className="text-sm font-display text-primary flex items-center gap-1">
                  Reveal Solution <ChevronRight className="h-3 w-3" />
                </button>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default DebuggingChallenges;
