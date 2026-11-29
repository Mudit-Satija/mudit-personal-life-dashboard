export const PRODUCT_NAME = "AXIOM";
export const PRODUCT_TAGLINE = "Your life. One interface.";

export const localDay = (offset = 0) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};
export const scheduledDate = (day: string) =>
  day === "Today"
    ? localDay()
    : day === "Tomorrow"
      ? localDay(1)
      : day === "Upcoming"
        ? localDay(3)
        : day;

// A current streak includes today if completed, otherwise it may end yesterday.
// Date-only keys are interpreted in the user's local calendar, not UTC.
export function habitStreak(logs: Record<string, string[]>, habitId: string, now = new Date()): number {
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const key = () => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  if (!logs[key()]?.includes(habitId)) date.setDate(date.getDate() - 1);
  let streak = 0;
  while (logs[key()]?.includes(habitId)) {
    streak++;
    date.setDate(date.getDate() - 1);
  }
  return streak;
}

export type Page =
  | "My Universe"
  | "Code Arena"
  | "Second Brain"
  | "Project Lab"
  | "Daily Planner"
  | "Life Hub"
  | "Settings";
export type Task = {
  id: string;
  title: string;
  category: string;
  priority: "High" | "Medium" | "Low";
  done: boolean;
  day: string;
  project?: string;
  notes?: string;
  recurring?: boolean;
  completedAt?: string;
};
export type Note = {
  id: string;
  title: string;
  content: string;
  tag: string;
  pinned: boolean;
  archived?: boolean;
  updated: string;
  project?: string;
};
export function projectProgress(tasks: Task[], projectId: string): number | null {
  const linked = tasks.filter((task) => task.project === projectId);
  return linked.length ? Math.round(linked.filter((task) => task.done).length * 100 / linked.length) : null;
}
export type Project = {
  id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  progress: number;
  stack: string[];
  color: string;
  icon: string;
  next: string;
  repo: string;
  url: string;
  started: string;
  notes: string;
};
export type Journal = {
  id: string;
  title: string;
  link: string;
  topic: string;
  difficulty: string;
  learned: string;
  mistakes: string;
  revise: boolean;
  date: string;
};
export type LifeItem = {
  id: string;
  title: string;
  subtitle: string;
  type: "Watching" | "Reading" | "Goal" | "Collection";
  progress: number;
  target: number;
  unit: string;
  status: string;
  rating: number;
  notes: string;
  url?: string;
};
export type Prefs = {
  codingUsernames?: { leetcode: string; codeforces: string; github: string };
  quote: string;
  focus: string;
  accent: string;
  compact: boolean;
  thermal: number;
  landing: Page;
  hidden: string[];
  order: string[];
  pinned: string[];
};
export const navPages: Page[] = [
  "My Universe",
  "Code Arena",
  "Second Brain",
  "Project Lab",
  "Daily Planner",
  "Life Hub",
];
export const sampleTasks: Task[] = [
  {
    id: "t1",
    title: `Finish the ${PRODUCT_NAME} dashboard`,
    category: "Project Lab",
    priority: "High",
    done: false,
    day: "Today",
    project: "p1",
    notes: "Polish the dashboard cards and connect the quick capture flow.",
  },
  {
    id: "t2",
    title: "Solve 2 dynamic programming problems",
    category: "Code Arena",
    priority: "High",
    done: false,
    day: "Today",
    recurring: true,
  },
  {
    id: "t3",
    title: "Read 20 pages of Atomic Habits",
    category: "Personal",
    priority: "Medium",
    done: false,
    day: "Today",
    recurring: true,
  },
  {
    id: "t4",
    title: "Review database normalization notes",
    category: "Learning",
    priority: "Medium",
    done: true,
    day: "Today",
    completedAt: new Date().toISOString(),
  },
  {
    id: "t5",
    title: "Morning workout",
    category: "Personal",
    priority: "Low",
    done: true,
    day: "Today",
    recurring: true,
    completedAt: new Date().toISOString(),
  },
  {
    id: "t6",
    title: "Build the assistant tool registry",
    category: "Project Lab",
    priority: "High",
    done: false,
    day: "Tomorrow",
    project: "p2",
  },
  {
    id: "t7",
    title: "Operating systems assignment",
    category: "Learning",
    priority: "High",
    done: false,
    day: "Upcoming",
  },
];
export const sampleNotes: Note[] = [
  {
    id: "n1",
    title: "What if my second brain could think?",
    content:
      "An idea for ECHO: a personal assistant that connects the dots between my notes, projects, and daily habits.\n\n## The core idea\nContext is everything. The assistant should understand what I’m building, not just answer individual questions.\n\n- Search notes with permission\n- Suggest connections between ideas\n- Always ask before changing anything\n\nStart small. Build the search layer first.",
    tag: "Ideas",
    pinned: true,
    updated: new Date().toISOString(),
    project: "p2",
  },
  {
    id: "n2",
    title: "Building things > watching tutorials",
    content:
      "The best way to learn is to build something slightly beyond your current ability.\n\nPick a problem. Ship a small version. Get feedback. Repeat.\n\nA reminder for the days when it feels easier to keep collecting resources.",
    tag: "Reflections",
    pinned: true,
    updated: new Date().toISOString(),
  },
  {
    id: "n3",
    title: "A mental model for dynamic programming",
    content:
      "## Ask three questions\n1. What is the state?\n2. What are the transitions?\n3. What is the base case?\n\nStart with a recursive solution, then memoize it. Bottom-up comes after understanding the recurrence.",
    tag: "Learning",
    pinned: false,
    updated: new Date().toISOString(),
  },
  {
    id: "n4",
    title: `Little details for ${PRODUCT_NAME}`,
    content:
      "Make the app feel like home.\n\n- A greeting that changes with the time\n- Keyboard shortcuts for everything important\n- A quiet space for unfinished thoughts\n- No unnecessary notifications",
    tag: "Projects",
    pinned: false,
    updated: new Date().toISOString(),
    project: "p1",
  },
];
export const sampleProjects: Project[] = [
  {
    id: "p1",
    title: PRODUCT_NAME,
    description: `${PRODUCT_TAGLINE} A personal operating system for everything that matters.`,
    status: "Building",
    priority: "High",
    progress: 68,
    stack: ["React", "TypeScript", "Tailwind"],
    color: "violet",
    icon: "orbit",
    next: "Finish the dashboard experience",
    repo: "",
    url: "",
    started: "2026-10-12",
    notes:
      "## Current milestone\nCore workspace & dashboard.\n\n## Resources\nDesign tokens, local data layer, keyboard shortcuts.\n\n## Blockers\nExternal integrations planned for a later release.",
  },
  {
    id: "p2",
    title: "ECHO Assistant",
    description: "A context-aware personal AI assistant, built with privacy and intentionality.",
    status: "Planning",
    priority: "Medium",
    progress: 24,
    stack: ["Python", "FastAPI", "LangChain"],
    color: "cyan",
    icon: "sparkles",
    next: "Design the permission-controlled tool registry",
    repo: "",
    url: "",
    started: "2026-11-01",
    notes:
      "Start with a local notes search interface. Tool actions must require explicit permission.",
  },
  {
    id: "p3",
    title: "DevFlow",
    description: "Less busywork. More building. Small automations for a better developer workflow.",
    status: "Building",
    priority: "Medium",
    progress: 42,
    stack: ["Node.js", "GitHub API"],
    color: "orange",
    icon: "terminal",
    next: "Add pull request summaries",
    repo: "",
    url: "",
    started: "2026-10-28",
    notes:
      "## Next milestone\nShip the CLI preview.\n\n## Bugs\nHandle empty repository responses gracefully.",
  },
];
export const sampleLife: LifeItem[] = [
  {
    id: "l1",
    title: "Severance",
    subtitle: "Season 2 · Episode 4",
    type: "Watching",
    progress: 4,
    target: 10,
    unit: "episodes",
    status: "In progress",
    rating: 5,
    notes: "The world-building is incredible. No spoilers.",
  },
  {
    id: "l2",
    title: "Atomic Habits",
    subtitle: "James Clear",
    type: "Reading",
    progress: 156,
    target: 320,
    unit: "pages",
    status: "In progress",
    rating: 4,
    notes: "You do not rise to the level of your goals. You fall to the level of your systems.",
  },
  {
    id: "l3",
    title: "Work out consistently",
    subtitle: "Build a stronger foundation",
    type: "Goal",
    progress: 3,
    target: 4,
    unit: "workouts this week",
    status: "In progress",
    rating: 0,
    notes: "Monday: upper body. Wednesday: run. Friday: full body.",
  },
  {
    id: "l4",
    title: "Ship 3 meaningful projects",
    subtitle: "Build in public · 2026",
    type: "Goal",
    progress: 1,
    target: 3,
    unit: "projects shipped",
    status: "In progress",
    rating: 0,
    notes: "Focus on useful, finished things rather than collecting half-built projects.",
  },
  {
    id: "l5",
    title: "The Missing Semester",
    subtitle: "Tools for your developer toolkit",
    type: "Collection",
    progress: 0,
    target: 1,
    unit: "saved resource",
    status: "Saved",
    rating: 0,
    notes: "A practical series on the tools every developer should know.",
    url: "https://missing.csail.mit.edu/",
  },
  {
    id: "l6",
    title: "Interstellar",
    subtitle: "Christopher Nolan · 2014",
    type: "Watching",
    progress: 1,
    target: 1,
    unit: "movie",
    status: "Completed",
    rating: 5,
    notes: "A favorite. The soundtrack alone is worth revisiting.",
  },
];
export const defaultPrefs: Prefs = {
  quote: "Small steps. Intentional days. Extraordinary life.",
  focus: "Build something that matters.",
  accent: "#a897ff",
  compact: false,
  thermal: 65,
  landing: "My Universe",
  hidden: [],
  order: ["today", "coding", "capture", "projects", "brain", "life"],
  pinned: [],
};
export const codingProblems = [
  {
    title: "Longest Increasing Subsequence",
    topic: "Dynamic Programming",
    difficulty: "Medium",
    time: "2 hours ago",
    slug: "longest-increasing-subsequence",
  },
  {
    title: "Two Sum",
    topic: "Arrays · Hash Table",
    difficulty: "Easy",
    time: "Yesterday",
    slug: "two-sum",
  },
  {
    title: "Merge k Sorted Lists",
    topic: "Heap · Linked List",
    difficulty: "Hard",
    time: "Yesterday",
    slug: "merge-k-sorted-lists",
  },
  {
    title: "Number of Islands",
    topic: "Graphs · DFS",
    difficulty: "Medium",
    time: "2 days ago",
    slug: "number-of-islands",
  },
];
