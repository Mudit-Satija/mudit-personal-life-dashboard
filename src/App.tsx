import { useEffect, useState, type CSSProperties } from "react";
import {
  Orbit,
  Code2,
  Lightbulb,
  Layers,
  CalendarDays,
  Coffee,
  Settings,
  Search,
  Plus,
  PanelLeft,
  ChevronRight,
  ChevronDown,
  ArrowUpRight,
  Check,
  Bell,
  X,
  Command,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  Pin,
  Menu,
  Clock3,
  LayoutDashboard,
  CircleHelp,
  Zap,
} from "lucide-react";
import { OSProvider, useOS } from "./store";
import {
  navPages,
  localDay,
  scheduledDate,
  PRODUCT_NAME,
  PRODUCT_TAGLINE,
  type Page,
} from "./data";
import { IconButton, Modal, Badge } from "./components";
import Dashboard, { type Actions } from "./Dashboard";
import {
  SecondBrain,
  ProjectLab,
  DailyPlanner,
  CodeArena,
  LifeHub,
  SettingsPage,
} from "./Workspaces";
import {
  CaptureDialog,
  NoteDialog,
  ProjectDialog,
  LifeDialog,
  TaskDialog,
  FocusDialog,
  CommandDialog,
} from "./Dialogs";

const icons = {
  "My Universe": Orbit,
  "Code Arena": Code2,
  "Second Brain": Lightbulb,
  "Project Lab": Layers,
  "Daily Planner": CalendarDays,
  "Life Hub": Coffee,
  Settings,
};
const descriptions: Record<Page, string> = {
  "My Universe": PRODUCT_TAGLINE,
  "Code Arena": "Think deeply. Practice deliberately. Keep getting better.",
  "Second Brain": "For everything you don’t want to forget.",
  "Project Lab": "A space for the things only you can build.",
  "Daily Planner": "A little intention goes a long way.",
  "Life Hub": "All the little things that make a life.",
  Settings: "A personal space should feel personal.",
};
const slug = (page: Page) => page.toLowerCase().replace(/ /g, "-");
function getHashPage() {
  return [...navPages, "Settings" as Page].find((p) => slug(p) === window.location.hash.slice(1));
}
export default function App() {
  return (
    <OSProvider>
      <OS />
    </OSProvider>
  );
}
function OS() {
  const { prefs, notes, projects, tasks, life, toast, storageError } = useOS();
  const [page, setPage] = useState<Page>(() => getHashPage() || prefs.landing);
  const [journalVisit, setJournalVisit] = useState(0);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [command, setCommand] = useState(false);
  const [capture, setCapture] = useState<string | null>(null);
  const [noteId, setNoteId] = useState<string | null>(null);
  const [projectId, setProjectId] = useState<string | null>(null);
  const [taskId, setTaskId] = useState<string | null>(null);
  const [lifeId, setLifeId] = useState<string | null>(null);
  const [focus, setFocus] = useState(false);
  const [assistant, setAssistant] = useState(false);
  const [notifications, setNotifications] = useState(false);
  const [help, setHelp] = useState(false);
  useEffect(() => {
    document.title = `${PRODUCT_NAME} — ${page}`;
  }, [page]);
  const navigate = (next: Page) => {
    setPage(next);
    window.location.hash = slug(next);
    setMobileNav(false);
    document.querySelector(".main-scroll")?.scrollTo({ top: 0, behavior: "instant" });
  };
  useEffect(() => {
    const hash = () => {
      const next = getHashPage();
      if (next) setPage(next);
    };
    window.addEventListener("hashchange", hash);
    return () => window.removeEventListener("hashchange", hash);
  }, []);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommand((prev) => !prev);
      }
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "f") {
        e.preventDefault();
        setFocus(true);
      }
      if (
        e.key.toLowerCase() === "n" &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        !document.querySelector('[role="dialog"]') &&
        !["INPUT", "TEXTAREA", "SELECT"].includes((e.target as HTMLElement).tagName)
      ) {
        e.preventDefault();
        setCapture("Note");
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  const actions: Actions = {
    navigate,
    capture: (type = "Note") => setCapture(type),
    openNote: setNoteId,
    openProject: setProjectId,
    focus: () => setFocus(true),
    openLife: setLifeId,
    openTask: setTaskId,
    openCodingJournal: () => {
      setJournalVisit((visit) => visit + 1);
      navigate("Code Arena");
    },
  };
  const currentNote = notes.find((n) => n.id === noteId);
  const currentProject = projects.find((p) => p.id === projectId);
  const currentTask = tasks.find((t) => t.id === taskId);
  const currentLife = life.find((l) => l.id === lifeId);
  const PageIcon = icons[page];
  const counts: Partial<Record<Page, number>> = {
    "Second Brain": notes.filter((n) => !n.archived).length,
    "Project Lab": projects.filter((p) => p.status !== "Archived").length,
    "Daily Planner": tasks.filter((t) => !t.done && scheduledDate(t.day) === localDay()).length,
  };
  const navButton = (p: Page, pinned = false) => {
    const Icon = icons[p];
    return (
      <button
        key={`${p}-${pinned}`}
        title={collapsed ? p : undefined}
        className={`nav-item ${page === p ? "active" : ""}`}
        onClick={() => navigate(p)}
      >
        <Icon size={18} strokeWidth={1.7} />
        <span>{p}</span>
        {pinned ? (
          <Pin size={12} className="nav-pin" />
        ) : (
          counts[p] !== undefined && <small>{counts[p]}</small>
        )}
        {page === p && <span className="active-dot" />}
      </button>
    );
  };
  return (
    <div
      className={`os-shell ${collapsed ? "sidebar-collapsed" : ""} ${prefs.compact ? "compact" : ""}`}
      style={{ "--accent": prefs.accent, "--thermal": prefs.thermal / 100 } as CSSProperties}
    >
      {mobileNav && (
        <button
          aria-label="Close navigation"
          className="sidebar-scrim"
          onClick={() => setMobileNav(false)}
        />
      )}
      <aside className={`sidebar ${mobileNav ? "mobile-open" : ""}`}>
        <button
          className="brand"
          onClick={() => navigate("My Universe")}
          aria-label={`${PRODUCT_NAME} home`}
        >
          <div className="logo-mark">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path
                d="M5 18 12 5l7 13"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M8 13h8"
                stroke="currentColor"
                strokeOpacity=".5"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <span>
            {PRODUCT_NAME}
            <small>{PRODUCT_TAGLINE}</small>
          </span>
          <ChevronDown size={13} />
        </button>
        <button className="sidebar-search" onClick={() => setCommand(true)}>
          <Search size={15} />
          <span>Find anything</span>
          <kbd>⌘ K</kbd>
        </button>
        <div className="sidebar-nav">
          <div className="nav-label">WORKSPACE</div>
          {navPages.map((p) => navButton(p))}
          {prefs.pinned.length > 0 && (
            <>
              <div className="nav-label pinned-label">
                KEEP CLOSE
                <Pin size={10} />
              </div>
              {prefs.pinned.map((p) => navButton(p as Page, true))}
            </>
          )}
          <div className="sidebar-divider" />
          <button className="nav-item focus-nav" onClick={() => setFocus(true)}>
            <span className="focus-nav-icon">
              <Zap size={16} strokeWidth={1.7} />
            </span>
            <span>Focus mode</span>
            <kbd>⇧ F</kbd>
          </button>
        </div>
        <div className="sidebar-bottom">
          <div className="sidebar-manifesto">
            <div className="manifesto-orbit">
              <Orbit size={22} strokeWidth={1} />
              <span className="tiny-status" />
            </div>
            <p>
              A little more intentional.
              <br />A little more <em>you.</em>
            </p>
            <span>{PRODUCT_TAGLINE}</span>
          </div>
          <button
            className={`nav-item ${page === "Settings" ? "active" : ""}`}
            onClick={() => navigate("Settings")}
          >
            <Settings size={18} strokeWidth={1.7} />
            <span>Settings</span>
          </button>
          <button className="nav-item" onClick={() => setHelp(true)}>
            <CircleHelp size={18} strokeWidth={1.7} />
            <span>A little help</span>
            <ArrowUpRight size={13} />
          </button>
          <div className="sidebar-profile">
            <div className="avatar">
              M<span />
            </div>
            <div>
              <strong>Mudit</strong>
              <span>Personal workspace</span>
            </div>
            <Badge color="muted">LOCAL</Badge>
          </div>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="topbar-location">
            <button
              className="icon-btn desktop-collapse"
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              onClick={() => setCollapsed(!collapsed)}
            >
              <PanelLeft size={17} strokeWidth={1.5} />
            </button>
            <button
              className="icon-btn mobile-menu"
              aria-label="Open navigation"
              onClick={() => setMobileNav(!mobileNav)}
            >
              <Menu size={19} />
            </button>
            <span className="breadcrumb-home">My workspace</span>
            <ChevronRight size={12} />
            <span>
              <PageIcon size={13} />
              {page}
            </span>
          </div>
          <div className="topbar-actions">
            <span className="local-status" role={storageError ? "alert" : undefined}>
              <i />
              {storageError ? "Local saving failed — export your data" : "Saved on this device"}
            </span>
            <button
              className="topbar-command"
              onClick={() => setCommand(true)}
              aria-label="Search or jump to"
            >
              <Search size={14} />
              <span>Search or jump to…</span>
              <kbd>⌘ K</kbd>
            </button>
            <div className="notification-wrap">
              <IconButton
                icon={Bell}
                label="Your updates"
                onClick={() => setNotifications(!notifications)}
              />
              {notifications && (
                <div className="notification-popover">
                  <h3>A quiet little update.</h3>
                  <p>
                    <Check size={15} />
                    {storageError ? "Local saving failed. Export your workspace from Settings." : "Your workspace is saved on this device."}
                  </p>
                  <p className="muted">No noisy notifications. Just what matters.</p>
                </div>
              )}
            </div>
            <span className="topbar-separator" />
            <button className="primary-btn topbar-capture" onClick={() => setCapture("Note")}>
              <Plus size={15} />
              <span>Quick capture</span>
            </button>
          </div>
        </header>
        <main className="main-scroll" id="main-content">
          <div
            className={`main-content ${page === "My Universe" ? "home-content" : ""}`}
            key={page}
          >
            <div className="page-heading">
              <div>
                <div className="page-eyebrow">
                  {page === "My Universe"
                    ? "YOUR PERSONAL COMMAND CENTER"
                    : "YOUR UNIVERSE / " + page.toUpperCase()}
                </div>
                <h1>
                  {page}
                  {page === "My Universe" && (
                    <span className="heading-orbit">
                      <Sparkles size={22} strokeWidth={1.2} />
                    </span>
                  )}
                </h1>
                <p>{descriptions[page]}</p>
              </div>
              <div className="page-heading-right">
                <span className="heading-date">
                  <CalendarDays size={14} />
                  {new Date().toLocaleDateString("en-US", {
                    weekday: "short",
                    month: "short",
                    day: "numeric",
                  })}
                </span>
                {page === "My Universe" && (
                  <button
                    className="secondary-btn customize-btn"
                    onClick={() => navigate("Settings")}
                  >
                    <Settings2Icon />
                    Customize
                  </button>
                )}
              </div>
            </div>
            {page === "My Universe" && <Dashboard actions={actions} />}
            {page === "Second Brain" && <SecondBrain actions={actions} />}
            {page === "Project Lab" && <ProjectLab actions={actions} />}
            {page === "Daily Planner" && <DailyPlanner actions={actions} openTask={setTaskId} />}
            {page === "Code Arena" && <CodeArena key={journalVisit} initialTab={journalVisit ? "Coding Journal" : "LeetCode"} />}
            {page === "Life Hub" && <LifeHub actions={actions} addLife={() => setLifeId("new")} />}
            {page === "Settings" && <SettingsPage />}
          </div>
        </main>
      </div>
      <button
        className="assistant-launcher"
        onClick={() => setAssistant(true)}
        aria-label="About ECHO, your future assistant"
      >
        <Sparkles size={16} />
        <span>ECHO</span>
        <span className="assistant-beta">SOON</span>
      </button>
      {toast && (
        <div className="toast" role="status">
          <span>
            <Check size={14} />
          </span>
          {toast}
        </div>
      )}
      {capture && <CaptureDialog initial={capture} onClose={() => setCapture(null)} />}
      {currentNote && (
        <NoteDialog
          key={currentNote.id}
          note={currentNote}
          onClose={() => setNoteId(null)}
          openRelated={setNoteId}
        />
      )}
      {currentProject && (
        <ProjectDialog
          key={currentProject.id}
          project={currentProject}
          onClose={() => setProjectId(null)}
        />
      )}
      {currentTask && (
        <TaskDialog key={currentTask.id} task={currentTask} onClose={() => setTaskId(null)} />
      )}
      {lifeId && <LifeDialog key={lifeId} item={currentLife} onClose={() => setLifeId(null)} />}
      {focus && <FocusDialog onClose={() => setFocus(false)} />}
      {command && <CommandDialog actions={actions} onClose={() => setCommand(false)} />}
      {assistant && (
        <Modal
          title="Meet your future thinking partner."
          subtitle="ECHO · An idea in the making"
          onClose={() => setAssistant(false)}
        >
          <div className="assistant-intro">
            <div className="assistant-intro-icon">
              <Sparkles size={34} strokeWidth={1.3} />
            </div>
            <h3>A little context. A lot of possibility.</h3>
            <p>
              One day, ECHO will help connect your thoughts, organize your day, and find the things
              you need — with your permission, always.
            </p>
          </div>
          <div className="assistant-capabilities">
            {[
              {
                icon: Search,
                title: "Find the thought you almost forgot",
                text: "Search and connect your notes and ideas.",
              },
              {
                icon: CalendarDays,
                title: "Make room for a meaningful day",
                text: "Suggest a plan, never change it without asking.",
              },
              {
                icon: ShieldCheck,
                title: "Your space. Your say.",
                text: "Permission-controlled tools. No unrestricted data access.",
              },
            ].map((c) => (
              <div key={c.title}>
                <c.icon size={19} />
                <div>
                  <h4>{c.title}</h4>
                  <p>{c.text}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="integration-notice">
            <Sparkles size={16} />
            <span>Interface preview only. No AI service is connected.</span>
          </div>
          <div className="modal-footer">
            <span>For now, your command palette has you covered.</span>
            <button
              className="primary-btn"
              onClick={() => {
                setAssistant(false);
                setCommand(true);
              }}
            >
              Open command palette
              <ArrowRight size={14} />
            </button>
          </div>
        </Modal>
      )}
      {help && (
        <Modal title="A little guide to your universe." onClose={() => setHelp(false)}>
          <div className="help-shortcuts">
            {[
              {
                key: "Ctrl / ⌘ K",
                name: "Go anywhere. Find anything.",
                desc: "Open your universal command palette.",
              },
              {
                key: "N",
                name: "Let a new thought land.",
                desc: "Open quick capture from any workspace.",
              },
              {
                key: "Ctrl / ⌘ ⇧ F",
                name: "Give your attention a home.",
                desc: "Start a focused 25-minute session.",
              },
              {
                key: "Ctrl / ⌘ ↵",
                name: "Keep that thought.",
                desc: "Save from quick capture or the note editor.",
              },
              { key: "Esc", name: "A little room to breathe.", desc: "Close the current dialog." },
            ].map((s) => (
              <div key={s.key}>
                <kbd>{s.key}</kbd>
                <span>
                  <strong>{s.name}</strong>
                  <small>{s.desc}</small>
                </span>
              </div>
            ))}
          </div>
          <p className="settings-description">
            This workspace starts with sample data. Make it yours: edit any note, complete a task,
            add a project, or update your personal quote. Everything is saved locally in this
            browser.
          </p>
        </Modal>
      )}
    </div>
  );
}
function Settings2Icon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M2 4h12M2 12h12M5 2v4M11 10v4"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}
