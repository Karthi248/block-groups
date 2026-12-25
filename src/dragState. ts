import type { Food } from "./data";

export type Skin = "jars" | "decks" | "shelf";

export const skinLabels: Record<Skin, string> = {
  jars: "Jars",
  decks: "Card decks",
  shelf: "Bookshelf",
};

export type Group = { id: string; name: string; parentId: string | null };

export type DragState = {
  groups: Group[];
  assigned: Record<string, string>; // food name -> group id
  nextId: number;
};

export type History = { past: DragState[]; present: DragState };

export type Action =
  | { type: "addGroup"; name: string; parentId: string | null }
  | { type: "removeGroup"; id: string }
  | { type: "move"; names: string[]; to: string | null }
  | { type: "autoGroup"; entries: { name: string; items: string[] }[] }
  | { type: "clearAll" }
  | { type: "undo" };

const STORAGE_KEY = "block-groups-drag-state-v1";
const MAX_HISTORY = 50;

export const emptyState: DragState = { groups: [], assigned: {}, nextId: 1 };

function apply(state: DragState, action: Exclude<Action, { type: "undo" }>): DragState {
  switch (action.type) {
    case "addGroup": {
      const name = action.name.trim();
      if (!name) return state;
      const parent = action.parentId
        ? state.groups.find((g) => g.id === action.parentId)
        : undefined;
      // only one level of subgroups: a parent must be a top-level group
      const parentId = parent && parent.parentId === null ? parent.id : null;
      const group: Group = { id: `g${state.nextId}`, name, parentId };
      return { ...state, groups: [...state.groups, group], nextId: state.nextId + 1 };
    }

    case "removeGroup": {
      if (!state.groups.some((g) => g.id === action.id)) return state;
      const ids = new Set<string>([action.id]);
      for (const g of state.groups) {
        if (g.parentId === action.id) ids.add(g.id);
      }
      const assigned: Record<string, string> = {};
      for (const [name, gid] of Object.entries(state.assigned)) {
        if (!ids.has(gid)) assigned[name] = gid;
      }
      return { ...state, groups: state.groups.filter((g) => !ids.has(g.id)), assigned };
    }

    case "move": {
      if (action.to !== null && !state.groups.some((g) => g.id === action.to)) return state;
      const assigned = { ...state.assigned };
      let changed = false;
      for (const name of action.names) {
        if (action.to === null) {
          if (name in assigned) {
            delete assigned[name];
            changed = true;
          }
        } else if (assigned[name] !== action.to) {
          assigned[name] = action.to;
          changed = true;
        }
      }
      return changed ? { ...state, assigned } : state;
    }

    case "autoGroup": {
      let nextId = state.nextId;
      const groups = [...state.groups];
      const assigned = { ...state.assigned };
      let changed = false;
      for (const entry of action.entries) {
        const existing = groups.find((g) => g.parentId === null && g.name === entry.name);
        let id: string;
        if (existing) {
          id = existing.id;
        } else {
          id = `g${nextId}`;
          nextId += 1;
          groups.push({ id, name: entry.name, parentId: null });
          changed = true;
        }
        for (const itemName of entry.items) {
          if (!(itemName in assigned)) {
            assigned[itemName] = id;
            changed = true;
          }
        }
      }
      return changed ? { groups, assigned, nextId } : state;
    }

    case "clearAll": {
      if (state.groups.length === 0) return state;
      return { groups: [], assigned: {}, nextId: state.nextId };
    }
  }
}

export function historyReducer(h: History, action: Action): History {
  if (action.type === "undo") {
    if (h.past.length === 0) return h;
    return { past: h.past.slice(0, -1), present: h.past[h.past.length - 1] };
  }
  const next = apply(h.present, action);
  if (next === h.present) return h;
  return { past: [...h.past, h.present].slice(-MAX_HISTORY), present: next };
}

export function loadState(validNames: Set<string>): DragState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyState;
    const data: unknown = JSON.parse(raw);
    if (typeof data !== "object" || data === null) return emptyState;
    const d = data as { groups?: unknown; assigned?: unknown; nextId?: unknown };
    if (
      !Array.isArray(d.groups) ||
      typeof d.assigned !== "object" ||
      d.assigned === null ||
      typeof d.nextId !== "number"
    ) {
      return emptyState;
    }

    const all: Group[] = [];
    for (const item of d.groups) {
      if (typeof item !== "object" || item === null) continue;
      const g = item as { id?: unknown; name?: unknown; parentId?: unknown };
      if (
        typeof g.id === "string" &&
        typeof g.name === "string" &&
        (typeof g.parentId === "string" || g.parentId === null)
      ) {
        all.push({ id: g.id, name: g.name, parentId: g.parentId });
      }
    }
    const topIds = new Set(all.filter((g) => g.parentId === null).map((g) => g.id));
    const groups = all.filter((g) => g.parentId === null || topIds.has(g.parentId));
    const groupIds = new Set(groups.map((g) => g.id));

    const assigned: Record<string, string> = {};
    for (const [name, gid] of Object.entries(d.assigned as Record<string, unknown>)) {
      if (validNames.has(name) && typeof gid === "string" && groupIds.has(gid)) {
        assigned[name] = gid;
      }
    }

    let nextId = d.nextId;
    for (const g of groups) {
      const m = /^g(\d+)$/.exec(g.id);
      if (m) nextId = Math.max(nextId, Number(m[1]) + 1);
    }
    return { groups, assigned, nextId };
  } catch {
    return emptyState;
  }
}

export function saveState(state: DragState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // storage can be blocked (private mode); the view still works without saving
  }
}

export function topLevel(groups: Group[]): Group[] {
  return groups.filter((g) => g.parentId === null);
}

export function childrenOf(groups: Group[], id: string): Group[] {
  return groups.filter((g) => g.parentId === id);
}

// foods placed directly in this group (keeps the original food order)
export function membersOf(state: DragState, foods: Food[], groupId: string): Food[] {
  return foods.filter((f) => state.assigned[f.name] === groupId);
}

export function ungrouped(state: DragState, foods: Food[]): Food[] {
  return foods.filter((f) => !(f.name in state.assigned));
}

// items in the group plus the items in its subgroups
export function totalIn(state: DragState, id: string): number {
  const ids = new Set<string>([id]);
  for (const g of state.groups) {
    if (g.parentId === id) ids.add(g.id);
  }
  let n = 0;
  for (const gid of Object.values(state.assigned)) {
    if (ids.has(gid)) n += 1;
  }
  return n;
}
