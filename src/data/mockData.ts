export interface UserProfile {
  id: string;
  username: string;
  email: string;
  avatar: string;
  level: number;
  xp: number;
  xpToNext: number;
  rank: string;
  streak: number;
  badges: Badge[];
  completedQuests: number;
  totalQuests: number;
  joinDate: string;
}

export interface Badge {
  id: string;
  name: string;
  icon: string;
  description: string;
  earned: boolean;
  earnedDate?: string;
  rarity: "common" | "rare" | "epic" | "legendary";
}

export interface LeaderboardEntry {
  rank: number;
  username: string;
  level: number;
  xp: number;
  avatar: string;
  streak: number;
}

export interface QuizQuestion {
  id: string;
  language: string;
  topic: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  question: string;
  code?: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  xpReward: number;
}

export interface Course {
  id: string;
  title: string;
  language: string;
  icon: string;
  progress: number;
  totalLessons: number;
  completedLessons: number;
  difficulty: string;
  color: string;
}

export const currentUser: UserProfile = {
  id: "1",
  username: "CyberNinja",
  email: "ninja@codewarrior.dev",
  avatar: "🥷",
  level: 24,
  xp: 7850,
  xpToNext: 10000,
  rank: "Elite Coder",
  streak: 14,
  badges: [
    { id: "1", name: "First Blood", icon: "⚔️", description: "Complete your first challenge", earned: true, earnedDate: "2024-01-15", rarity: "common" },
    { id: "2", name: "Bug Slayer", icon: "🐛", description: "Fix 50 bugs", earned: true, earnedDate: "2024-02-20", rarity: "rare" },
    { id: "3", name: "Speed Demon", icon: "⚡", description: "Solve 10 challenges under 2 min", earned: true, earnedDate: "2024-03-10", rarity: "epic" },
    { id: "4", name: "Code Legend", icon: "👑", description: "Reach level 50", earned: false, rarity: "legendary" },
    { id: "5", name: "Streak Master", icon: "🔥", description: "30-day streak", earned: false, rarity: "epic" },
    { id: "6", name: "Polyglot", icon: "🌍", description: "Learn 5 languages", earned: true, earnedDate: "2024-04-01", rarity: "rare" },
    { id: "7", name: "Night Owl", icon: "🦉", description: "Code after midnight 20 times", earned: true, earnedDate: "2024-03-25", rarity: "common" },
    { id: "8", name: "Tournament Victor", icon: "🏆", description: "Win a coding tournament", earned: false, rarity: "legendary" },
  ],
  completedQuests: 156,
  totalQuests: 500,
  joinDate: "2024-01-01",
};

export const leaderboard: LeaderboardEntry[] = [
  { rank: 1, username: "AlgoMaster", level: 47, xp: 45200, avatar: "🧙", streak: 45 },
  { rank: 2, username: "ByteQueen", level: 44, xp: 42100, avatar: "👸", streak: 38 },
  { rank: 3, username: "CodePhoenix", level: 41, xp: 39800, avatar: "🦅", streak: 52 },
  { rank: 4, username: "DevSamurai", level: 38, xp: 36500, avatar: "⚔️", streak: 29 },
  { rank: 5, username: "PixelNinja", level: 35, xp: 33200, avatar: "🥷", streak: 22 },
  { rank: 6, username: "SyntaxSage", level: 32, xp: 30100, avatar: "📖", streak: 18 },
  { rank: 7, username: "BugHunter", level: 30, xp: 28400, avatar: "🔍", streak: 15 },
  { rank: 8, username: "CyberNinja", level: 24, xp: 7850, avatar: "🥷", streak: 14 },
  { rank: 9, username: "DataDragon", level: 22, xp: 6200, avatar: "🐉", streak: 10 },
  { rank: 10, username: "WebWizard", level: 20, xp: 5100, avatar: "🧙‍♂️", streak: 8 },
];

export const courses: Course[] = [
  { id: "js", title: "JavaScript", language: "javascript", icon: "🟨", progress: 68, totalLessons: 50, completedLessons: 34, difficulty: "All Levels", color: "neon-yellow" },
  { id: "py", title: "Python", language: "python", icon: "🐍", progress: 45, totalLessons: 50, completedLessons: 22, difficulty: "All Levels", color: "neon-green" },
  { id: "java", title: "Java", language: "java", icon: "☕", progress: 30, totalLessons: 50, completedLessons: 15, difficulty: "All Levels", color: "neon-orange" },
  { id: "csharp", title: "C# (.NET)", language: "csharp", icon: "💜", progress: 15, totalLessons: 50, completedLessons: 7, difficulty: "All Levels", color: "neon-purple" },
  { id: "php", title: "PHP", language: "php", icon: "🐘", progress: 10, totalLessons: 50, completedLessons: 5, difficulty: "All Levels", color: "neon-cyan" },
  { id: "mongo", title: "MongoDB", language: "mongodb", icon: "🍃", progress: 55, totalLessons: 40, completedLessons: 22, difficulty: "All Levels", color: "neon-green" },
  { id: "mysql", title: "MySQL", language: "mysql", icon: "🐬", progress: 25, totalLessons: 40, completedLessons: 10, difficulty: "All Levels", color: "neon-cyan" },
  { id: "pg", title: "PostgreSQL", language: "postgresql", icon: "🐘", progress: 20, totalLessons: 40, completedLessons: 8, difficulty: "All Levels", color: "neon-purple" },
];

export const quizQuestions: QuizQuestion[] = [
  // JavaScript
  { id: "js1", language: "JavaScript", topic: "Variables", difficulty: "beginner", question: "Which keyword declares a block-scoped variable in JavaScript?", code: "_____ x = 10;", options: ["var", "let", "const", "Both let and const"], correctAnswer: 3, explanation: "Both 'let' and 'const' declare block-scoped variables. 'let' allows reassignment while 'const' does not.", xpReward: 10 },
  { id: "js2", language: "JavaScript", topic: "Types", difficulty: "beginner", question: "What is the output of this code?", code: "console.log(typeof null);", options: ["'null'", "'undefined'", "'object'", "'boolean'"], correctAnswer: 2, explanation: "typeof null returns 'object' — this is a well-known JavaScript bug that has persisted for backward compatibility.", xpReward: 15 },
  { id: "js3", language: "JavaScript", topic: "Arrays", difficulty: "intermediate", question: "What does Array.prototype.reduce() do?", options: ["Removes elements from array", "Reduces array to a single value", "Creates a new smaller array", "Sorts the array"], correctAnswer: 1, explanation: "reduce() executes a reducer function on each element, resulting in a single output value.", xpReward: 20 },
  { id: "js4", language: "JavaScript", topic: "Closures", difficulty: "intermediate", question: "What will this log?", code: "for (var i = 0; i < 3; i++) {\n  setTimeout(() => console.log(i), 0);\n}", options: ["0, 1, 2", "3, 3, 3", "undefined x3", "0, 0, 0"], correctAnswer: 1, explanation: "'var' is function-scoped, so by the time the callbacks run, the loop has finished and i is 3.", xpReward: 25 },
  { id: "js5", language: "JavaScript", topic: "Promises", difficulty: "intermediate", question: "What does Promise.all() return if one promise rejects?", options: ["Resolves with partial results", "Rejects with the first rejection", "Returns null", "Waits for all to settle"], correctAnswer: 1, explanation: "Promise.all() short-circuits: if any promise rejects, the entire result rejects with that reason.", xpReward: 20 },
  { id: "js6", language: "JavaScript", topic: "ES6", difficulty: "beginner", question: "What is the spread operator?", code: "const arr2 = [...arr1, 4];", options: ["Copies and expands iterables", "Deletes elements", "Sorts an array", "Creates a generator"], correctAnswer: 0, explanation: "The spread operator (...) expands iterable elements in places where multiple arguments or elements are expected.", xpReward: 10 },
  { id: "js7", language: "JavaScript", topic: "Async/Await", difficulty: "advanced", question: "What happens if you don't await an async function?", options: ["It throws an error", "Returns a Promise", "Runs synchronously", "Returns undefined"], correctAnswer: 1, explanation: "An async function always returns a Promise. Without await, you get the Promise object, not the resolved value.", xpReward: 30 },
  { id: "js8", language: "JavaScript", topic: "Prototypes", difficulty: "advanced", question: "How does prototypal inheritance work?", options: ["Objects inherit from classes", "Objects delegate to other objects", "Functions copy parent methods", "Variables are shared globally"], correctAnswer: 1, explanation: "In JS, objects have a prototype chain. When a property isn't found on an object, the engine looks up the chain.", xpReward: 30 },

  // Python
  { id: "py1", language: "Python", topic: "Data Types", difficulty: "beginner", question: "Which of these is an immutable data type in Python?", options: ["list", "dict", "set", "tuple"], correctAnswer: 3, explanation: "Tuples are immutable — once created, their elements cannot be changed.", xpReward: 10 },
  { id: "py2", language: "Python", topic: "List Comprehension", difficulty: "intermediate", question: "What does this produce?", code: "[x**2 for x in range(5)]", options: ["[0, 1, 4, 9, 16]", "[1, 4, 9, 16, 25]", "[0, 2, 4, 6, 8]", "[1, 2, 3, 4, 5]"], correctAnswer: 0, explanation: "range(5) gives 0-4, each squared: 0, 1, 4, 9, 16.", xpReward: 20 },
  { id: "py3", language: "Python", topic: "Decorators", difficulty: "advanced", question: "What is a decorator in Python?", options: ["A comment syntax", "A function that modifies another function", "A class constructor", "A loop statement"], correctAnswer: 1, explanation: "Decorators wrap a function, modifying its behavior without changing its source code. They use @decorator syntax.", xpReward: 30 },
  { id: "py4", language: "Python", topic: "Error Handling", difficulty: "beginner", question: "Which keyword catches exceptions in Python?", options: ["catch", "except", "handle", "rescue"], correctAnswer: 1, explanation: "Python uses try/except blocks. 'except' catches specific or general exceptions.", xpReward: 10 },
  { id: "py5", language: "Python", topic: "Generators", difficulty: "intermediate", question: "What does the 'yield' keyword do?", options: ["Stops the program", "Returns a value and pauses the function", "Defines a class", "Imports a module"], correctAnswer: 1, explanation: "yield produces a value and suspends the generator's execution, resuming where it left off on next().", xpReward: 25 },
  { id: "py6", language: "Python", topic: "Strings", difficulty: "beginner", question: "What does 'hello'.upper() return?", options: ["'Hello'", "'HELLO'", "'hello'", "Error"], correctAnswer: 1, explanation: "The upper() method returns a new string with all characters converted to uppercase.", xpReward: 10 },
  { id: "py7", language: "Python", topic: "OOP", difficulty: "intermediate", question: "What is __init__ in Python?", options: ["A destructor", "A constructor method", "A private variable", "A module import"], correctAnswer: 1, explanation: "__init__ is called when a new instance is created. It initializes the object's attributes.", xpReward: 20 },

  // Java
  { id: "java1", language: "Java", topic: "OOP", difficulty: "beginner", question: "What is encapsulation in Java?", options: ["Inheriting from parent class", "Wrapping data and methods together", "Method overloading", "Interface implementation"], correctAnswer: 1, explanation: "Encapsulation bundles data (fields) and methods that operate on them into a single unit (class), restricting direct access.", xpReward: 10 },
  { id: "java2", language: "Java", topic: "Collections", difficulty: "intermediate", question: "What is the difference between ArrayList and LinkedList?", options: ["No difference", "ArrayList uses array, LinkedList uses nodes", "LinkedList is faster for all ops", "ArrayList doesn't allow duplicates"], correctAnswer: 1, explanation: "ArrayList uses a dynamic array (fast random access), LinkedList uses doubly-linked nodes (fast insertions/deletions).", xpReward: 20 },
  { id: "java3", language: "Java", topic: "Exceptions", difficulty: "beginner", question: "Which is a checked exception in Java?", options: ["NullPointerException", "ArrayIndexOutOfBoundsException", "IOException", "ArithmeticException"], correctAnswer: 2, explanation: "IOException is checked — the compiler forces you to handle it with try-catch or declare it in the method signature.", xpReward: 15 },
  { id: "java4", language: "Java", topic: "Interfaces", difficulty: "intermediate", question: "Can Java interfaces have method implementations?", options: ["No, never", "Yes, with default methods since Java 8", "Only static methods", "Only in abstract classes"], correctAnswer: 1, explanation: "Since Java 8, interfaces can have default methods with implementations, allowing backward-compatible API evolution.", xpReward: 20 },
  { id: "java5", language: "Java", topic: "Memory", difficulty: "advanced", question: "What is the difference between stack and heap memory in Java?", options: ["Stack stores objects, heap stores primitives", "Stack stores method calls and locals, heap stores objects", "They are the same", "Heap is faster than stack"], correctAnswer: 1, explanation: "Stack memory stores method frames and local variables. Heap stores object instances and is managed by the garbage collector.", xpReward: 30 },

  // MongoDB
  { id: "mongo1", language: "MongoDB", topic: "CRUD", difficulty: "beginner", question: "Which method inserts a document in MongoDB?", code: "db.users.___({name: 'John'})", options: ["add()", "insert()", "insertOne()", "create()"], correctAnswer: 2, explanation: "insertOne() inserts a single document into a collection.", xpReward: 10 },
  { id: "mongo2", language: "MongoDB", topic: "Queries", difficulty: "intermediate", question: "How do you query documents where age is greater than 25?", options: ["db.users.find({age: >25})", "db.users.find({age: {$gt: 25}})", "db.users.query({age > 25})", "db.users.select(age > 25)"], correctAnswer: 1, explanation: "$gt is the 'greater than' comparison operator in MongoDB query language.", xpReward: 20 },
  { id: "mongo3", language: "MongoDB", topic: "Aggregation", difficulty: "advanced", question: "What does the $lookup stage do in MongoDB aggregation?", options: ["Filters documents", "Performs a left outer join", "Groups documents", "Sorts results"], correctAnswer: 1, explanation: "$lookup performs a left outer join with another collection, similar to SQL JOINs.", xpReward: 30 },
  { id: "mongo4", language: "MongoDB", topic: "Indexes", difficulty: "intermediate", question: "Why are indexes important in MongoDB?", options: ["They encrypt data", "They speed up query performance", "They compress documents", "They enable sharding"], correctAnswer: 1, explanation: "Indexes allow MongoDB to efficiently locate documents without scanning every document in a collection.", xpReward: 20 },

  // MySQL
  { id: "sql1", language: "MySQL", topic: "Queries", difficulty: "beginner", question: "Which SQL clause filters rows?", options: ["SELECT", "WHERE", "ORDER BY", "GROUP BY"], correctAnswer: 1, explanation: "WHERE filters rows based on specified conditions before grouping or ordering.", xpReward: 10 },
  { id: "sql2", language: "MySQL", topic: "Joins", difficulty: "intermediate", question: "What does a LEFT JOIN return?", options: ["Only matching rows", "All rows from left table + matches from right", "All rows from both tables", "Only non-matching rows"], correctAnswer: 1, explanation: "LEFT JOIN returns all rows from the left table, plus matched rows from the right table (NULL if no match).", xpReward: 20 },
  { id: "sql3", language: "MySQL", topic: "Aggregation", difficulty: "beginner", question: "Which function counts the number of rows?", code: "SELECT ___(*) FROM users;", options: ["SUM", "COUNT", "TOTAL", "NUM"], correctAnswer: 1, explanation: "COUNT(*) returns the number of rows that match the query criteria.", xpReward: 10 },
  { id: "sql4", language: "MySQL", topic: "Normalization", difficulty: "advanced", question: "What is the purpose of database normalization?", options: ["Speed up all queries", "Reduce data redundancy and improve integrity", "Encrypt sensitive data", "Create backup copies"], correctAnswer: 1, explanation: "Normalization organizes data to minimize redundancy and dependency, improving data integrity.", xpReward: 30 },
  { id: "sql5", language: "MySQL", topic: "Indexes", difficulty: "intermediate", question: "When should you NOT add an index?", options: ["On primary keys", "On frequently queried columns", "On columns with very few unique values", "On foreign keys"], correctAnswer: 2, explanation: "Indexes on low-cardinality columns (few unique values) provide little benefit and waste storage.", xpReward: 25 },
];

export const skillTree = [
  { id: "fundamentals", name: "Fundamentals", level: 5, maxLevel: 5, unlocked: true, children: ["oop", "functions"] },
  { id: "functions", name: "Functions", level: 4, maxLevel: 5, unlocked: true, children: ["async"] },
  { id: "oop", name: "OOP", level: 3, maxLevel: 5, unlocked: true, children: ["patterns"] },
  { id: "async", name: "Async Programming", level: 2, maxLevel: 5, unlocked: true, children: ["api"] },
  { id: "patterns", name: "Design Patterns", level: 1, maxLevel: 5, unlocked: true, children: ["architecture"] },
  { id: "api", name: "API Development", level: 1, maxLevel: 5, unlocked: true, children: ["fullstack"] },
  { id: "architecture", name: "Architecture", level: 0, maxLevel: 5, unlocked: false, children: ["fullstack"] },
  { id: "fullstack", name: "Full Stack", level: 0, maxLevel: 5, unlocked: false, children: [] },
];

