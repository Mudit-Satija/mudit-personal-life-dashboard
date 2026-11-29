import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
  type Dispatch,
  type SetStateAction,
} from "react";
import {
  sampleTasks,
  sampleNotes,
  sampleProjects,
  sampleLife,
  defaultPrefs,
  type Task,
  type Note,
  type Project,
  type Journal,
  type LifeItem,
  type Prefs,
} from "./data";
import { readWorkspaceData, writeWorkspaceData } from "./storage";

function useLocal<T>(key: string, initial: T, onStorageError: () => void): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => {
    try {
      return readWorkspaceData(localStorage, key, initial);
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      writeWorkspaceData(localStorage, key, value);
    } catch {
      onStorageError();
    }
  }, [key, value, onStorageError]);
  return [value, setValue];
}
function useStore() {
  const [storageError, setStorageError] = useState(false);
  const [reportStorageError] = useState(() => () => setStorageError(true));
  const [tasks, setTasks] = useLocal<Task[]>("tasks", sampleTasks, reportStorageError);
  const [notes, setNotes] = useLocal<Note[]>("notes", sampleNotes, reportStorageError);
  const [projects, setProjects] = useLocal<Project[]>("projects", sampleProjects, reportStorageError);
  const [journal, setJournal] = useLocal<Journal[]>("journal", [], reportStorageError);
  const [life, setLife] = useLocal<LifeItem[]>("life", sampleLife, reportStorageError);
  const [prefs, setPrefs] = useLocal<Prefs>("preferences", defaultPrefs, reportStorageError);
  const [habits, setHabits] = useLocal<Record<string, string[]>>("habits", {}, reportStorageError);
  const [reflections, setReflections] = useLocal<Record<string, string>>("reflections", {}, reportStorageError);
  const toggleTask = (id: string) =>
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, done: !t.done, completedAt: !t.done ? new Date().toISOString() : undefined }
          : t,
      ),
    );
  const [toast, setToast] = useState("");
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 3500);
    return () => clearTimeout(timer);
  }, [toast]);
  return {
    tasks,
    setTasks,
    notes,
    setNotes,
    projects,
    setProjects,
    journal,
    setJournal,
    life,
    setLife,
    prefs,
    setPrefs,
    habits,
    setHabits,
    reflections,
    setReflections,
    toggleTask,
    toast,
    storageError,
    notify: setToast,
  };
}
type Store = ReturnType<typeof useStore>;
const Context = createContext<Store | null>(null);
export function OSProvider({ children }: { children: ReactNode }) {
  const store = useStore();
  return <Context.Provider value={store}>{children}</Context.Provider>;
}
export function useOS() {
  const store = useContext(Context);
  if (!store) throw new Error("OSProvider is required");
  return store;
}
export const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
