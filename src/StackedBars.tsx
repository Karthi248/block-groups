
import type { Food } from "./data";
import { dietColors, spiceColors } from "./colors";

type Column = "none" | "category" | "state" | "diet";
type ColorBy = "diet" | "spice";

type Props = { items: Food[]; column: Column; subColumn: Column; colorBy: ColorBy };

function group(list: Food[], col: Column): [string, Food[]][] {
  if (col === "none") return [["All items", list]];
  const out: Record<string, Food[]> = {};
  for (const f of list) {
    if (!out[f[col]]) out[f[col]] = [];
    out[f[col]].push(f);
  }
  return Object.entries(out).sort((a, b) => b[1].length - a[1].length);
}

export default function StackedBars({ items, column, subColumn, colorBy }: Props) {
  const sub: Column = subColumn === column ? "none" : subColumn;

  const parts =
    colorBy === "diet"
      ? [
          { label: "Veg", color: dietColors.veg, text: "#fff", test: (f: Food) => f.diet === "Veg" },
          { label: "Non-Veg", color: dietColors.nonVeg, text: "#fff", test: (f: Food) => f.diet !== "Veg" },
        ]
      : spiceColors.map((c, i) => ({
          label: `Spice ${i + 1}`,
          color: c,
          text: i >= 3 ? "#fff" : "#222",
          test: (f: Food) => f.spice === i + 1,
        }));

  const topGroups = group(items, column);
  const allRows = topGroups.flatMap(([, list]) =>
    sub === "none" ? [list] : group(list, sub).map(([, l]) => l)
  );
  const max = Math.max(1, ...allRows.map((l) => l.length));

  function bar(list: Food[]) {
    return (
      <div className="bar-track">
        {parts.map((p) => {
          const n = list.filter(p.test).length;
          if (n === 0) return null;
          return (
            <div
              key={p.label}
              className="bar-seg"
              style={{ width: `${(n / max) * 100}%`, background: p.color, color: p.text }}
              title={`${p.label}: ${n}`}
            >
              {n}
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="bars">
      <div className="legend">
        {parts.map((p) => (
          <span key={p.label}>
            <i style={{ background: p.color }} /> {p.label}
          </span>
        ))}
      </div>

      {topGroups.map(([name, list]) => (
        <div className="bar-group" key={name}>
          <div className="bar-group-title">
            {name} ({list.length})
          </div>
          {sub === "none" ? (
            <div className="bar-row">
              <div className="bar-label">{list.length} items</div>
              {bar(list)}
            </div>
          ) : (
            group(list, sub).map(([subName, subList]) => (
              <div className="bar-row" key={subName}>
                <div className="bar-label">
                  {subName} ({subList.length})
                </div>
                {bar(subList)}
              </div>
            ))
          )}
        </div>
      ))}
    </div>
  );
}

