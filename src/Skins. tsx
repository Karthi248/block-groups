import { useState } from "react";
import type { ReactNode } from "react";
import type { Food } from "./data";
import type { Skin } from "./dragState";
import { DropZone } from "./DragParts";

type ItemViewProps = {
  skin: Skin;
  food: Food;
  color: string;
  dim: boolean;
  selected: boolean;
};

// how one food looks: a ball, a card or a book
export function ItemView({ skin, food, color, dim, selected }: ItemViewProps) {
  const cls = `dg-item dg-item-${skin}${dim ? " dim" : ""}${selected ? " dg-selected" : ""}`;

  if (skin === "jars") {
    return <div className={cls} style={{ background: color }} title={food.name} />;
  }

  if (skin === "decks") {
    return (
      <div className={cls} title={food.name}>
        <span className="dg-stripe" style={{ background: color }} />
        <span className="dg-cardname">{food.name}</span>
      </div>
    );
  }

  // books get slightly different heights so the shelf looks natural
  const height = 78 + ((food.name.length * 7) % 20);
  return (
    <div className={cls} style={{ background: color, height }} title={food.name}>
      <span className="dg-spine">{food.name}</span>
    </div>
  );
}

type BodyProps = {
  skin: Skin;
  zoneId: string;
  foods: Food[];
  renderItem: (f: Food) => ReactNode;
  isPool?: boolean;
};

// the container that holds the foods: a jar, a deck, a shelf, or the "not grouped" tray
export function Body({ skin, zoneId, foods, renderItem, isPool }: BodyProps) {
  const [open, setOpen] = useState(false);
  const items = foods.map((f) => renderItem(f));

  if (isPool) {
    return (
      <DropZone id={zoneId} className={`dg-tray dg-tray-${skin}`}>
        {items.length === 0 ? <span className="dg-empty">Everything is grouped</span> : items}
      </DropZone>
    );
  }

  if (skin === "jars") {
    return (
      <div className="dg-jar">
        <div className="dg-jar-lid" />
        <DropZone id={zoneId} className="dg-jar-body">
          {items.length === 0 ? <span className="dg-empty">Drop here</span> : items}
        </DropZone>
      </div>
    );
  }

  if (skin === "decks") {
    const top = foods[foods.length - 1];
    return (
      <DropZone id={zoneId} className="dg-deck">
        {foods.length === 0 && <span className="dg-empty">Drop cards here</span>}
        {foods.length > 0 && (
          <button className="dg-mini dg-deck-toggle" onClick={() => setOpen(!open)}>
            {open ? "Close deck" : `Fan out (${foods.length})`}
          </button>
        )}
        {foods.length > 0 && !open && (
          <div className="dg-stack">
            <div className="dg-stack-layer dg-l2" />
            <div className="dg-stack-layer dg-l1" />
            <div className="dg-stack-top">
              <span>{top.name}</span>
              <b>×{foods.length}</b>
            </div>
          </div>
        )}
        {foods.length > 0 && open && <div className="dg-fan">{items}</div>}
      </DropZone>
    );
  }

  return (
    <DropZone id={zoneId} className="dg-shelf">
      <div className="dg-books">
        {items.length === 0 ? <span className="dg-empty">Drop books here</span> : items}
      </div>
      <div className="dg-plank" />
    </DropZone>
  );
}
