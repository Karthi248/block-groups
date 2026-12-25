import { useEffect, useReducer, useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  pointerWithin,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import type { DragEndEvent, DragStartEvent } from "@dnd-kit/core";
import type { Food } from "./data";
import { DraggableItem } from "./DragParts";
import { Body, ItemView } from "./Skins";
import {
  childrenOf,
  historyReducer,
  loadState,
  membersOf,
  saveState,
  skinLabels,
  topLevel,
  totalIn,
  ungrouped,
} from "./dragState";
import type { Group, History, Skin } from "./dragState";

type AutoColumn = "category" | "state" | "diet";

type Props = {
  foods: Food[];
  matched: Food[];
  colorOf: (f: Food) => string;
  onHover: (f: Food | null) => void;
  skin?: Skin;
};

function initHistory(foods: Food[]): History {
  return { past: [], present: loadState(new Set(foods.map((f) => f.name))) };
}

const skins: Skin[] = ["jars", "decks", "shelf"];

export default function DragGroups({ foods, matched, colorOf, onHover, skin: fixedSkin }: Props) {
  const [history, dispatch] = useReducer(historyReducer, foods, initHistory);
  const state = history.present;

  const [chosenSkin, setSkin] = useState<Skin>("jars");
  const skin = fixedSkin ?? chosenSkin;
  const [selected, setSelected] = useState<string[]>([]);
  const [activeName, setActiveName] = useState<string | null>(null);
  const [newName, setNewName] = useState("");
  const [parentChoice, setParentChoice] = useState("");
  const [autoColumn, setAutoColumn] = useState<AutoColumn>("category");

  useEffect(() => {
    saveState(state);
  }, [state]);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const matchedNames = new Set(matched.map((f) => f.name));
  const foodByName = new Map(foods.map((f): [string, Food] => [f.name, f]));
  const pool = ungrouped(state, foods);
  const matchCount = pool.filter((f) => matchedNames.has(f.name)).length;
  const tops = topLevel(state.groups);
  const parentValue = tops.some((g) => g.id === parentChoice) ? parentChoice : "";

  const activeFood = activeName ? foodByName.get(activeName) : undefined;
  const dragCount = activeName && selected.includes(activeName) ? selected.length : 1;

  function toggleSelect(name: string) {
    setSelected((list) => (list.includes(name) ? list.filter((n) => n !== name) : [...list, name]));
  }

  function createGroup() {
    if (!newName.trim()) return;
    dispatch({ type: "addGroup", name: newName, parentId: parentValue || null });
    setNewName("");
  }

  function autoCreate() {
    const byValue = new Map<string, string[]>();
    for (const f of foods) {
      const key = f[autoColumn];
      const list = byValue.get(key);
      if (list) list.push(f.name);
      else byValue.set(key, [f.name]);
    }
    const entries = Array.from(byValue, ([name, items]) => ({ name, items }));
    dispatch({ type: "autoGroup", entries });
  }

  function addMatches(groupId: string) {
    const names = pool.filter((f) => matchedNames.has(f.name)).map((f) => f.name);
    dispatch({ type: "move", names, to: groupId });
  }

  function handleDragStart(e: DragStartEvent) {
    setActiveName(String(e.active.id).slice("item:".length));
  }

  function handleDragEnd(e: DragEndEvent) {
    const name = String(e.active.id).slice("item:".length);
    setActiveName(null);
    if (!e.over) return;

    const overId = String(e.over.id);
    let to: string | null;
    if (overId === "pool") to = null;
    else if (overId.startsWith("group:")) to = overId.slice("group:".length);
    else return;

    const names = selected.includes(name) ? selected : [name];
    dispatch({ type: "move", names, to });
    setSelected([]);
  }

  function renderItem(f: Food) {
    return (
      <DraggableItem
        key={f.name}
        name={f.name}
        onClick={() => toggleSelect(f.name)}
        onHover={(hovering) => onHover(hovering ? f : null)}
      >
        <ItemView
          skin={skin}
          food={f}
          color={colorOf(f)}
          dim={!matchedNames.has(f.name)}
          selected={selected.includes(f.name)}
        />
      </DraggableItem>
    );
  }

  function renderGroup(g: Group, isSub: boolean) {
    const own = membersOf(state, foods, g.id);
    const subs = isSub ? [] : childrenOf(state.groups, g.id);
    return (
      <div className={isSub ? "dg-group dg-sub" : "dg-group"} key={g.id}>
        <div className="dg-group-head">
          <strong>{g.name}</strong>
          <span className="dg-count">({totalIn(state, g.id)})</span>
          <span className="dg-spacer" />
          <button
            className="dg-mini"
            disabled={matchCount === 0}
            onClick={() => addMatches(g.id)}
            title="Move the items that match your filters (and are not in a group yet) into this group"
          >
            + {matchCount} matches
          </button>
          <button
            className="dg-mini"
            disabled={own.length === 0}
            onClick={() => dispatch({ type: "move", names: own.map((f) => f.name), to: null })}
            title="Send the items in this group back to Not grouped"
          >
            Empty
          </button>
          <button
            className="dg-mini"
            onClick={() => dispatch({ type: "removeGroup", id: g.id })}
            title="Delete this group (its items go back to Not grouped)"
          >
            ✕
          </button>
        </div>

        <Body skin={skin} zoneId={`group:${g.id}`} foods={own} renderItem={renderItem} />

        {subs.length > 0 && (
          <div className="dg-subs">{subs.map((s) => renderGroup(s, true))}</div>
        )}
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={pointerWithin}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setActiveName(null)}
    >
      <div className="dg-bar">
        <div className="dg-skins" hidden={!!fixedSkin}>
          {skins.map((s) => (
            <button
              key={s}
              className={s === skin ? "dg-active" : ""}
              onClick={() => setSkin(s)}
            >
              {skinLabels[s]}
            </button>
          ))}
        </div>
        <button onClick={() => dispatch({ type: "undo" })} disabled={history.past.length === 0}>
          Undo
        </button>
        <button
          onClick={() => dispatch({ type: "clearAll" })}
          disabled={state.groups.length === 0}
        >
          Delete all groups
        </button>
      </div>

      <div className="dg-bar">
        <input
          type="text"
          placeholder="New group name"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") createGroup();
          }}
        />
        <select value={parentValue} onChange={(e) => setParentChoice(e.target.value)}>
          <option value="">Top level</option>
          {tops.map((g) => (
            <option key={g.id} value={g.id}>
              Inside: {g.name}
            </option>
          ))}
        </select>
        <button onClick={createGroup} disabled={!newName.trim()}>
          Create group
        </button>

        <span className="dg-or">or</span>

        <select value={autoColumn} onChange={(e) => setAutoColumn(e.target.value as AutoColumn)}>
          <option value="category">by Category</option>
          <option value="state">by State</option>
          <option value="diet">by Diet</option>
        </select>
        <button onClick={autoCreate}>Auto-create groups</button>
      </div>

      <div className="dg-hint">
        Drag a {skin === "jars" ? "ball" : skin === "decks" ? "card" : "book"} into a group. Click
        items to select several, then drag one of them to move them all. Your filters fade the
        items that do not match, and "+ matches" adds the matching ones to a group.
      </div>

      {selected.length > 0 && (
        <div className="dg-selbar">
          {selected.length} selected ·{" "}
          <button className="dg-mini" onClick={() => setSelected([])}>
            Clear selection
          </button>
        </div>
      )}

      <div className="dg-section-title">Not grouped ({pool.length})</div>
      <Body skin={skin} zoneId="pool" foods={pool} renderItem={renderItem} isPool />

      <div className="dg-section-title">Groups ({state.groups.length})</div>
      {tops.length === 0 ? (
        <div className="dg-hint">
          No groups yet. Type a name and press Create group, or use Auto-create groups.
        </div>
      ) : (
        <div className="dg-groups">{tops.map((g) => renderGroup(g, false))}</div>
      )}

      <DragOverlay>
        {activeFood ? (
          <div className="dg-overlay">
            <ItemView skin={skin} food={activeFood} color={colorOf(activeFood)} dim={false} selected={false} />
            {dragCount > 1 && <span className="dg-badge">{dragCount}</span>}
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
