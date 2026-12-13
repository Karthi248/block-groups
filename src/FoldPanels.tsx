

import { useState } from "react";
import type { Food } from "./data";

type Column = "none" | "category" | "state" | "diet";

type Props = {
  items: Food[];
  column: Column;
  subColumn: Column;
  colorOf: (f: Food) => string;
  onHover: (f: Food | null) => void;
};

function groupBy(items: Food[], column: Column): Record<string, Food[]> {
  if (column === "none") return { "All items": items };
  const out: Record<string, Food[]> = {};
  for (const f of items) {
    const key = f[column];
    if (!out[key]) out[key] = [];
    out[key].push(f);
  }
  return out;
}

export default function FoldPanels({ items, column, subColumn, colorOf, onHover }: Props) {
  const [level, setLevel] = useState(0);
  const sub: Column = subColumn === column ? "none" : subColumn;
  const groups = groupBy(items, column);
  const labels = ["Overview", "Subgroups", "Items"];

  function squares(list: Food[]) {
    return (
      <div className="squares">
        {list.map((f) => (
          <div
            key={f.name}
            className="sq"
            style={{ background: colorOf(f) }}
            onMouseEnter={() => onHover(f)}
            onMouseLeave={() => onHover(null)}
          />
        ))}
      </div>
    );
  }

  return (
    <div>
      <div className="zoombar">
        <button onClick={() => setLevel(Math.max(0, level - 1))} disabled={level === 0}>
          − Fold
        </button>
        <span>Level: {labels[level]}</span>
        <button onClick={() => setLevel(Math.min(2, level + 1))} disabled={level === 2}>
          + Unfold
        </button>
      </div>

      <div className="fold-panels">
        {Object.entries(groups).map(([name, list]) => (
          <div className="fold-panel" key={name}>
            <div className="fold-head">
              <span>{name}</span>
              <b>{list.length}</b>
            </div>

            {level >= 1 && (
              <div className="fold-body" key={level}>
                {sub !== "none"
                  ? Object.entries(groupBy(list, sub)).map(([subName, subList]) => (
                      <div className="fold-sub" key={subName}>
                        <div className="fold-subhead">
                          {subName} ({subList.length})
                        </div>
                        {level === 2 && squares(subList)}
                      </div>
                    ))
                  : level === 2 && squares(list)}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
