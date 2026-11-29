import { useState } from "react";
import {
  Plus,
  Search,
  Pin,
  FileText,
  Lightbulb,
  Archive,
  ArrowUpRight,
  ArrowUp,
  ArrowDown,
  Grid2X2,
  List,
  Check,
  CalendarDays,
  CircleCheck,
  Flame,
  Play,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  GitFork as Github,
  ExternalLink,
  Code2,
  Trophy,
  Activity,
  BookOpen,
  Coffee,
  Film,
  Target,
  Link,
  Star,
  Settings2,
  Eye,
  EyeOff,
  GripVertical,
  Download,
  Sparkles,
  Clock3,
  Repeat2,
  ListFilter,
  Terminal,
  Zap,
} from "lucide-react";
import { useOS, uid } from "./store";
import {
  Panel,
  Badge,
  Progress,
  ProjectIcon,
  IconButton,
  Empty,
  Heatmap,
  LineChart,
  Modal,
} from "./components";
import {
  navPages,
  PRODUCT_NAME,
  codingProblems,
  localDay,
  scheduledDate,
  habitStreak,
  projectProgress,
  type Page,
  type Journal,
  type Task,
} from "./data";
import type { Actions } from "./Dashboard";
import { CodingProfile, ConnectionSettings } from "./CodingConnections";

export function SecondBrain({ actions }: { actions: Actions }) {
  const { notes, setNotes } = useOS();
  const [collection, setCollection] = useState("All notes");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("recent");
  const [view, setView] = useState("grid");
  const tags = Array.from(new Set(notes.filter((n) => !n.archived).map((n) => n.tag)));
  const filtered = notes
    .filter((n) =>
      collection === "Archive"
        ? n.archived
        : !n.archived &&
          (collection === "All notes" ||
            (collection === "Pinned" && n.pinned) ||
            n.tag === collection),
    )
    .filter((n) => `${n.title} ${n.content} ${n.tag}`.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) =>
      sort === "title"
        ? a.title.localeCompare(b.title)
        : sort === "type"
          ? a.tag.localeCompare(b.tag)
          : b.updated.localeCompare(a.updated),
    );
  return (
    <>
      <div className="workspace-banner brain-banner">
        <div className="banner-icon">
          <Lightbulb size={27} strokeWidth={1.3} />
        </div>
        <div>
          <h2>A home for your wandering mind.</h2>
          <p>Half-formed ideas, late-night thoughts, things worth keeping. They all belong here.</p>
        </div>
        <button className="primary-btn" onClick={() => actions.capture("Note")}>
          <Plus size={15} />
          New note
        </button>
      </div>
      <div className="brain-layout">
        <aside className="collection-sidebar">
          <span className="eyebrow">YOUR LIBRARY</span>
          {[
            { name: "All notes", icon: FileText, count: notes.filter((n) => !n.archived).length },
            {
              name: "Pinned",
              icon: Pin,
              count: notes.filter((n) => n.pinned && !n.archived).length,
            },
            { name: "Archive", icon: Archive, count: notes.filter((n) => n.archived).length },
          ].map((c) => (
            <button
              key={c.name}
              className={collection === c.name ? "active" : ""}
              onClick={() => setCollection(c.name)}
            >
              <c.icon size={15} />
              {c.name}
              <span>{c.count}</span>
            </button>
          ))}
          <span className="eyebrow collection-label">COLLECTIONS</span>
          {tags.map((tag, i) => (
            <button
              key={tag}
              className={collection === tag ? "active" : ""}
              onClick={() => setCollection(tag)}
            >
              <i className={`dot ${["violet", "orange", "cyan", "pink"][i % 4]}`} />
              {tag}
              <span>{notes.filter((n) => n.tag === tag && !n.archived).length}</span>
            </button>
          ))}
        </aside>
        <div className="notes-content">
          <div className="workspace-toolbar">
            <div className="search-field">
              <Search size={16} />
              <input
                aria-label="Search notes"
                placeholder="Find a thought…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              className="small-select"
              aria-label="Sort notes"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="recent">Recently edited</option>
              <option value="title">Title A–Z</option>
              <option value="type">Collection</option>
            </select>
            <div className="view-switch">
              <IconButton
                icon={Grid2X2}
                label="Grid view"
                className={view === "grid" ? "active" : ""}
                onClick={() => setView("grid")}
              />
              <IconButton
                icon={List}
                label="List view"
                className={view === "list" ? "active" : ""}
                onClick={() => setView("list")}
              />
            </div>
          </div>
          <div className="section-subheading">
            <h2>
              {collection}
              <span>{filtered.length}</span>
            </h2>
            <span>A little more clarity.</span>
          </div>
          <div className={`notes-grid ${view === "list" ? "list-view" : ""}`}>
            {filtered.map((n) => (
              <article className="note-card" key={n.id}>
                <button className="note-card-main" onClick={() => actions.openNote(n.id)}>
                  <span className={`note-card-symbol ${n.tag === "Ideas" ? "orange" : "violet"}`}>
                    {n.tag === "Ideas" ? (
                      <Lightbulb size={22} strokeWidth={1.4} />
                    ) : (
                      <FileText size={22} strokeWidth={1.4} />
                    )}
                  </span>
                  <h3>{n.title}</h3>
                  <p>
                    {n.content.replace(/[#*-]/g, "").slice(0, 175) ||
                      "An open space, waiting for a thought."}
                  </p>
                </button>
                <div className="note-card-bottom">
                  <Badge color={n.tag === "Ideas" ? "orange" : "violet"}>{n.tag}</Badge>
                  <span>
                    {new Date(n.updated).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                  <IconButton
                    icon={Pin}
                    label={n.pinned ? "Unpin note" : "Pin note"}
                    className={n.pinned ? "active" : ""}
                    onClick={() =>
                      setNotes((prev) =>
                        prev.map((x) => (x.id === n.id ? { ...x, pinned: !x.pinned } : x)),
                      )
                    }
                  />
                </div>
              </article>
            ))}
            {collection !== "Archive" && (
              <button className="new-note-card" onClick={() => actions.capture("Note")}>
                <Plus size={23} />
                <strong>Let a thought land.</strong>
                <span>Create a new note</span>
              </button>
            )}
          </div>
          {filtered.length === 0 && (
            <Empty
              title="A little room to think."
              description={
                search
                  ? "No notes match that search."
                  : "Capture something worth keeping. It doesn’t need to be perfect."
              }
            />
          )}
        </div>
      </div>
    </>
  );
}

export function ProjectLab({ actions }: { actions: Actions }) {
  const { projects, setProjects, tasks, notify } = useOS();
  const [view, setView] = useState("board");
  const [search, setSearch] = useState("");
  const [dragged, setDragged] = useState("");
  const statuses = ["Idea", "Planning", "Building", "Testing", "Shipped", "Archived"];
  const filtered = projects.filter((p) =>
    `${p.title} ${p.description}`.toLowerCase().includes(search.toLowerCase()),
  );
  const card = (p: (typeof projects)[0]) => (
    <article
      key={p.id}
      className="project-board-card"
      draggable
      onDragStart={() => setDragged(p.id)}
      onDragEnd={() => setDragged("")}
    >
      <button onClick={() => actions.openProject(p.id)} className="project-card-main">
        <div className="project-card-top">
          <ProjectIcon type={p.icon} color={p.color} />
          <Badge color={p.priority === "High" ? "orange" : "muted"}>{p.priority}</Badge>
        </div>
        <h3>{p.title}</h3>
        <p>{p.description}</p>
        <div className="stack-tags">
          {p.stack.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
        <div className="board-progress">
          <span>Progress</span>
          <strong>{projectProgress(tasks, p.id) === null ? "No linked tasks" : `${projectProgress(tasks, p.id)}%`}</strong>
        </div>
        <Progress value={projectProgress(tasks, p.id) ?? 0} />
        <div className="next-action">
          <Zap size={13} />
          <span>{p.next}</span>
        </div>
      </button>
      <div className="board-card-footer">
        <span>
          <i className="dot violet" />
          {p.status}
        </span>
        {p.repo ? (
          <a
            href={p.repo}
            target="_blank"
            rel="noreferrer"
            aria-label={`${p.title} GitHub repository`}
          >
            <Github size={15} />
          </a>
        ) : (
          <button aria-label="Configure repository link" onClick={() => actions.openProject(p.id)}>
            <Github size={15} />
          </button>
        )}
        <button aria-label={`Open ${p.title}`} onClick={() => actions.openProject(p.id)}>
          <ArrowUpRight size={15} />
        </button>
      </div>
    </article>
  );
  return (
    <>
      <div className="workspace-banner">
        <div className="banner-icon">
          <Terminal size={26} strokeWidth={1.3} />
        </div>
        <div>
          <h2>Less someday. More shipped.</h2>
          <p>Your ideas, experiments, and things you’re putting into the world.</p>
        </div>
        <button className="primary-btn" onClick={() => actions.capture("Project")}>
          <Plus size={15} />
          New project
        </button>
      </div>
      <div className="workspace-toolbar">
        <div className="tabs inline-tabs">
          {["board", "list"].map((v) => (
            <button key={v} className={view === v ? "active" : ""} onClick={() => setView(v)}>
              {v === "board" ? <Grid2X2 size={14} /> : <List size={14} />}
              {v === "board" ? "Board view" : "List view"}
            </button>
          ))}
        </div>
        <div className="search-field">
          <Search size={15} />
          <input
            aria-label="Search projects"
            placeholder="Find a project…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <span className="toolbar-count">{filtered.length} projects</span>
      </div>
      {view === "board" ? (
        <div className="kanban-board">
          {statuses.map((status) => (
            <div
              key={status}
              className={`kanban-column ${dragged ? "drop-ready" : ""}`}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (!dragged) return;
                setProjects((prev) =>
                  prev.map((p) =>
                    p.id === dragged
                      ? { ...p, status }
                      : p,
                  ),
                );
                setDragged("");
                notify(`Project moved to ${status.toLowerCase()}.`);
              }}
            >
              <div className="kanban-column-title">
                <i
                  className={`dot ${status === "Building" ? "violet" : status === "Shipped" ? "cyan" : "muted"}`}
                />
                <h3>{status}</h3>
                <span>{filtered.filter((p) => p.status === status).length}</span>
                <IconButton
                  icon={Plus}
                  label={`Create project (starts in Ideas)`}
                  onClick={() => actions.capture("Project")}
                />
              </div>
              {filtered.filter((p) => p.status === status).map(card)}
              <button className="board-add" onClick={() => actions.capture("Project")}>
                <Plus size={14} />
                Add a project
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="project-list-view">
          {filtered.map((p) => (
            <button
              key={p.id}
              className="project-list-row"
              onClick={() => actions.openProject(p.id)}
            >
              <ProjectIcon type={p.icon} color={p.color} small />
              <div>
                <h3>{p.title}</h3>
                <p>{p.next}</p>
              </div>
              <Badge>{p.status}</Badge>
              <div className="list-progress">
                <Progress value={projectProgress(tasks, p.id) ?? 0} />
                <span>{projectProgress(tasks, p.id) === null ? "No linked tasks" : `${projectProgress(tasks, p.id)}%`}</span>
              </div>
              <ArrowUpRight size={16} />
            </button>
          ))}
        </div>
      )}
      <p className="module-footnote">
        <GripVertical size={13} />
        Drag projects between columns, or open a project to edit every detail. Repository links are
        yours to add.
      </p>
    </>
  );
}

const dateKey = () => localDay();
const habitsList = [
  { id: "code", name: "Daily coding", icon: Code2 },
  { id: "read", name: "Read 20 pages", icon: BookOpen },
  { id: "move", name: "Move your body", icon: Activity },
  { id: "water", name: "Stay hydrated", icon: Coffee },
];
export function DailyPlanner({
  actions,
  openTask,
}: {
  actions: Actions;
  openTask: (id: string) => void;
}) {
  const { tasks, setTasks, toggleTask, habits, setHabits, reflections, setReflections } = useOS();
  const [tab, setTab] = useState("Today");
  const [view, setView] = useState("list");
  const [title, setTitle] = useState("");
  const [monthOffset, setMonthOffset] = useState(0);
  const [selectedDate, setSelectedDate] = useState("");
  const today = dateKey();
  const completedHabits = habits[today] || [];
  const matchesTab = (task: Task, schedule: string) =>
    schedule === "Upcoming"
      ? taskDate(task.day) > localDay(1)
      : taskDate(task.day) === taskDate(schedule);
  const active = tasks.filter((t) =>
    selectedDate ? taskDate(t.day) === selectedDate : matchesTab(t, tab),
  );
  const done = active.filter((t) => t.done).length;
  const date = new Date();
  date.setMonth(date.getMonth() + monthOffset, 1);
  const days = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const calendarKey = (day: number) =>
    new Date(date.getFullYear(), date.getMonth(), day).toLocaleDateString("en-CA");
  const createTask = () => {
    if (!title.trim()) return;
    setTasks((prev) => [
      ...prev,
      {
        id: uid(),
        title: title.trim(),
        day: selectedDate || scheduledDate(tab),
        done: false,
        category: "Personal",
        priority: "Medium",
      },
    ]);
    setTitle("");
  };
  return (
    <>
      <div className="planner-week">
        <div>
          <span className="eyebrow">MAKE TODAY MEANINGFUL</span>
          <h2>Your time. Your intention.</h2>
          <p>You don’t need to do everything. Just the things that matter.</p>
        </div>
        <button className="secondary-btn" onClick={actions.focus}>
          <Play size={14} />
          Enter focus mode
        </button>
      </div>
      <div className="planner-layout">
        <div>
          <div className="workspace-toolbar">
            <div className="tabs inline-tabs">
              {["Today", "Tomorrow", "Upcoming"].map((t) => (
                <button
                  key={t}
                  className={tab === t && !selectedDate ? "active" : ""}
                  onClick={() => {
                    setTab(t);
                    setSelectedDate("");
                  }}
                >
                  {t}
                  <span>{tasks.filter((x) => matchesTab(x, t) && !x.done).length}</span>
                </button>
              ))}
            </div>
            <div className="view-switch">
              <IconButton
                icon={List}
                label="Task list"
                className={view === "list" ? "active" : ""}
                onClick={() => setView("list")}
              />
              <IconButton
                icon={CalendarDays}
                label="Calendar view"
                className={view === "calendar" ? "active" : ""}
                onClick={() => setView("calendar")}
              />
            </div>
          </div>
          <div className="planner-week-strip">
            {Array.from({ length: 7 }, (_, index) => {
              const key = localDay(index - ((new Date().getDay() + 6) % 7));
              const date = new Date(`${key}T12:00:00`);
              const count = tasks.filter((t) => taskDate(t.day) === key && !t.done).length;
              return (
                <button
                  key={key}
                  className={`${key === (selectedDate || taskDate(tab)) ? "selected" : ""} ${key === today ? "is-today" : ""}`}
                  onClick={() => setSelectedDate(key)}
                >
                  <span>{date.toLocaleDateString("en-US", { weekday: "short" })}</span>
                  <strong>{date.getDate()}</strong>
                  <i className={`dot ${count ? "violet" : "muted"}`} />
                </button>
              );
            })}
          </div>
          {view === "calendar" && (
            <Panel className="calendar-panel">
              <div className="calendar-heading">
                <h3>{date.toLocaleDateString("en-US", { month: "long", year: "numeric" })}</h3>
                <IconButton
                  icon={ChevronLeft}
                  label="Previous month"
                  onClick={() => setMonthOffset((m) => m - 1)}
                />
                <IconButton
                  icon={ChevronRight}
                  label="Next month"
                  onClick={() => setMonthOffset((m) => m + 1)}
                />
              </div>
              <div className="calendar-grid">
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                  <span key={d} className="calendar-weekday">
                    {d}
                  </span>
                ))}
                {Array.from({ length: date.getDay() }, (_, i) => (
                  <span key={`empty${i}`} />
                ))}
                {Array.from({ length: days }, (_, i) => i + 1).map((day) => {
                  const key = calendarKey(day);
                  const scheduled = tasks.filter((t) => taskDate(t.day) === key);
                  return (
                    <button
                      key={day}
                      className={`${key === today ? "today" : ""} ${selectedDate === key ? "selected" : ""}`}
                      onClick={() => setSelectedDate(key)}
                    >
                      <span>{day}</span>
                      {scheduled.length > 0 && (
                        <div>
                          {scheduled.slice(0, 3).map((t) => (
                            <i className={`dot ${t.done ? "cyan" : "violet"}`} key={t.id} />
                          ))}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </Panel>
          )}
          <Panel className="planner-tasks">
            <div className="planner-task-header">
              <h3>
                {selectedDate
                  ? new Date(`${selectedDate}T12:00:00`).toLocaleDateString("en-US", {
                      month: "long",
                      day: "numeric",
                    })
                  : `${tab}’s priorities`}
                <span>{active.length}</span>
              </h3>
              <span>
                {done} / {active.length} complete
              </span>
            </div>
            <Progress value={(done / Math.max(active.length, 1)) * 100} />
            {[...active.filter((t) => !t.done), ...active.filter((t) => t.done)].map((t) => (
              <div key={t.id} className={`task-row planner-task ${t.done ? "is-done" : ""}`}>
                <button
                  className={`check-box ${t.done ? "checked" : ""}`}
                  aria-label={`Toggle ${t.title}`}
                  onClick={() => toggleTask(t.id)}
                >
                  {t.done && <Check size={12} />}
                </button>
                <button className="task-info" onClick={() => openTask(t.id)}>
                  <span>{t.title}</span>
                  <small>
                    <i className="dot violet" />
                    {t.category}
                    {t.recurring && <Repeat2 size={11} />}
                  </small>
                </button>
                <Badge color={t.priority === "High" ? "orange" : "muted"}>{t.priority}</Badge>
                <IconButton
                  icon={MoreHorizontal}
                  label={`Edit ${t.title}`}
                  onClick={() => openTask(t.id)}
                />
              </div>
            ))}
            {!active.length && (
              <Empty
                title="A little breathing room."
                description="Add something meaningful, or enjoy the space."
              />
            )}
            <div className="planner-quick-add">
              <Plus size={16} />
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") createTask();
                }}
                placeholder="Add something to your day…"
                aria-label="New task title"
              />
              <button disabled={!title.trim()} onClick={createTask}>
                Add task
                <ArrowUpRight size={13} />
              </button>
            </div>
          </Panel>
          <Panel title="A moment to reflect" icon={BookOpen} className="reflection-panel">
            <p>What went well? What did you learn? What’s on your mind?</p>
            <textarea
              aria-label="Daily reflection"
              placeholder="Today, I’m grateful for…"
              value={reflections[today] || ""}
              onChange={(e) => setReflections((prev) => ({ ...prev, [today]: e.target.value }))}
            />
            <span className="autosave-label">
              <span className="tiny-status" />
              Saved as you write
            </span>
          </Panel>
        </div>
        <div className="planner-right">
          <Panel title="The little things add up" icon={Flame} className="habit-panel">
            <p className="card-subtitle">Show up for yourself, one day at a time.</p>
            {habitsList.map((h) => (
              <button
                key={h.id}
                className={`habit-row ${completedHabits.includes(h.id) ? "complete" : ""}`}
                onClick={() =>
                  setHabits((prev) => ({
                    ...prev,
                    [today]: completedHabits.includes(h.id)
                      ? completedHabits.filter((x) => x !== h.id)
                      : [...completedHabits, h.id],
                  }))
                }
              >
                <span className="habit-icon">
                  <h.icon size={17} />
                </span>
                <div>
                  <strong>{h.name}</strong>
                  <span>
                    <Flame size={11} />
                    {habitStreak(habits, h.id)} day streak
                  </span>
                </div>
                <span className={`check-box ${completedHabits.includes(h.id) ? "checked" : ""}`}>
                  {completedHabits.includes(h.id) && <Check size={12} />}
                </span>
              </button>
            ))}
            <div className="habits-summary">
              <strong>{completedHabits.length} / 4</strong>
              <span>good habits today</span>
              <Progress value={completedHabits.length * 25} />
            </div>
          </Panel>
          <div className="quiet-card">
            <Sparkles size={23} strokeWidth={1.3} />
            <h3>Progress, not perfection.</h3>
            <p>
              A good day isn’t a full checklist.
              <br />
              It’s a step in the right direction.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
function taskDate(day: string) {
  return scheduledDate(day);
}

export function CodeArena({ initialTab = "LeetCode" }: { initialTab?: string }) {
  const { journal, setJournal, notify } = useOS();
  const [tab, setTab] = useState(initialTab);
  const [addJournal, setAddJournal] = useState(false);
  const [connectionSettings, setConnectionSettings] = useState(false);
  const [entry, setEntry] = useState<Omit<Journal, "id">>({
    title: "",
    link: "",
    topic: "Dynamic Programming",
    difficulty: "Medium",
    learned: "",
    mistakes: "",
    revise: true,
    date: new Date().toISOString().slice(0, 10),
  });
  return (
    <>
      <div className="integration-notice">
        <span>Your public coding profiles, together in one place.</span>
        <button onClick={() => setConnectionSettings(true)}><Settings2 size={13} /> Integrations <ArrowUpRight size={12} /></button>
      </div>
      {connectionSettings && <ConnectionSettings close={() => setConnectionSettings(false)} />}
      <div className="tabs arena-tabs">
        {[
          { name: "LeetCode", icon: Code2 },
          { name: "Codeforces", icon: Activity },
          { name: "GitHub", icon: Github },
          { name: "Coding Journal", icon: BookOpen },
        ].map((t) => (
          <button
            className={tab === t.name ? "active" : ""}
            key={t.name}
            onClick={() => setTab(t.name)}
          >
            <t.icon size={16} />
            {t.name}
            {t.name === "Coding Journal" && <span>{journal.length}</span>}
          </button>
        ))}
      </div>
      {tab === "LeetCode" && <CodingProfile platform="leetcode" configure={() => setConnectionSettings(true)} />}
      {tab === "Codeforces" && <CodingProfile platform="codeforces" configure={() => setConnectionSettings(true)} />}
      {tab === "GitHub" && <CodingProfile platform="github" configure={() => setConnectionSettings(true)} />}
      {tab === "Coding Journal" && (
        <>
          <div className="section-subheading journal-heading">
            <div>
              <h2>Learn it. Write it. Remember it.</h2>
              <p>The lesson matters more than the accepted submission.</p>
            </div>
            <button className="primary-btn" onClick={() => setAddJournal(true)}>
              <Plus size={15} />
              Log a session
            </button>
          </div>
          {journal.length === 0 ? (
            <Panel>
              <Empty
                title="Your next breakthrough starts here."
                description="Log a problem, what you learned, and what you’ll do differently next time."
              />
              <div className="empty-action">
                <button className="primary-btn" onClick={() => setAddJournal(true)}>
                  Write your first entry
                  <ArrowRightIcon />
                </button>
              </div>
            </Panel>
          ) : (
            <div className="journal-grid">
              {journal.map((j) => (
                <Panel key={j.id} className="journal-card">
                  <div className="journal-card-top">
                    <Badge color={j.difficulty === "Hard" ? "pink" : "violet"}>
                      {j.difficulty}
                    </Badge>
                    <span>{j.topic}</span>
                  </div>
                  <h3>
                    {j.link ? (
                      <a href={j.link} target="_blank" rel="noreferrer">
                        {j.title}
                        <ArrowUpRight size={14} />
                      </a>
                    ) : (
                      j.title
                    )}
                  </h3>
                  <h4>THE TAKEAWAY</h4>
                  <p>{j.learned}</p>
                  {j.mistakes && (
                    <>
                      <h4>FOR NEXT TIME</h4>
                      <p>{j.mistakes}</p>
                    </>
                  )}
                  <div className="journal-card-bottom">
                    <span>{j.revise ? `Revise on ${j.date}` : "Lesson learned"}</span>
                    <button
                      className="text-action"
                      onClick={() =>
                        setJournal((prev) =>
                          prev.map((x) => (x.id === j.id ? { ...x, revise: !x.revise } : x)),
                        )
                      }
                    >
                      {j.revise ? "Mark revised" : "Revise again"}
                      <Check size={13} />
                    </button>
                  </div>
                </Panel>
              ))}
            </div>
          )}
        </>
      )}
      {addJournal && (
        <Modal
          title="Leave a trail for your future self."
          subtitle="A coding session is only as good as what you take away."
          onClose={() => setAddJournal(false)}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setJournal((prev) => [{ ...entry, id: uid() }, ...prev]);
              setAddJournal(false);
              notify("Session logged. That’s growth.");
              setEntry({
                title: "",
                link: "",
                topic: "Dynamic Programming",
                difficulty: "Medium",
                learned: "",
                mistakes: "",
                revise: true,
                date: new Date().toISOString().slice(0, 10),
              });
            }}
          >
            <label>
              Problem name
              <input
                required
                value={entry.title}
                onChange={(e) => setEntry({ ...entry, title: e.target.value })}
              />
            </label>
            <label>
              Problem link
              <input
                type="url"
                placeholder="https://"
                value={entry.link}
                onChange={(e) => setEntry({ ...entry, link: e.target.value })}
              />
            </label>
            <div className="form-grid">
              <label>
                Topic
                <input
                  value={entry.topic}
                  onChange={(e) => setEntry({ ...entry, topic: e.target.value })}
                />
              </label>
              <label>
                Difficulty
                <select
                  value={entry.difficulty}
                  onChange={(e) => setEntry({ ...entry, difficulty: e.target.value })}
                >
                  {["Easy", "Medium", "Hard", "Contest"].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>
            </div>
            <label>
              What clicked?
              <textarea
                required
                rows={3}
                value={entry.learned}
                onChange={(e) => setEntry({ ...entry, learned: e.target.value })}
                placeholder="The insight worth remembering…"
              />
            </label>
            <label>
              Mistakes / what to do differently
              <textarea
                rows={2}
                value={entry.mistakes}
                onChange={(e) => setEntry({ ...entry, mistakes: e.target.value })}
              />
            </label>
            <div className="form-grid">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={entry.revise}
                  onChange={(e) => setEntry({ ...entry, revise: e.target.checked })}
                />
                Revisit this problem
              </label>
              <label>
                Revision date
                <input
                  type="date"
                  value={entry.date}
                  onChange={(e) => setEntry({ ...entry, date: e.target.value })}
                />
              </label>
            </div>
            <div className="modal-footer">
              <span>A little reflection goes a long way.</span>
              <button className="primary-btn">
                Save session
                <Check size={15} />
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
function ArrowRightIcon() {
  return <ArrowUpRight size={14} />;
}
export function LifeHub({ actions, addLife }: { actions: Actions; addLife: () => void }) {
  const { life, setLife } = useOS();
  const [section, setSection] = useState("All");
  const [status, setStatus] = useState("All statuses");
  const [search, setSearch] = useState("");
  const sections = [
    { label: "All", icon: Sparkles },
    { label: "Watching", icon: Film },
    { label: "Reading", icon: BookOpen },
    { label: "Goal", icon: Target },
    { label: "Collection", icon: Link },
  ];
  const filtered = life.filter(
    (l) =>
      (section === "All" || l.type === section) &&
      (status === "All statuses" || l.status === status) &&
      `${l.title} ${l.subtitle}`.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <>
      <div className="workspace-banner life-banner">
        <div className="banner-icon">
          <Coffee size={28} strokeWidth={1.3} />
        </div>
        <div>
          <h2>You’re more than what you build.</h2>
          <p>Stories to get lost in. Pages to turn. A life to live.</p>
        </div>
        <button className="primary-btn" onClick={addLife}>
          <Plus size={15} />
          Add something
        </button>
      </div>
      <div className="tabs life-tabs">
        {sections.map((s) => (
          <button
            key={s.label}
            className={section === s.label ? "active" : ""}
            onClick={() => setSection(s.label)}
          >
            <s.icon size={15} />
            {s.label === "Goal"
              ? "Goals & fitness"
              : s.label === "Collection"
                ? "Collections"
                : s.label === "Reading"
                  ? "Books & learning"
                  : s.label === "Watching"
                    ? "Movies & series"
                    : "A little of everything"}
          </button>
        ))}
      </div>
      <div className="workspace-toolbar">
        <div className="search-field">
          <Search size={15} />
          <input
            aria-label="Search Life Hub"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Find something good…"
          />
        </div>
        <select
          className="small-select"
          value={status}
          aria-label="Filter by status"
          onChange={(e) => setStatus(e.target.value)}
        >
          {["All statuses", "Want to start", "In progress", "Completed", "Saved"].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <span className="toolbar-count">{filtered.length} little pieces of life</span>
      </div>
      <div className="life-grid">
        {filtered.map((l) => (
          <Panel key={l.id} className={`life-card life-${l.type.toLowerCase()}`}>
            <button className="life-card-main" onClick={() => actions.openLife(l.id)}>
              <div
                className={`life-card-art art-${l.type.toLowerCase()} ${l.title === "Interstellar" ? "interstellar" : ""}`}
              >
                {l.type === "Watching" ? (
                  <>
                    <div className="cinema-orbit" />
                    <span className="art-eyebrow">
                      {l.title === "Severance"
                        ? "LUMON INDUSTRIES PRESENTS"
                        : "A STORY WORTH GETTING LOST IN"}
                    </span>
                    <strong>{l.title.toUpperCase()}</strong>
                    <span className="art-subtitle">{l.subtitle}</span>
                  </>
                ) : l.type === "Reading" ? (
                  <>
                    <span className="art-eyebrow">ONE PAGE AT A TIME</span>
                    <strong>{l.title}</strong>
                    <div className="book-dots" />
                    <span>{l.subtitle}</span>
                  </>
                ) : (
                  <>
                    <span className="life-art-icon">
                      {l.type === "Goal" ? (
                        <Target size={40} strokeWidth={1} />
                      ) : (
                        <Link size={40} strokeWidth={1} />
                      )}
                    </span>
                    <span className="art-eyebrow">
                      {l.type === "Goal"
                        ? "BECOMING, A LITTLE EVERY DAY"
                        : "SOMETHING WORTH SAVING"}
                    </span>
                  </>
                )}
              </div>
              <div className="life-card-content">
                <div>
                  <Badge
                    color={
                      l.type === "Watching" ? "cyan" : l.type === "Reading" ? "orange" : "violet"
                    }
                  >
                    {l.type === "Goal" ? "Personal goal" : l.type}
                  </Badge>
                  <span className="life-card-rating">
                    {l.rating > 0 && (
                      <>
                        <Star size={12} fill="currentColor" />
                        {l.rating}.0
                      </>
                    )}
                  </span>
                </div>
                <h3>{l.title}</h3>
                <p>{l.subtitle}</p>
                <div className="life-progress-label">
                  <span>
                    {l.progress} / {l.target} {l.unit}
                  </span>
                  <strong>{Math.min(100, Math.round((l.progress / l.target) * 100))}%</strong>
                </div>
                <Progress value={(l.progress / l.target) * 100} />
              </div>
            </button>
            <div className="life-card-footer">
              <span>
                <i className={`dot ${l.status === "Completed" ? "cyan" : "violet"}`} />
                {l.status}
              </span>
              {l.url ? (
                <a className="text-action" href={l.url} target="_blank" rel="noreferrer">
                  Open link
                  <ArrowUpRight size={13} />
                </a>
              ) : l.progress < l.target ? (
                <button
                  className="text-action"
                  onClick={() =>
                    setLife((prev) =>
                      prev.map((x) =>
                        x.id === l.id
                          ? {
                              ...x,
                              progress: Math.min(
                                x.target,
                                x.progress + (x.type === "Reading" ? 20 : 1),
                              ),
                              status:
                                x.progress + (x.type === "Reading" ? 20 : 1) >= x.target
                                  ? "Completed"
                                  : "In progress",
                            }
                          : x,
                      ),
                    )
                  }
                >
                  {l.type === "Reading" ? "+20 pages" : "Log progress"}
                  <Plus size={13} />
                </button>
              ) : (
                <button className="text-action" onClick={() => actions.openLife(l.id)}>
                  View notes
                  <ArrowUpRight size={13} />
                </button>
              )}
            </div>
          </Panel>
        ))}
      </div>
      {!filtered.length && (
        <Empty
          title="Room for a new favorite."
          description="Add a book, a film, a goal, or something you want to come back to."
        />
      )}
    </>
  );
}

export function SettingsPage() {
  const [connectionSettings, setConnectionSettings] = useState(false);
  const { prefs, setPrefs, tasks, notes, projects, journal, life, habits, reflections, notify } =
    useOS();
  const update = <K extends keyof typeof prefs>(key: K, value: (typeof prefs)[K]) =>
    setPrefs((prev) => ({ ...prev, [key]: value }));
  const widgetNames: Record<string, string> = {
    today: "Today’s plan",
    coding: "Code Arena snapshot",
    capture: "Quick capture",
    projects: "In the making",
    brain: "Second Brain",
    life: "Life, lately",
  };
  const move = (index: number, direction: number) => {
    const order = [...prefs.order];
    [order[index], order[index + direction]] = [order[index + direction], order[index]];
    update("order", order);
  };
  const exportData = () => {
    const url = URL.createObjectURL(
      new Blob(
        [
          JSON.stringify(
            { tasks, notes, projects, journal, life, habits, reflections, preferences: prefs },
            null,
            2,
          ),
        ],
        { type: "application/json" },
      ),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "axiom-backup.json";
    a.click();
    URL.revokeObjectURL(url);
    notify("Your universe, exported.");
  };
  return (
    <div className="settings-layout">
      {connectionSettings && <ConnectionSettings close={() => setConnectionSettings(false)} />}
      <div>
        <Panel title="Coding profiles" icon={Code2} className="settings-panel">
          <p className="settings-description">Connect public LeetCode, Codeforces and GitHub profiles with usernames.</p>
          <button className="secondary-btn" onClick={() => setConnectionSettings(true)}><Settings2 size={15} /> Manage usernames</button>
        </Panel>
        <Panel title="Make yourself at home" icon={Sparkles} className="settings-panel">
          <p className="card-subtitle">A few little details that make this space yours.</p>
          <label>
            Your homepage quote
            <input value={prefs.quote} onChange={(e) => update("quote", e.target.value)} />
          </label>
          <label>
            Today’s north star
            <input value={prefs.focus} onChange={(e) => update("focus", e.target.value)} />
          </label>
          <label>
            Where your day begins
            <select
              value={prefs.landing}
              onChange={(e) => update("landing", e.target.value as Page)}
            >
              {navPages.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
          <span className="autosave-label">
            <span className="tiny-status" />
            Changes save automatically
          </span>
        </Panel>
        <Panel title="The look. The feeling." icon={Eye} className="settings-panel">
          <div className="setting-row">
            <div>
              <h3>Your accent</h3>
              <p>A small splash of personality.</p>
            </div>
            <div className="accent-options">
              {["#a897ff", "#80ccc7", "#e7ae85", "#e9a4bd", "#9bbfff"].map((color) => (
                <button
                  key={color}
                  aria-label={`Use ${color} accent`}
                  onClick={() => update("accent", color)}
                  className={prefs.accent === color ? "selected" : ""}
                  style={{ background: color }}
                >
                  {prefs.accent === color && <Check size={14} />}
                </button>
              ))}
            </div>
          </div>
          <div className="setting-row">
            <div>
              <h3>Thermal glow</h3>
              <p>From quietly minimal to a little cosmic.</p>
            </div>
            <input
              type="range"
              aria-label="Thermal intensity"
              value={prefs.thermal}
              onChange={(e) => update("thermal", +e.target.value)}
              min="0"
              max="100"
            />
          </div>
          <div className="setting-row">
            <div>
              <h3>Compact mode</h3>
              <p>A little more information. A little less space.</p>
            </div>
            <button
              role="switch"
              aria-checked={prefs.compact}
              aria-label="Compact mode"
              className={`switch ${prefs.compact ? "on" : ""}`}
              onClick={() => update("compact", !prefs.compact)}
            >
              <span />
            </button>
          </div>
        </Panel>
        <Panel title="Your data is yours." icon={Download} className="settings-panel">
          <p className="settings-description">
            This is a local prototype. Notes, tasks, projects, journal entries, habits, and
            preferences are saved in this browser. No external accounts or AI services are
            connected. Clearing browser storage removes local data.
          </p>
          <button className="secondary-btn" onClick={exportData}>
            <Download size={15} />
            Export workspace as JSON
          </button>
        </Panel>
      </div>
      <div>
        <Panel title="Your dashboard, your way" icon={Grid2X2} className="settings-panel">
          <p className="card-subtitle">Hide the noise. Make room for what matters.</p>
          {prefs.order.map((key, index) => (
            <div className="widget-setting" key={key}>
              <GripVertical size={15} />
              <span>{widgetNames[key]}</span>
              <IconButton
                icon={ArrowUp}
                label={`Move ${widgetNames[key]} up`}
                onClick={() => {
                  if (index > 0) move(index, -1);
                }}
              />
              <IconButton
                icon={ArrowDown}
                label={`Move ${widgetNames[key]} down`}
                onClick={() => {
                  if (index < prefs.order.length - 1) move(index, 1);
                }}
              />
              <IconButton
                icon={prefs.hidden.includes(key) ? EyeOff : Eye}
                label={`${prefs.hidden.includes(key) ? "Show" : "Hide"} ${widgetNames[key]}`}
                className={!prefs.hidden.includes(key) ? "active" : ""}
                onClick={() =>
                  update(
                    "hidden",
                    prefs.hidden.includes(key)
                      ? prefs.hidden.filter((k) => k !== key)
                      : [...prefs.hidden, key],
                  )
                }
              />
            </div>
          ))}
        </Panel>
        <Panel title="Keep it close" icon={Pin} className="settings-panel">
          <p className="card-subtitle">Pin your favorite workspaces to the sidebar.</p>
          {navPages
            .filter((p) => p !== "My Universe")
            .map((page) => (
              <button
                key={page}
                className="pin-setting"
                onClick={() =>
                  update(
                    "pinned",
                    prefs.pinned.includes(page)
                      ? prefs.pinned.filter((x) => x !== page)
                      : [...prefs.pinned, page],
                  )
                }
              >
                <span>{page}</span>
                <Pin size={15} className={prefs.pinned.includes(page) ? "active" : ""} />
              </button>
            ))}
        </Panel>
        <div className="quiet-card">
          <Sparkles size={25} />
          <h3>A personal OS, not another feed.</h3>
          <p>
            No algorithms. No noise.
            <br />
            Just a little room to be you.
          </p>
          <Badge color="muted">{PRODUCT_NAME} · PROTOTYPE 1.0</Badge>
        </div>
      </div>
    </div>
  );
}
