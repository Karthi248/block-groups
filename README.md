# Block Groups

An interactive group and subgroup builder, made with **React + TypeScript** (Vite).

Every row of a dataset is shown as a small coloured square. Squares sit inside boxes, and the boxes are the groups. Instead of a tree, flowchart or menu, you can see every item and exactly where it landed.

**Live demo:** https://block-groups.onrender.com

## Dataset

41 South Indian foods with these columns: `name, category, state, diet, spice, calories`.

## Features

- **Split by a column:** group the squares by category, state or diet.
- **Subgroups:** a second split puts boxes inside boxes (for example, state, then category).
- **Filters with AND / OR:** add rules like `state = Tamil Nadu` and combine them. Matching squares stay bright and the rest fade out.
- **Colour by:** switch between diet (veg / non-veg) and spice level.
- **Details on hover:** hover a square to see the food's name, category, state, diet, spice and calories.
- **Counts:** each group shows how many items it holds, and the filter shows how many items matched.

## Tech

- React
- TypeScript
- Vite
- Plain CSS

## Run it locally

```
npm install
npm run dev
```

Then open http://localhost:5173

## Ideas for next steps

- Drag and drop squares between groups (dnd-kit)
- Save custom groups
- Animations when squares move between boxes