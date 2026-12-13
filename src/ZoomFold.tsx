
import { useEffect, useMemo, useRef, useState } from "react";
import { circleColors } from "./colors";
import type { Food } from "./data";


type Column = "none" | "category" | "state" | "diet";

type Props = {
  items: Food[];
  column: Column;
  subColumn: Column;
  colorOf: (f: Food) => string;
  onHover: (f: Food | null) => void;
};

type Circle = {
  name: string;
  count: number;
  x: number;
  y: number;
  r: number;
  kids: Circle[];
  food?: Food;
};

type View = { k: number; x: number; y: number };

const ITEM_R = 10;

function groupBy(items: Food[], column: Column): [string, Food[]][] {
  if (column === "none") return [["All items", items]];
  const out: Record<string, Food[]> = {};
  for (const f of items) {
    const key = f[column];
    if (!out[key]) out[key] = [];
    out[key].push(f);
  }
  return Object.entries(out).sort((a, b) => b[1].length - a[1].length);
}

// places circles close together without overlapping
function pack(radii: number[], gap: number) {
  const n = radii.length;
  if (n === 0) return { pos: [] as { x: number; y: number }[], R: 0 };
  if (n === 1) return { pos: [{ x: 0, y: 0 }], R: radii[0] };

  const maxR = Math.max(...radii);
  const pos = radii.map((_, i) => {
    const d = maxR * 1.3 * Math.sqrt(i + 0.5);
    const a = i * 2.399963;
    return { x: d * Math.cos(a), y: d * Math.sin(a) };
  });

  for (let step = 0; step < 150; step++) {
    for (const p of pos) {
      p.x *= 0.98;
      p.y *= 0.98;
    }
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        let dx = pos[j].x - pos[i].x;
        let dy = pos[j].y - pos[i].y;
        let d = Math.hypot(dx, dy);
        if (d < 0.001) {
          dx = 0.01;
          dy = 0;
          d = 0.01;
        }
        const min = radii[i] + radii[j] + gap;
        if (d < min) {
          const push = (min - d) / 2;
          const ux = dx / d;
          const uy = dy / d;
          pos[i].x -= ux * push;
          pos[i].y -= uy * push;
          pos[j].x += ux * push;
          pos[j].y += uy * push;
        }
      }
    }
  }

  let sx = 0;
  let sy = 0;
  let sw = 0;
  radii.forEach((r, i) => {
    sx += pos[i].x * r * r;
    sy += pos[i].y * r * r;
    sw += r * r;
  });
  const cx = sx / sw;
  const cy = sy / sw;

  let R = 0;
  pos.forEach((p, i) => {
    p.x -= cx;
    p.y -= cy;
    R = Math.max(R, Math.hypot(p.x, p.y) + radii[i]);
  });
  return { pos, R };
}

function itemCluster(name: string, list: Food[]): Circle {
  const kids: Circle[] = list.map((f) => ({
    name: f.name,
    count: 1,
    x: 0,
    y: 0,
    r: ITEM_R,
    kids: [],
    food: f,
  }));
  const { pos, R } = pack(
    kids.map((k) => k.r),
    4
  );
  kids.forEach((k, i) => {
    k.x = pos[i].x;
    k.y = pos[i].y;
  });
  return { name, count: list.length, x: 0, y: 0, r: R + 8, kids };
}

function parentCircle(name: string, children: Circle[]): Circle {
  const { pos, R } = pack(
    children.map((c) => c.r),
    28
  );
  children.forEach((c, i) => {
    c.x = pos[i].x;
    c.y = pos[i].y;
  });
  const count = children.reduce((sum, c) => sum + c.count, 0);
  return { name, count, x: 0, y: 0, r: R + 10, kids: children };
}

function buildLayout(items: Food[], column: Column, sub: Column) {
  const nodes = groupBy(items, column).map(([name, list]) => {
    if (sub === "none") return itemCluster(name, list);
    const subs = groupBy(list, sub).map(([n, l]) => itemCluster(n, l));
    return parentCircle(name, subs);
  });
  const { pos, R } = pack(
    nodes.map((n) => n.r),
    36
  );
  nodes.forEach((n, i) => {
    n.x = pos[i].x;
    n.y = pos[i].y;
  });
  return { nodes, R };
}

function ramp(v: number, from: number, to: number) {
  return Math.min(1, Math.max(0, (v - from) / (to - from)));
}

type NodeViewProps = {
  node: Circle;
  depth: number;
  k: number;
  rel: number;
  ox: number;
  oy: number;
  colorOf: (f: Food) => string;
  onHover: (f: Food | null) => void;
  onFocus: (x: number, y: number, r: number) => void;
};

function NodeView({ node, depth, k, rel, ox, oy, colorOf, onHover, onFocus }: NodeViewProps) {
  const screenR = node.r * k;

  if (node.food) {
    const f = node.food;
    const label = screenR < 50 && f.name.length > 9 ? f.name.slice(0, 8) + "…" : f.name;
    return (
      <g transform={`translate(${node.x},${node.y})`}>
        <circle
          r={node.r}
          fill={colorOf(f)}
          stroke={circleColors.itemOutline}
          strokeWidth={1.5}
          vectorEffect="non-scaling-stroke"
          onMouseEnter={() => onHover(f)}
          onMouseLeave={() => onHover(null)}
          onClick={(e) => e.stopPropagation()}
        />
        {screenR > 28 && (
          <text
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={Math.min(12, screenR * 0.3) / k}
            fontWeight="bold"
            fill="#111"
            stroke="#fff"
            strokeWidth={3 / k}
            paintOrder="stroke"
            pointerEvents="none"
          >
            {label}
          </text>
        )}
      </g>
    );
  }

  const kidsAreItems = node.kids.length > 0 && node.kids[0].food !== undefined;
  const open = kidsAreItems ? ramp(rel, 2, 3) : ramp(rel, 1.2, 1.8);
  const style = depth === 0 ? circleColors.group : circleColors.subgroup;
  const fill = style.fill;
  const stroke = style.stroke;
  const countColor = style.count;


  return (
    <g transform={`translate(${node.x},${node.y})`}>
      <circle
        r={node.r}
        fill={fill}
        stroke={stroke}
        strokeWidth={1.5}
        vectorEffect="non-scaling-stroke"
        style={{ cursor: "zoom-in" }}
        onClick={(e) => {
          e.stopPropagation();
          onFocus(ox + node.x, oy + node.y, node.r);
        }}
      />
      {open < 1 && (
        <text
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={Math.min(node.r * 0.7, 30 / k)}
          fontWeight="bold"
          fill={countColor}
          opacity={1 - open}
          pointerEvents="none"
        >
          {node.count}
        </text>
      )}
      {screenR > 26 && (
        <text
          y={-node.r - 6 / k}
          textAnchor="middle"
          fontSize={13 / k}
          fontWeight="bold"
          fill="#333"
          pointerEvents="none"
        >
          {node.name} ({node.count})
        </text>
      )}
      {open > 0 && (
        <g opacity={open}>
          {node.kids.map((kid) => (
            <NodeView
              key={kid.food ? kid.food.name : kid.name}
              node={kid}
              depth={depth + 1}
              k={k}
              rel={rel}
              ox={ox + node.x}
              oy={oy + node.y}
              colorOf={colorOf}
              onHover={onHover}
              onFocus={onFocus}
            />
          ))}
        </g>
      )}
    </g>
  );
}

export default function ZoomFold({ items, column, subColumn, colorOf, onHover }: Props) {
  const sub: Column = subColumn === column ? "none" : subColumn;
  const key = column + "|" + sub + "|" + items.map((f) => f.name).join(",");
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const layout = useMemo(() => buildLayout(items, column, sub), [key]);

  const svgRef = useRef<SVGSVGElement>(null);
  const k0Ref = useRef(1);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const movedRef = useRef(0);
  const animRef = useRef<number | null>(null);
  const [view, setView] = useState<View>({ k: 1, x: 0, y: 0 });
  const viewRef = useRef(view);
  viewRef.current = view;

  function stopAnim() {
    if (animRef.current !== null) {
      cancelAnimationFrame(animRef.current);
      animRef.current = null;
    }
  }

  function animateTo(target: View) {
    stopAnim();
    const start = viewRef.current;
    const t0 = performance.now();
    const duration = 450;
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / duration);
      const e = 1 - Math.pow(1 - t, 3);
      setView({
        k: start.k * Math.pow(target.k / start.k, e),
        x: start.x + (target.x - start.x) * e,
        y: start.y + (target.y - start.y) * e,
      });
      animRef.current = t < 1 ? requestAnimationFrame(step) : null;
    };
    animRef.current = requestAnimationFrame(step);
  }

  function fit(): View | null {
    const el = svgRef.current;
    if (!el) return null;
    const w = el.clientWidth;
    const h = el.clientHeight;
    const k0 = Math.min(w, h) / (2 * (layout.R + 50));
    k0Ref.current = k0;
    return { k: k0, x: w / 2, y: h / 2 };
  }

  function reset() {
    stopAnim();
    const v = fit();
    if (v) setView(v);
  }

  function resetAnimated() {
    const v = fit();
    if (v) animateTo(v);
  }

  function focusOn(x: number, y: number, r: number) {
    if (movedRef.current > 5) return;
    const el = svgRef.current;
    if (!el) return;
    const w = el.clientWidth;
    const h = el.clientHeight;
    const k = Math.min((Math.min(w, h) * 0.78) / (2 * r), k0Ref.current * 30);
    animateTo({ k, x: w / 2 - x * k, y: h / 2 - y * k });
  }

  // fit the whole picture whenever the grouping or filters change
  useEffect(() => {
    reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  // scroll wheel / touchpad = zoom around the pointer
  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      stopAnim();
      const rect = el.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const factor = Math.exp(-e.deltaY * 0.0025);
      setView((v) => {
        const nk = Math.min(Math.max(v.k * factor, k0Ref.current * 0.7), k0Ref.current * 30);
        const ratio = nk / v.k;
        return { k: nk, x: mx - (mx - v.x) * ratio, y: my - (my - v.y) * ratio };
      });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  const rel = view.k / k0Ref.current;
  const levelName =
    sub !== "none"
      ? rel < 1.5
        ? "Overview"
        : rel < 2.5
        ? "Subgroups"
        : "Items"
      : rel < 2.5
      ? "Overview"
      : "Items";

  return (
    <div>
      <div className="zoombar">
        <span>Click a circle to zoom in · scroll to zoom · drag to move · click empty space to zoom out</span>
        <span>
          Level: <b>{levelName}</b> ({rel.toFixed(1)}×)
        </span>
        <button onClick={resetAnimated}>Reset view</button>
      </div>

      <svg
        ref={svgRef}
        className="zoomsvg"
        onPointerDown={(e) => {
          stopAnim();
          drag.current = { x: e.clientX, y: e.clientY };
          movedRef.current = 0;
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          const dx = e.clientX - drag.current.x;
          const dy = e.clientY - drag.current.y;
          movedRef.current += Math.abs(dx) + Math.abs(dy);
          drag.current = { x: e.clientX, y: e.clientY };
          setView((v) => ({ ...v, x: v.x + dx, y: v.y + dy }));
        }}
        onPointerUp={() => {
          drag.current = null;
        }}
        onPointerLeave={() => {
          drag.current = null;
        }}
        onClick={() => {
          if (movedRef.current > 5) return;
          resetAnimated();
        }}
      >
        <g transform={`translate(${view.x},${view.y}) scale(${view.k})`}>
          {layout.nodes.map((n) => (
            <NodeView
              key={n.name}
              node={n}
              depth={0}
              k={view.k}
              rel={rel}
              ox={0}
              oy={0}
              colorOf={colorOf}
              onHover={onHover}
              onFocus={focusOn}
            />
          ))}
        </g>
        {layout.nodes.length === 0 && (
          <text x="20" y="40" fill="#666">
            No items match the filters
          </text>
        )}
      </svg>
    </div>
  );
}