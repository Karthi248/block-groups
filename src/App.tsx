import { useState } from "react";
import { parseFoods } from "./data";
import type { Food } from "./data";
import StackedBars from "./StackedBars";
import ZoomFold from "./ZoomFold";
import FoldPanels from "./FoldPanels";
import DragGroups from "./DragGroups";
import { dietColors, spiceColors } from "./colors";
import "./App.css";

const foods = parseFoods();

type Page = "explore" | "drag";
type Column = "none" | "category" | "state" | "diet";
type FilterColumn = "category" | "state" | "diet";
type Rule = { column: FilterColumn; value: string };
type Mode = "AND" | "OR";
type ColorBy = "diet" | "spice";
type View = "blocks" | "bars" | "zoom" | "fold";

const filterColumns: FilterColumn[] = ["category", "state", "diet"];

function uniqueValues(column: FilterColumn) {
  return Array.from(new Set(foods.map((f) => f[column])));
}

function groupFoods(items: Food[], column: Column) {
  if (column === "none") return { "All items": items };
  const groups: Record<string, Food[]> = {};
  for (const f of items) {
    const key = f[column];
    if (!groups[key]) groups[key] = [];
    groups[key].push(f);
  }
  return groups;
}

function matches(food: Food, rules: Rule[], mode: Mode) {
  if (rules.length === 0) return true;
  const results = rules.map((r) => food[r.column] === r.value);
  return mode === "AND" ? results.every(Boolean) : results.some(Boolean);
}

function squareColor(f: Food, colorBy: ColorBy) {
  if (colorBy === "diet") return f.diet === "Veg" ? dietColors.veg : dietColors.nonVeg;
  return spiceColors[Math.min(Math.max(f.spice, 1), 5) - 1];
}

type SquaresProps = {
  items: Food[];
  rules: Rule[];
  mode: Mode;
  colorBy: ColorBy;
  onHover: (f: Food | null) => void;
};

function Squares({ items, rules, mode, colorBy, onHover }: SquaresProps) {
  return (
    <div className="squares">
      {items.map((f) => {
        const on = matches(f, rules, mode);
        return (
          <div
            key={f.name}
            className={`sq ${on ? "" : "dim"}`}
            style={{ background: squareColor(f, colorBy) }}
            onMouseEnter={() => onHover(f)}
            onMouseLeave={() => onHover(null)}
          />
        );
      })}
    </div>
  );
}

function App() {
  const [page, setPage] = useState<Page>(() =>
    window.location.hash === "#drag" ? "drag" : "explore"
  );
  const [view, setView] = useState<View>("blocks");
  const [column, setColumn] = useState<Column>("none");
  const [subColumn, setSubColumn] = useState<Column>("none");
  const [rules, setRules] = useState<Rule[]>([]);
  const [mode, setMode] = useState<Mode>("AND");
  const [colorBy, setColorBy] = useState<ColorBy>("diet");
  const [hovered, setHovered] = useState<Food | null>(null);

  const groups = groupFoods(foods, column);
  const matchedItems = foods.filter((f) => matches(f, rules, mode));
  const sameColumn = column !== "none" && column === subColumn;
  const useSub = column !== "none" && subColumn !== "none" && !sameColumn;

  function goTo(next: Page) {
    setPage(next);
    setHovered(null);
    window.history.replaceState(
      null,
      "",
      next === "drag" ? "#drag" : window.location.pathname + window.location.search
    );
  }

  function addRule() {
    setRules([...rules, { column: "category", value: uniqueValues("category")[0] }]);
  }

  function changeColumn(index: number, newColumn: FilterColumn) {
    const copy = [...rules];
    copy[index] = { column: newColumn, value: uniqueValues(newColumn)[0] };
    setRules(copy);
  }

  function changeValue(index: number, newValue: string) {
    const copy = [...rules];
    copy[index] = { ...copy[index], value: newValue };
    setRules(copy);
  }

  function removeRule(index: number) {
    setRules(rules.filter((_, i) => i !== index));
  }

  const colourSelect = (
    <label>
      Colour by:{" "}
      <select value={colorBy} onChange={(e) => setColorBy(e.target.value as ColorBy)}>
        <option value="diet">Diet</option>
        <option value="spice">Spice level</option>
      </select>
    </label>
  );

  const legendAndInfo = (
    <>
      <div className="legend">
        {colorBy === "diet" ? (
          <>
            <span><i style={{ background: dietColors.veg }} /> Veg</span>
            <span><i style={{ background: dietColors.nonVeg }} /> Non-Veg</span>
          </>
        ) : (
          spiceColors.map((c, i) => (
            <span key={c}><i style={{ background: c }} /> Spice {i + 1}</span>
          ))
        )}
      </div>

      <div className="info">
        {hovered
          ? `${hovered.name} · ${hovered.category} · ${hovered.state} · ${hovered.diet} · spice ${hovered.spice} · ${hovered.calories} kcal`
          : "Hover over an item to see the food"}
      </div>
    </>
  );

  const filtersPanel = (
    <div className="filters">
      <h3>Filters</h3>
      {rules.map((rule, i) => (
        <div className="rule" key={i}>
          <select
            value={rule.column}
            onChange={(e) => changeColumn(i, e.target.value as FilterColumn)}
          >
            {filterColumns.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <span>=</span>
          <select value={rule.value} onChange={(e) => changeValue(i, e.target.value)}>
            {uniqueValues(rule.column).map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
          <button onClick={() => removeRule(i)}>✕</button>
        </div>
      ))}
      <button onClick={addRule}>+ Add filter</button>
      {rules.length > 1 && (
        <label style={{ marginLeft: 12 }}>
          Combine with:{" "}
          <select value={mode} onChange={(e) => setMode(e.target.value as Mode)}>
            <option value="AND">AND</option>
            <option value="OR">OR</option>
          </select>
        </label>
      )}
      <p>
        Matched: {matchedItems.length} of {foods.length}
      </p>
    </div>
  );

  return (
    <div className="app">
      <h1>Block Groups</h1>

      <div className="pages">
        <button className={page === "explore" ? "active" : ""} onClick={() => goTo("explore")}>
          Page 1 · Explore
        </button>
        <button className={page === "drag" ? "active" : ""} onClick={() => goTo("drag")}>
          Page 2 · Build groups
        </button>
      </div>

      {page === "explore" && (
        <>
          <p className="page-hint">
            Split the foods by a column, add subgroups and filters, and see them in four different
            ways.
          </p>

          <div className="toolbar">
            <label>
              View:{" "}
              <select value={view} onChange={(e) => setView(e.target.value as View)}>
                <option value="blocks">Blocks</option>
                <option value="bars">Stacked bars</option>
                <option value="zoom">Zoom circles</option>
                <option value="fold">Fold panels</option>
              </select>
            </label>

            <label>
              Split by:{" "}
              <select value={column} onChange={(e) => setColumn(e.target.value as Column)}>
                <option value="none">None</option>
                <option value="category">Category</option>
                <option value="state">State</option>
                <option value="diet">Diet</option>
              </select>
            </label>

            <label>
              Then split by:{" "}
              <select value={subColumn} onChange={(e) => setSubColumn(e.target.value as Column)}>
                <option value="none">None</option>
                <option value="category">Category</option>
                <option value="state">State</option>
                <option value="diet">Diet</option>
              </select>
            </label>

            {colourSelect}

            {sameColumn && <p className="note">Pick a different column for the subgroup.</p>}
          </div>

          {legendAndInfo}
          {filtersPanel}

          {view === "blocks" && (
            <div className="boxes">
              {Object.entries(groups).map(([name, items]) => (
                <div className="box" key={name}>
                  <h3>
                    {name} ({items.length})
                  </h3>

                  {useSub ? (
                    <div className="subboxes">
                      {Object.entries(groupFoods(items, subColumn)).map(([subName, subItems]) => (
                        <div className="subbox" key={subName}>
                          <h4>
                            {subName} ({subItems.length})
                          </h4>
                          <Squares
                            items={subItems}
                            rules={rules}
                            mode={mode}
                            colorBy={colorBy}
                            onHover={setHovered}
                          />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <Squares
                      items={items}
                      rules={rules}
                      mode={mode}
                      colorBy={colorBy}
                      onHover={setHovered}
                    />
                  )}
                </div>
              ))}
            </div>
          )}

          {view === "bars" && (
            <StackedBars
              items={matchedItems}
              column={column}
              subColumn={subColumn}
              colorBy={colorBy}
            />
          )}

          {view === "zoom" && (
            <ZoomFold
              items={matchedItems}
              column={column}
              subColumn={subColumn}
              colorOf={(f) => squareColor(f, colorBy)}
              onHover={setHovered}
            />
          )}

          {view === "fold" && (
            <FoldPanels
              items={matchedItems}
              column={column}
              subColumn={subColumn}
              colorOf={(f) => squareColor(f, colorBy)}
              onHover={setHovered}
            />
          )}
        </>
      )}

      {page === "drag" && (
        <>
          <p className="page-hint">
            Make your own groups and drag items into jars, card decks or a bookshelf. Filters here
            only fade items, so you can find them and add the matches to a group.
          </p>

          <div className="toolbar">{colourSelect}</div>

          {legendAndInfo}
          {filtersPanel}

          <DragGroups
            foods={foods}
            matched={matchedItems}
            colorOf={(f) => squareColor(f, colorBy)}
            onHover={setHovered}
          />
        </>
      )}
    </div>
  );
}

export default App;
