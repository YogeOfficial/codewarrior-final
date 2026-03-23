import { motion } from "framer-motion";
import { Code2 } from "lucide-react";
import { useState } from "react";

const defaultCode = `// Welcome to CodeWarrior Playground! 🎮
// Write your code here and experiment freely.

function greet(name) {
  return \`Hello, \${name}! Welcome to CodeWarrior.\`;
}

console.log(greet("Warrior"));

// Try writing your own functions!
`;

const languages = ["JavaScript", "Python", "Java", "C#", "PHP"];

const Playground = () => {
  const [code, setCode] = useState(defaultCode);
  const [output, setOutput] = useState("// Output will appear here...");
  const [lang, setLang] = useState("JavaScript");

  const runCode = () => {
    try {
      const logs: string[] = [];
      const mockConsole = { log: (...args: any[]) => logs.push(args.map(String).join(" ")) };
      const fn = new Function("console", code);
      fn(mockConsole);
      setOutput(logs.join("\n") || "// No output");
    } catch (e: any) {
      setOutput(`Error: ${e.message}`);
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-display font-bold text-foreground flex items-center gap-3">
          <Code2 className="h-8 w-8 text-neon-green" /> Code Playground
        </h1>
        <div className="flex gap-2">
          {languages.map((l) => (
            <button
              key={l}
              onClick={() => setLang(l)}
              className={`text-xs font-mono px-3 py-1.5 rounded-full border transition-colors ${
                lang === l ? "bg-primary text-primary-foreground border-primary" : "bg-secondary text-secondary-foreground border-border"
              }`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="gradient-card rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2 border-b border-border">
            <span className="text-xs font-mono text-muted-foreground">{lang}</span>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={runCode}
              className="bg-primary text-primary-foreground px-4 py-1.5 rounded font-display text-xs font-bold glow-green"
            >
              ▶ Run
            </motion.button>
          </div>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="w-full h-80 bg-transparent p-4 font-mono text-sm text-foreground focus:outline-none resize-none"
            spellCheck={false}
          />
        </div>

        <div className="gradient-card rounded-xl overflow-hidden">
          <div className="px-4 py-2 border-b border-border">
            <span className="text-xs font-mono text-muted-foreground">Output</span>
          </div>
          <pre className="p-4 h-80 overflow-auto font-mono text-sm text-primary">{output}</pre>
        </div>
      </div>
    </div>
  );
};

export default Playground;
