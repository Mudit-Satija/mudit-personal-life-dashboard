import { useState, useEffect, useRef, type FormEvent } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Plus,
  Check,
  Search,
  Command,
  FileText,
  Lightbulb,
  CircleCheck,
  Layers,
  Pin,
  Archive,
  Eye,
  Pencil,
  Play,
  Pause,
  RotateCcw,
  ExternalLink,
  Flame,
  Sparkles,
  Code2,
  BookOpen,
  Settings,
  LayoutDashboard,
  CalendarDays,
  Coffee,
} from "lucide-react";
import { useOS, uid } from "./store";
import { Modal, Badge, Progress, ProjectIcon, IconButton } from "./components";
import {
  navPages,
  PRODUCT_NAME,
  localDay,
  scheduledDate,
  projectProgress,
  type Note,
  type Project,
  type LifeItem,
  type Page,
  type Task,
} from "./data";
import type { Actions } from "./Dashboard";

export function CaptureDialog({ initial, onClose }: { initial: string; onClose: () => void }) {
  const { setTasks, setNotes, setProjects, projects, notify } = useOS();
  const [type, setType] = useState(initial);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState(
    initial === "Task" ? "Personal" : initial === "Idea" ? "Ideas" : "Thoughts",
  );
  const [day, setDay] = useState("Today");
  const [dueDate, setDueDate] = useState(localDay());
  const [status, setStatus] = useState("Idea");
  const [priority, setPriority] = useState<"High" | "Medium" | "Low">("Medium");
  const [project, setProject] = useState("");
  const save = (e?: FormEvent) => {
    e?.preventDefault();
    if (!title.trim()) return;
    if (type === "Task")
      setTasks((prev) => [
        {
          id: uid(),
          title: title.trim(),
          category,
          priority,
          day: day === "Specific date" ? dueDate : scheduledDate(day),
          done: false,
          notes: content,
          project: project || undefined,
        },
        ...prev,
      ]);
    else if (type === "Project")
      setProjects((prev) => [
        ...prev,
        {
          id: uid(),
          title: title.trim(),
          description: content,
          status,
          priority,
          progress: 0,
          stack: [],
          color: "violet",
          icon: "orbit",
          next: "Define the first milestone",
          repo: "",
          url: "",
          started: new Date().toISOString().slice(0, 10),
          notes: "",
        },
      ]);
    else
      setNotes((prev) => [
        {
          id: uid(),
          title: title.trim(),
          content,
          tag: category,
          pinned: false,
          project: project || undefined,
          updated: new Date().toISOString(),
        },
        ...prev,
      ]);
    notify(`${type} saved to your universe.`);
    onClose();
  };
  return (
    <Modal
      title="A little space for something new."
      subtitle="Get it out of your head and into your universe."
      onClose={onClose}
    >
      <form
        onSubmit={save}
        onKeyDown={(e) => {
          if ((e.ctrlKey || e.metaKey) && e.key === "Enter") save(e);
        }}
      >
        <div className="capture-type-tabs">
          {[
            { name: "Note", icon: FileText },
            { name: "Idea", icon: Lightbulb },
            { name: "Task", icon: CircleCheck },
            { name: "Project", icon: Layers },
          ].map((t) => (
            <button
              type="button"
              key={t.name}
              className={type === t.name ? "active" : ""}
              onClick={() => {
                setType(t.name);
                setCategory(
                  t.name === "Task" ? "Personal" : t.name === "Idea" ? "Ideas" : "Thoughts",
                );
              }}
            >
              <t.icon size={15} />
              {t.name}
            </button>
          ))}
        </div>
        <label>
          Give it a name
          <input
            autoFocus
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={type === "Task" ? "What needs doing?" : "What’s on your mind?"}
          />
        </label>
        <label>
          {type === "Task" ? "Related notes" : "Make room for the details"}
          <textarea
            rows={5}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Start anywhere. Markdown is welcome."
          />
        </label>
        <div className="form-grid">
          {type !== "Project" && (
            <label>
              {type === "Task" ? "Category" : "Collection"}
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                {(type === "Task"
                  ? ["Personal", "Project Lab", "Code Arena", "Learning"]
                  : ["Thoughts", "Ideas", "Learning", "Reflections", "Projects", "Links"]
                ).map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
          )}
          {type === "Task" ? (
            <label>
              Schedule
              <select value={day} onChange={(e) => setDay(e.target.value)}>
                {["Today", "Tomorrow", "Upcoming", "Specific date"].map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </label>
          ) : type !== "Project" ? (
            <label>
              Connect to a project
              <select value={project} onChange={(e) => setProject(e.target.value)}>
                <option value="">No project</option>
                {projects.map((p) => (
                  <option value={p.id} key={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <label>
              Project status
              <select value={status} onChange={(e) => setStatus(e.target.value)}>
                {["Idea", "Planning", "Building", "Testing", "Shipped", "Archived"].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
          )}
          {type === "Task" && day === "Specific date" && (
            <label>
              Due date
              <input
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </label>
          )}
          {["Task", "Project"].includes(type) && (
            <label>
              Priority
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as typeof priority)}
              >
                {["High", "Medium", "Low"].map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </label>
          )}
          {type === "Task" && (
            <label>
              Related project
              <select value={project} onChange={(e) => setProject(e.target.value)}>
                <option value="">No project</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
        <div className="modal-footer">
          <span>Private. Saved in this browser.</span>
          <button className="primary-btn" type="submit">
            Save {type.toLowerCase()}
            <ArrowRight size={15} />
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function NoteDialog({
  note,
  onClose,
  openRelated,
}: {
  note: Note;
  onClose: () => void;
  openRelated: (id: string) => void;
}) {
  const { setNotes, notes, projects, notify } = useOS();
  const [draft, setDraft] = useState(note);
  const [preview, setPreview] = useState(false);
  const lastSaved = useRef(JSON.stringify(note));
  const commit = (value: Note) => {
    if (JSON.stringify(value) === lastSaved.current) return;
    const updated = { ...value, updated: new Date().toISOString() };
    lastSaved.current = JSON.stringify(value);
    setNotes((prev) => prev.map((n) => (n.id === note.id ? updated : n)));
  };
  useEffect(() => {
    const timer = setTimeout(() => commit(draft), 600);
    return () => clearTimeout(timer);
  }, [draft]);
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (JSON.stringify(draft) !== lastSaved.current) {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [draft]);
  const close = () => {
    commit(draft);
    onClose();
  };
  const save = () => {
    commit(draft);
    notify("Note updated.");
    onClose();
  };
  const archive = () => {
    setNotes((prev) =>
      prev.map((n) => (n.id === note.id ? { ...draft, archived: !draft.archived } : n)),
    );
    notify(draft.archived ? "Note restored." : "Note moved to archive.");
    onClose();
  };
  return (
    <Modal
      title="Your Second Brain"
      subtitle="A quiet place for your thoughts."
      onClose={close}
      wide
    >
      <div className="editor-tools">
        <Badge>{draft.tag}</Badge>
        <span className="editor-date">Edited {new Date(draft.updated).toLocaleDateString()}</span>
        <div className="spacer" />
        <IconButton
          icon={draft.pinned ? Pin : Pin}
          label={draft.pinned ? "Unpin note" : "Pin note"}
          className={draft.pinned ? "active" : ""}
          onClick={() => setDraft({ ...draft, pinned: !draft.pinned })}
        />
        <IconButton
          icon={Archive}
          label={draft.archived ? "Restore note" : "Archive note"}
          onClick={archive}
        />
        <IconButton
          icon={preview ? Pencil : Eye}
          label={preview ? "Edit markdown" : "Preview markdown"}
          onClick={() => setPreview(!preview)}
        />
      </div>
      <input
        className="note-title-input"
        aria-label="Note title"
        value={draft.title}
        onChange={(e) => setDraft({ ...draft, title: e.target.value })}
      />
      {preview ? (
        <div className="markdown-preview">
          {draft.content
            .split("\n")
            .map((line, i) =>
              line.startsWith("## ") ? (
                <h3 key={i}>{line.slice(3)}</h3>
              ) : line.startsWith("# ") ? (
                <h2 key={i}>{line.slice(2)}</h2>
              ) : line.startsWith("- ") ? (
                <p key={i}>• {line.slice(2)}</p>
              ) : (
                <p key={i}>{line || "\u00a0"}</p>
              ),
            )}
        </div>
      ) : (
        <textarea
          className="note-editor"
          aria-label="Note content"
          value={draft.content}
          onChange={(e) => setDraft({ ...draft, content: e.target.value })}
          onKeyDown={(e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === "Enter") save();
          }}
          placeholder="Let your thoughts find their shape…"
        />
      )}
      <div className="form-grid">
        <label>
          Collection
          <input value={draft.tag} onChange={(e) => setDraft({ ...draft, tag: e.target.value })} />
        </label>
        <label>
          Connected project
          <select
            value={draft.project || ""}
            onChange={(e) => setDraft({ ...draft, project: e.target.value || undefined })}
          >
            <option value="">No project</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
        </label>
      </div>
      {notes.filter(
        (n) =>
          n.id !== note.id &&
          !n.archived &&
          (n.tag === draft.tag || (draft.project && n.project === draft.project)),
      ).length > 0 && (
        <div className="related-notes">
          <span>CONNECTED THOUGHTS</span>
          {notes
            .filter(
              (n) =>
                n.id !== note.id &&
                !n.archived &&
                (n.tag === draft.tag || (draft.project && n.project === draft.project)),
            )
            .map((n) => (
              <button
                key={n.id}
                onClick={() => {
                  setNotes((prev) =>
                    prev.map((x) =>
                      x.id === note.id ? { ...draft, updated: new Date().toISOString() } : x,
                    ),
                  );
                  openRelated(n.id);
                }}
              >
                <FileText size={13} />
                {n.title}
                <ArrowUpRight size={12} />
              </button>
            ))}
        </div>
      )}
      <div className="modal-footer">
        <span>{draft.content.split(/\s+/).filter(Boolean).length} words · Saves as you edit on this device</span>
        <button className="primary-btn" onClick={save}>
          Save changes
          <Check size={15} />
        </button>
      </div>
    </Modal>
  );
}

export function ProjectDialog({ project, onClose }: { project: Project; onClose: () => void }) {
  const { setProjects, tasks, toggleTask, setTasks, notify, notes } = useOS();
  const [draft, setDraft] = useState(project);
  const [tab, setTab] = useState("Overview");
  const [taskTitle, setTaskTitle] = useState("");
  const related = tasks.filter((t) => t.project === project.id);
  const save = (e: FormEvent) => {
    e.preventDefault();
    setProjects((prev) => prev.map((p) => (p.id === project.id ? draft : p)));
    notify("Project updated. Keep building.");
    onClose();
  };
  return (
    <Modal
      title="Inside the Project Lab"
      subtitle="An idea, becoming something real."
      onClose={onClose}
      wide
    >
      <div className="project-detail-hero">
        <ProjectIcon type={project.icon} color={project.color} />
        <div>
          <h2>{project.title}</h2>
          <p>{project.stack.join(" · ") || "A fresh start"}</p>
        </div>
        <Badge>{draft.status}</Badge>
      </div>
      <div className="tabs">
        {["Overview", "Tasks", "Development notes"].map((t) => (
          <button key={t} className={tab === t ? "active" : ""} onClick={() => setTab(t)}>
            {t}
            {t === "Tasks" && <span>{related.length}</span>}
          </button>
        ))}
      </div>
      <form onSubmit={save}>
        {tab === "Overview" && (
          <>
            <label>
              Project name
              <input
                value={draft.title}
                required
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              />
            </label>
            <label>
              Description
              <textarea
                rows={2}
                value={draft.description}
                onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              />
            </label>
            <div className="form-grid">
              <label>
                Status
                <select
                  value={draft.status}
                  onChange={(e) => setDraft({ ...draft, status: e.target.value })}
                >
                  {["Idea", "Planning", "Building", "Testing", "Shipped", "Archived"].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
              <label>
                Priority
                <select
                  value={draft.priority}
                  onChange={(e) => setDraft({ ...draft, priority: e.target.value })}
                >
                  {["High", "Medium", "Low"].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
              <label>
                Progress · {projectProgress(tasks, project.id) === null ? "Add linked tasks to track progress" : `${projectProgress(tasks, project.id)}% of linked tasks complete`}
                <Progress value={projectProgress(tasks, project.id) ?? 0} />
              </label>
              <label>
                Started
                <input
                  type="date"
                  value={draft.started}
                  onChange={(e) => setDraft({ ...draft, started: e.target.value })}
                />
              </label>
            </div>
            <label>
              Current milestone / next action
              <input
                value={draft.next}
                onChange={(e) => setDraft({ ...draft, next: e.target.value })}
              />
            </label>
            <label>
              Tech stack (comma separated)
              <input
                value={draft.stack.join(", ")}
                onChange={(e) =>
                  setDraft({ ...draft, stack: e.target.value.split(",").map((x) => x.trim()) })
                }
              />
            </label>
            <div className="form-grid">
              <label>
                GitHub repository
                <input
                  type="url"
                  value={draft.repo}
                  placeholder="https://github.com/you/project"
                  onChange={(e) => setDraft({ ...draft, repo: e.target.value })}
                />
              </label>
              <label>
                Live deployment
                <input
                  type="url"
                  value={draft.url}
                  placeholder="https://your-project.app"
                  onChange={(e) => setDraft({ ...draft, url: e.target.value })}
                />
              </label>
            </div>
          </>
        )}
        {tab === "Tasks" && (
          <div className="project-task-list">
            {related.map((t) => (
              <div key={t.id} className={`task-row ${t.done ? "is-done" : ""}`}>
                <button
                  type="button"
                  aria-label={`Toggle ${t.title}`}
                  className={`check-box ${t.done ? "checked" : ""}`}
                  onClick={() => toggleTask(t.id)}
                >
                  {t.done && <Check size={12} />}
                </button>
                <div className="task-info">
                  <span>{t.title}</span>
                  <small>
                    {t.day} · {t.priority} priority
                  </small>
                </div>
              </div>
            ))}
            {!related.length && (
              <p className="muted py-6">Every project starts with one small step.</p>
            )}
            <div className="inline-input">
              <input
                placeholder="Add the next small step…"
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
              />
              <button
                type="button"
                className="primary-btn"
                disabled={!taskTitle.trim()}
                onClick={() => {
                  setTasks((prev) => [
                    ...prev,
                    {
                      id: uid(),
                      title: taskTitle.trim(),
                      day: localDay(),
                      done: false,
                      category: "Project Lab",
                      priority: "Medium",
                      project: project.id,
                    },
                  ]);
                  setTaskTitle("");
                }}
              >
                <Plus size={16} />
                Add task
              </button>
            </div>
          </div>
        )}
        {tab === "Development notes" && (
          <>
            <label>
              Milestones, resources, bugs & blockers
              <textarea
                rows={13}
                value={draft.notes}
                onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
                placeholder="## Milestones\n## Resources\n## Bugs & blockers"
              />
            </label>
            {notes
              .filter((n) => n.project === project.id && !n.archived)
              .map((n) => (
                <div className="linked-note" key={n.id}>
                  <FileText size={14} />
                  {n.title}
                  <Badge>{n.tag}</Badge>
                </div>
              ))}
          </>
        )}
        <div className="modal-footer">
          <span>
            {related.filter((t) => t.done).length} / {related.length} linked tasks complete
          </span>
          <button className="primary-btn" type="submit">
            Save project
            <Check size={15} />
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function LifeDialog({ item, onClose }: { item?: LifeItem; onClose: () => void }) {
  const { setLife, notify } = useOS();
  const [draft, setDraft] = useState<LifeItem>(
    item || {
      id: uid(),
      title: "",
      subtitle: "",
      type: "Watching",
      progress: 0,
      target: 10,
      unit: "episodes",
      status: "Want to start",
      rating: 0,
      notes: "",
    },
  );
  return (
    <Modal
      title={item ? "A little part of your life." : "Make room for something good."}
      onClose={onClose}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setLife((prev) =>
            item ? prev.map((l) => (l.id === item.id ? draft : l)) : [...prev, draft],
          );
          notify("Life Hub updated.");
          onClose();
        }}
      >
        <label>
          Title
          <input
            required
            value={draft.title}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          />
        </label>
        <div className="form-grid">
          <label>
            Section
            <select
              value={draft.type}
              onChange={(e) => setDraft({ ...draft, type: e.target.value as LifeItem["type"] })}
            >
              {["Watching", "Reading", "Goal", "Collection"].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label>
            Status
            <select
              value={draft.status}
              onChange={(e) => setDraft({ ...draft, status: e.target.value })}
            >
              {["Want to start", "In progress", "Completed", "Saved"].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
        </div>
        <label>
          Author, episode, or a little context
          <input
            value={draft.subtitle}
            onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })}
          />
        </label>
        <div className="form-grid">
          <label>
            Progress
            <input
              type="number"
              min="0"
              value={draft.progress}
              onChange={(e) => setDraft({ ...draft, progress: +e.target.value })}
            />
          </label>
          <label>
            Target
            <input
              type="number"
              min="1"
              required
              value={draft.target}
              onChange={(e) => setDraft({ ...draft, target: Math.max(1, +e.target.value) })}
            />
          </label>
          <label>
            Unit
            <input
              value={draft.unit}
              onChange={(e) => setDraft({ ...draft, unit: e.target.value })}
            />
          </label>
          <label>
            Personal rating
            <select
              value={draft.rating}
              onChange={(e) => setDraft({ ...draft, rating: +e.target.value })}
            >
              <option value="0">Not rated</option>
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {n} / 5
                </option>
              ))}
            </select>
          </label>
        </div>
        <label>
          Notes & reflections
          <textarea
            rows={3}
            value={draft.notes}
            onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
          />
        </label>
        <label>
          Related link
          <input
            type="url"
            value={draft.url || ""}
            placeholder="https://"
            onChange={(e) => setDraft({ ...draft, url: e.target.value })}
          />
        </label>
        <div className="modal-footer">
          <span>Make this space your own.</span>
          <button type="submit" className="primary-btn">
            Save to Life Hub
            <Check size={15} />
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function TaskDialog({ task, onClose }: { task: Task; onClose: () => void }) {
  const { setTasks, projects, notify } = useOS();
  const [draft, setDraft] = useState(task);
  return (
    <Modal title="One thing at a time." onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...draft, day: scheduledDate(draft.day) } : t)));
          notify("Task updated.");
          onClose();
        }}
      >
        <label>
          Task
          <input
            required
            value={draft.title}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          />
        </label>
        <div className="form-grid">
          <label>
            When
            <select value={draft.day} onChange={(e) => setDraft({ ...draft, day: e.target.value })}>
              {!["Today", "Tomorrow", "Upcoming"].includes(draft.day) && (
                <option value={draft.day}>{draft.day}</option>
              )}
              {["Today", "Tomorrow", "Upcoming"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label>
            Specific due date
            <input
              type="date"
              value={/^\d{4}-/.test(draft.day) ? draft.day : ""}
              onChange={(e) => {
                if (e.target.value) setDraft({ ...draft, day: e.target.value });
              }}
            />
          </label>
          <label>
            Priority
            <select
              value={draft.priority}
              onChange={(e) => setDraft({ ...draft, priority: e.target.value as Task["priority"] })}
            >
              {["High", "Medium", "Low"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label>
            Category
            <input
              value={draft.category}
              onChange={(e) => setDraft({ ...draft, category: e.target.value })}
            />
          </label>
          <label>
            Related project
            <select
              value={draft.project || ""}
              onChange={(e) => setDraft({ ...draft, project: e.target.value || undefined })}
            >
              <option value="">None</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label>
          Related notes
          <textarea
            rows={5}
            value={draft.notes || ""}
            onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
          />
        </label>
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={!!draft.recurring}
            onChange={(e) => setDraft({ ...draft, recurring: e.target.checked })}
          />
          Recurring daily habit (prototype reminder)
        </label>
        <div className="modal-footer">
          <button
            type="button"
            className="danger-text"
            onClick={() => {
              setTasks((prev) => prev.filter((t) => t.id !== task.id));
              onClose();
              notify("Task removed.");
            }}
          >
            Delete task
          </button>
          <button className="primary-btn">
            Save task
            <Check size={14} />
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function FocusDialog({ onClose }: { onClose: () => void }) {
  const { tasks, toggleTask, prefs, notify } = useOS();
  const [taskId, setTaskId] = useState(tasks.find((t) => !t.done && scheduledDate(t.day) === localDay())?.id || "");
  const [seconds, setSeconds] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const task = tasks.find((t) => t.id === taskId);
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [running]);
  useEffect(() => {
    if (seconds === 0) {
      setRunning(false);
      notify("Focus session complete. Take a breath — you earned it.");
    }
  }, [seconds, notify]);
  return (
    <Modal
      title="A little less noise."
      subtitle="Just you, and the next meaningful thing."
      onClose={onClose}
    >
      <div className="focus-mode">
        <div className="focus-orbit">
          <span />
          <span />
          <span />
          <TargetIcon />
        </div>
        <Badge>DEEP FOCUS</Badge>
        <h3>{task?.title || prefs.focus}</h3>
        <div className="focus-timer">
          {String(Math.floor(seconds / 60)).padStart(2, "0")}
          <span>:</span>
          {String(seconds % 60).padStart(2, "0")}
        </div>
        <p>
          {running
            ? "You don’t have to do it all. Just this."
            : "Give your attention somewhere to land."}
        </p>
        <div className="focus-controls">
          <IconButton
            icon={RotateCcw}
            label="Reset timer"
            onClick={() => {
              setSeconds(1500);
              setRunning(false);
            }}
          />
          <button className="primary-btn" onClick={() => setRunning(!running)}>
            {running ? <Pause size={16} /> : <Play size={16} />}
            {running ? "Pause session" : "Start focusing"}
          </button>
          {task && (
            <IconButton
              icon={Check}
              label="Complete current task"
              onClick={() => {
                if (!task.done) toggleTask(task.id);
                setRunning(false);
                notify("One more small win. Task complete.");
                onClose();
              }}
            />
          )}
        </div>
      </div>
      <label>
        Today’s focus
        <select value={taskId} onChange={(e) => setTaskId(e.target.value)}>
          <option value="">My north star</option>
          {tasks
            .filter((t) => !t.done)
            .map((t) => (
              <option value={t.id} key={t.id}>
                {t.title}
              </option>
            ))}
        </select>
      </label>
      {task?.notes && (
        <div className="focus-related">
          <FileText size={14} />
          <p>{task.notes}</p>
        </div>
      )}
    </Modal>
  );
}
function TargetIcon() {
  return <Sparkles size={26} strokeWidth={1.2} />;
}

const pageIcons = [LayoutDashboard, Code2, Lightbulb, Layers, CalendarDays, Coffee];
export function CommandDialog({ actions, onClose }: { actions: Actions; onClose: () => void }) {
  const { notes, tasks, projects, life, journal } = useOS();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const resultRef = useRef<HTMLDivElement>(null);
  const run = (fn: () => void) => {
    onClose();
    fn();
  };
  const commands = [
    ...navPages.map((page, i) => ({
      title: page,
      category: "Workspace",
      icon: pageIcons[i],
      action: () => actions.navigate(page),
    })),
    {
      title: "Create a note",
      category: "Quick actions",
      icon: FileText,
      action: () => actions.capture("Note"),
    },
    {
      title: "Capture an idea",
      category: "Quick actions",
      icon: Lightbulb,
      action: () => actions.capture("Idea"),
    },
    {
      title: "Add a task",
      category: "Quick actions",
      icon: CircleCheck,
      action: () => actions.capture("Task"),
    },
    {
      title: "Start a focus session",
      category: "Quick actions",
      icon: Play,
      action: actions.focus,
    },
    {
      title: "Personalize your universe",
      category: "Settings",
      icon: Settings,
      action: () => actions.navigate("Settings"),
    },
    ...notes
      .filter((n) => !n.archived)
      .map((n) => ({
        title: n.title,
        searchText: `${n.content} ${n.tag}`,
        category: "Notes",
        icon: FileText,
        action: () => actions.openNote(n.id),
      })),
    ...projects.map((p) => ({
      title: p.title,
      searchText: `${p.description} ${p.notes} ${p.stack.join(" ")}`,
      category: "Projects",
      icon: Layers,
      action: () => actions.openProject(p.id),
    })),
    ...tasks.map((t) => ({
        title: t.title,
        searchText: `${t.notes || ""} ${t.category}`,
        category: "Tasks",
        icon: CircleCheck,
        action: () => actions.openTask(t.id),
      })),
    ...life.map((l) => ({
      title: l.title,
      searchText: `${l.subtitle} ${l.notes} ${l.url || ""}`,
      category: l.type === "Collection" ? "Saved links" : "Life Hub",
      icon: BookOpen,
      action: () => actions.openLife(l.id),
    })),
    ...journal.map((entry) => ({
      title: entry.title,
      searchText: `${entry.topic} ${entry.learned} ${entry.mistakes} ${entry.link}`,
      category: "Coding journal",
      icon: Code2,
      action: actions.openCodingJournal,
    })),
    {
      title: "Open LeetCode",
      category: "Coding platforms",
      icon: Code2,
      action: () => {
        window.open("https://leetcode.com/", "_blank", "noopener,noreferrer");
      },
    },
    {
      title: "Open Codeforces",
      category: "Coding platforms",
      icon: Code2,
      action: () => {
        window.open("https://codeforces.com/", "_blank", "noopener,noreferrer");
      },
    },
  ];
  const results = commands
    .filter((c) => `${c.title} ${c.category} ${"searchText" in c ? c.searchText : ""}`.toLowerCase().includes(query.trim().toLowerCase()))
    .slice(0, 16);
  useEffect(() => {
    resultRef.current
      ?.querySelector(`[data-result="${selected}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [selected]);
  return (
    <Modal title="Your universe, one command away." onClose={onClose}>
      <div className="command-search">
        <Search size={21} />
        <input
          aria-label="Search your universe"
          placeholder="Where would you like to go?"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setSelected(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setSelected((s) => Math.min(s + 1, results.length - 1));
            }
            if (e.key === "ArrowUp") {
              e.preventDefault();
              setSelected((s) => Math.max(0, s - 1));
            }
            if (e.key === "Enter" && results[selected]) run(results[selected].action);
          }}
          autoComplete="off"
        />
        <kbd>esc</kbd>
      </div>
      <div className="command-results" ref={resultRef}>
        {!results.length && (
          <div className="empty">
            <Search size={24} />
            <p>No matches yet. Try another little thought.</p>
          </div>
        )}
        {results.map((r, i) => (
          <button
            key={`${r.category}-${r.title}-${i}`}
            data-result={i}
            className={`command-result ${selected === i ? "active" : ""}`}
            onMouseEnter={() => setSelected(i)}
            onClick={() => run(r.action)}
          >
            <r.icon size={17} />
            <span>
              {r.title}
              <small>{r.category}</small>
            </span>
            {selected === i ? <kbd>↵</kbd> : <ArrowUpRight size={13} />}
          </button>
        ))}
      </div>
      <div className="command-footer">
        <span>
          <kbd>↑</kbd>
          <kbd>↓</kbd> to navigate
        </span>
        <span>
          <kbd>↵</kbd> to open
        </span>
        <Command size={13} />
        <span>{PRODUCT_NAME}</span>
      </div>
    </Modal>
  );
}
