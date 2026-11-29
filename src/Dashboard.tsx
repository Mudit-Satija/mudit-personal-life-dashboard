import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Plus,
  Check,
  Flame,
  CircleCheck,
  Code2,
  Layers,
  Zap,
  Target,
  MoreHorizontal,
  Pin,
  Lightbulb,
  FileText,
  ArrowUp,
  Play,
  Clock3,
  Sparkles,
  CalendarDays,
  BookOpen,
  Film,
  Quote,
  Coffee,
  ChevronRight,
  Activity,
} from "lucide-react";
import { useOS, uid } from "./store";
import { Panel, Badge, Progress, ProjectIcon } from "./components";
import { localDay, scheduledDate, projectProgress, habitStreak, PRODUCT_NAME, PRODUCT_TAGLINE, type Page } from "./data";

export type Actions = {
  navigate: (page: Page) => void;
  capture: (type?: "Note" | "Idea" | "Task" | "Project") => void;
  openNote: (id: string) => void;
  openProject: (id: string) => void;
  focus: () => void;
  openLife: (id: string) => void;
  openTask: (id: string) => void;
  openCodingJournal: () => void;
};

export default function Dashboard({ actions }: { actions: Actions }) {
  const { tasks, toggleTask, notes, projects, prefs, setNotes, notify, life, journal, habits } = useOS();
  const [captureText, setCaptureText] = useState("");
  const [captureType, setCaptureType] = useState("Thought");
  const todayTasks = tasks.filter((t) => scheduledDate(t.day) === localDay());
  const done = todayTasks.filter((t) => t.done).length;
  const daily = Math.round((done / Math.max(todayTasks.length, 1)) * 100);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const saveCapture = () => {
    if (!captureText.trim()) return;
    setNotes((prev) => [
      {
        id: uid(),
        title: captureText.trim().split("\n")[0].slice(0, 90),
        content: captureText.trim(),
        tag: captureType === "Idea" ? "Ideas" : captureType === "Link" ? "Links" : "Thoughts",
        pinned: false,
        updated: new Date().toISOString(),
      },
      ...prev,
    ]);
    setCaptureText("");
    notify("Captured. A little more space in your mind.");
  };
  const widgets: Record<string, React.ReactNode> = {
    today: (
      <Panel
        title="Today’s plan"
        icon={CircleCheck}
        action="Open planner"
        onAction={() => actions.navigate("Daily Planner")}
        className="today-panel"
        eyebrow={`${done}/${todayTasks.length}`}
      >
        <div className="card-subtitle">Small wins move you forward.</div>
        <div className="dashboard-tasks">
          {[...todayTasks.filter((t) => !t.done), ...todayTasks.filter((t) => t.done)]
            .slice(0, 4)
            .map((t) => (
              <div className={`task-row ${t.done ? "is-done" : ""}`} key={t.id}>
                <button
                  className={`check-box ${t.done ? "checked" : ""}`}
                  aria-label={`${t.done ? "Uncomplete" : "Complete"} ${t.title}`}
                  onClick={() => toggleTask(t.id)}
                >
                  {t.done && <Check size={11} />}
                </button>
                <button className="task-info" onClick={() => actions.openTask(t.id)}>
                  <span>{t.title}</span>
                  <small>
                    <i
                      className={`dot ${t.category === "Personal" ? "cyan" : t.category === "Code Arena" ? "orange" : "violet"}`}
                    />
                    {t.category}
                  </small>
                </button>
                {!t.done && (
                  <span
                    title={`${t.priority} priority`}
                    className={`priority-bars ${t.priority.toLowerCase()}`}
                  >
                    <i />
                    <i />
                    <i />
                  </span>
                )}
              </div>
            ))}
        </div>
        <button className="add-inline" onClick={() => actions.capture("Task")}>
          <Plus size={15} />
          Add a task<span>N</span>
        </button>
      </Panel>
    ),
    coding: (
      <Panel
        title="Code Arena"
        icon={Code2}
        action="Enter arena"
        onAction={() => actions.navigate("Code Arena")}
        className="coding-panel"
      >
        <div className="coding-snapshot">
          <div className="coding-circle">
            <svg viewBox="0 0 110 110" aria-hidden="true">
              <circle cx="55" cy="55" r="47" fill="none" stroke="#282735" strokeWidth="6" />
            </svg>
            <div><strong>{journal.length}</strong><span>journal entries</span></div>
          </div>
          <div className="difficulty-stats">
            {["Easy", "Medium", "Hard"].map((level) => (
              <div key={level}><i className="dot violet" /><span>{level}</span><strong>{journal.filter((entry) => entry.difficulty === level).length}</strong></div>
            ))}
            <div className="streak-mini">{journal.filter((entry) => entry.revise).length} marked for revision</div>
          </div>
        </div>
        <p className="module-footnote">{journal.length ? "Counts from your coding journal. Platform statistics are not connected." : "Add a coding journal entry in Code Arena. Platform statistics are not connected."}</p>
      </Panel>
    ),
    capture: (
      <Panel title="Quick capture" icon={Zap} className="capture-panel">
        <span className="capture-caption">Free your mind. Keep the thought.</span>
        <div className="capture-composer">
          <textarea
            value={captureText}
            onChange={(e) => setCaptureText(e.target.value)}
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key === "Enter") saveCapture();
            }}
            placeholder={"An idea, a thought, a little\nsomething for later…"}
            aria-label="Quick capture a thought"
          />
          <div className="composer-bottom">
            <span>
              <span className="tiny-status" />
              Only you. Always.
            </span>
            <button
              aria-label="Save thought"
              className="capture-send"
              disabled={!captureText.trim()}
              onClick={saveCapture}
            >
              <ArrowUp size={18} />
            </button>
          </div>
        </div>
        <div className="capture-options">
          {[
            { label: "Thought", icon: FileText },
            { label: "Idea", icon: Lightbulb },
            { label: "Link", icon: ArrowUpRight },
          ].map(({ label, icon: Icon }) => (
            <button
              key={label}
              className={captureType === label ? "selected" : ""}
              onClick={() => setCaptureType(label)}
            >
              <Icon size={13} />
              {label}
            </button>
          ))}
          <kbd>⌘ ↵</kbd>
        </div>
        <p className="capture-footnote">
          <Sparkles size={12} />
          Find it later in your Second Brain.
        </p>
      </Panel>
    ),
    projects: (
      <Panel
        title="In the making"
        icon={Layers}
        action="Project Lab"
        onAction={() => actions.navigate("Project Lab")}
        className="projects-panel"
      >
        <div className="card-subtitle">From a spark to something real.</div>
        <div className="dashboard-projects">
          {projects
            .filter((p) => p.status !== "Archived")
            .slice(0, 3)
            .map((p) => (
              <button
                className="dashboard-project"
                key={p.id}
                onClick={() => actions.openProject(p.id)}
              >
                <div className="project-top">
                  <ProjectIcon type={p.icon} color={p.color} small />
                  <span className="project-name">{p.title}</span>
                  <Badge color={p.status === "Building" ? "violet" : "muted"}>{p.status}</Badge>
                  <ChevronRight size={14} />
                </div>
                <p>{p.next}</p>
                <div className="project-progress">
                  <Progress
                    value={projectProgress(tasks, p.id) ?? 0}
                    color={
                      p.color === "cyan"
                        ? "#7bbfc3"
                        : p.color === "orange"
                          ? "#d49c74"
                          : "var(--accent)"
                    }
                  />
                  <span>{projectProgress(tasks, p.id) === null ? "No linked tasks" : `${projectProgress(tasks, p.id)}%`}</span>
                </div>
              </button>
            ))}
        </div>
      </Panel>
    ),
    brain: (
      <Panel
        title="From your Second Brain"
        icon={Lightbulb}
        action="All notes"
        onAction={() => actions.navigate("Second Brain")}
        className="brain-panel"
      >
        <div className="card-subtitle">Good thoughts deserve a place to stay.</div>
        <div className="dashboard-notes">
          {notes
            .filter((n) => !n.archived)
            .slice(0, 3)
            .map((n) => (
              <button className="note-preview" key={n.id} onClick={() => actions.openNote(n.id)}>
                <div className={`note-preview-icon ${n.tag === "Ideas" ? "orange" : "violet"}`}>
                  {n.tag === "Ideas" ? <Lightbulb size={16} /> : <FileText size={16} />}
                </div>
                <div>
                  <h3>{n.title}</h3>
                  <p>
                    <span>{n.tag}</span>
                    <i />
                    {new Date(n.updated).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                  </p>
                </div>
                {n.pinned ? <Pin size={12} /> : <ArrowUpRight size={13} />}
              </button>
            ))}
        </div>
        <button className="add-inline" onClick={() => actions.capture("Note")}>
          <Plus size={15} />A new thought starts here
        </button>
      </Panel>
    ),
    life: (
      <Panel
        title="Life, lately"
        icon={Coffee}
        action="Life Hub"
        onAction={() => actions.navigate("Life Hub")}
        className="life-panel"
      >
        <div className="card-subtitle">There’s a world beyond the screen.</div>
        {life
          .filter((l) => ["Watching", "Reading"].includes(l.type) && l.status !== "Completed")
          .slice(0, 2)
          .map((l) => (
            <button className="life-preview" key={l.id} onClick={() => actions.openLife(l.id)}>
              <div className={`mini-cover ${l.type === "Watching" ? "severance" : "atomic"}`}>
                {l.type === "Watching" ? (
                  <>
                    <span>LUMON</span>
                    <div className="cover-corridor" />
                    <strong>SEVERANCE</strong>
                  </>
                ) : (
                  <>
                    <span>JAMES CLEAR</span>
                    <strong>
                      ATOMIC
                      <br />
                      HABITS
                    </strong>
                    <i />
                  </>
                )}
              </div>
              <div>
                <span className="life-type">
                  {l.type === "Watching" ? <Film size={11} /> : <BookOpen size={11} />}
                  {l.type === "Watching" ? "CURRENTLY WATCHING" : "ON MY NIGHTSTAND"}
                </span>
                <h3>{l.title}</h3>
                <p>{l.subtitle}</p>
                <Progress
                  value={(l.progress / l.target) * 100}
                  color={l.type === "Watching" ? "#72bdb0" : "#c8ac83"}
                />
              </div>
            </button>
          ))}
      </Panel>
    ),
  };
  return (
    <>
      <div className="welcome-grid">
        <section className="welcome-card">
          <div className="welcome-content">
            <div className="eyebrow">
              <span className="tiny-status" />
              {PRODUCT_NAME} / A LITTLE SPACE TO BE YOU
            </div>
            <h2>
              {greeting}, Mudit<span>.</span>
            </h2>
            <p>{prefs.quote}</p>
            <div className="welcome-focus">
              <span className="focus-icon">
                <Target size={17} />
              </span>
              <div>
                <small>TODAY’S NORTH STAR</small>
                <strong>{prefs.focus}</strong>
              </div>
              <button onClick={actions.focus}>
                <Play size={12} fill="currentColor" />
                Let’s focus
                <ArrowUpRight size={13} />
              </button>
            </div>
          </div>
          <div className="orbital-art" aria-hidden="true">
            <div className="orbital-glow" />
            <div className="orbit o1" />
            <div className="orbit o2" />
            <div className="orbit o3" />
            <div className="orbit o4" />
            <div className="orbit o5" />
            <div className="orbit-core" />
            <div className="orbit-star star1" />
            <div className="orbit-star star2" />
            <span className="orbit-plus">+</span>
          </div>
        </section>
        <section className="pulse-card">
          <div className="pulse-heading">
            <span>
              <span className="tiny-status" />
              YOUR DAILY PULSE
            </span>
            <Badge color="green">On your way</Badge>
          </div>
          <div className="pulse-main">
            <div>
              <strong>
                A little better,
                <br />
                every day.
              </strong>
              <span>
                {done} of {todayTasks.length} tasks complete
              </span>
            </div>
            <div
              className="daily-ring"
              style={{ background: `conic-gradient(var(--accent) ${daily}%, #292634 ${daily}%)` }}
            >
              <div>
                <strong>
                  {daily}
                  <small>%</small>
                </strong>
              </div>
            </div>
          </div>
          <div className="pulse-bottom">
            <span>
              <Flame size={14} className="orange-text" />
              <strong>{habitStreak(habits, "code")}</strong> day coding habit streak
            </span>
            <span>
              You’ve got this.
              <Sparkles size={12} />
            </span>
          </div>
        </section>
      </div>
      <div className="stat-strip">
        {[
          {
            label: "Tasks for today",
            value: `${todayTasks.filter((t) => !t.done).length}`,
            sub: "let’s make it happen",
            icon: CircleCheck,
            color: "violet",
            go: "Daily Planner",
          },
          {
            label: "Active projects",
            value: projects.filter((p) => ["Planning", "Building", "Testing"].includes(p.status))
              .length,
            sub: "ideas taking shape",
            icon: Layers,
            color: "cyan",
            go: "Project Lab",
          },
          {
            label: "Thoughts collected",
            value: notes.filter((n) => !n.archived).length,
            sub: "nothing gets lost",
            icon: Lightbulb,
            color: "orange",
            go: "Second Brain",
          },
          {
            label: "Time to make space",
            value: "25",
            sub: "minutes of deep focus",
            icon: Clock3,
            color: "pink",
            go: "",
          },
        ].map((s) => (
          <button
            className="stat-item"
            key={s.label}
            onClick={() => (s.go ? actions.navigate(s.go as Page) : actions.focus())}
          >
            <span className={`stat-icon ${s.color}`}>
              <s.icon size={19} strokeWidth={1.5} />
            </span>
            <div>
              <span className="stat-label">{s.label}</span>
              <div>
                <strong>{s.value}</strong>
                <span>{s.sub}</span>
              </div>
            </div>
            <ArrowUpRight className="stat-arrow" size={14} />
          </button>
        ))}
      </div>
      <div className="dashboard-grid">
        {prefs.order
          .filter((key) => !prefs.hidden.includes(key))
          .map((key) => (
            <div className={`widget widget-${key}`} key={key}>
              {widgets[key]}
            </div>
          ))}
      </div>
      <div className="dashboard-footer">
        <span>
          <span className="tiny-status" />
          Sample workspace · Everything in its own little orbit.
        </span>
        <span>
          {PRODUCT_TAGLINE}
          <span className="footer-star">
            <Sparkles size={12} />
          </span>
        </span>
      </div>
    </>
  );
}
