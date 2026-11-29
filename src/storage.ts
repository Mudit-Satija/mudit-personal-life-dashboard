type StarterRename = {
  id: string;
  field: string;
  previous: string;
  current: string;
};

// Only unchanged starter copy is rebranded; personal edits and record IDs stay intact.
const starterRenames: Record<string, StarterRename[]> = {
  tasks: [
    {
      id: "t1",
      field: "title",
      previous: "Finish the MUDIT OS dashboard",
      current: "Finish the AXIOM dashboard",
    },
  ],
  notes: [
    {
      id: "n4",
      field: "title",
      previous: "Little details for MUDIT OS",
      current: "Little details for AXIOM",
    },
  ],
  projects: [
    { id: "p1", field: "title", previous: "MUDIT OS", current: "AXIOM" },
    {
      id: "p1",
      field: "description",
      previous:
        "My entire life, one click away. A personal operating system for everything that matters.",
      current: "Your life. One interface. A personal operating system for everything that matters.",
    },
  ],
};

function rebrandStarterCopy(key: string, value: unknown): unknown {
  if (!Array.isArray(value) || !starterRenames[key]) return value;
  return value.map((item) => {
    if (!item || typeof item !== "object") return item;
    let record = item;
    for (const rename of starterRenames[key]) {
      if (record.id === rename.id && record[rename.field] === rename.previous) {
        record = { ...record, [rename.field]: rename.current };
      }
    }
    return record;
  });
}

export function readWorkspaceData<T>(
  storage: Pick<Storage, "getItem">,
  key: string,
  initial: T,
): T {
  // Keep legacy keys as a read-only fallback, without deleting or resetting existing data.
  for (const prefix of ["axiom", "mudit-os"]) {
    try {
      const saved = storage.getItem(`${prefix}:${key}`);
      if (saved !== null) return rebrandStarterCopy(key, JSON.parse(saved)) as T;
    } catch {
      // Try the previous namespace if a saved value cannot be read.
    }
  }
  return initial;
}

export function writeWorkspaceData<T>(storage: Pick<Storage, "setItem">, key: string, value: T) {
  storage.setItem(`axiom:${key}`, JSON.stringify(value));
}
