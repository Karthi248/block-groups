# Block Groups

An interactive **multi-view visual data explorer** and **subgroup builder** built with **React**, **TypeScript**, and **Vite**.

Instead of rigid trees, flowcharts, or dropdown menus, **Block Groups** lets you explore datasets across four interactive layouts while keeping track of every single item and where it lands.

**Live Demo:** [https://onrender.com](https://onrender.com)

---

## Dataset

The prototype explores **41 South Indian dishes** with the following columns:

`name` • `category` • `state` • `diet` • `spice` • `calories`

---

## Visualization Views

### 1. Blocks
- Represents every row in the dataset as an individual **color-coded square**.
- Squares sit inside nested **group** and **subgroup** boxes so you can see every item and where it lands.

### 2. Stacked Bars
- Aggregates items into **proportional horizontal bars** segmented by attribute values.
- Displays exact **item counts** inside each color-coded segment (such as **Veg** vs. **Non-Veg** breakdowns).

### 3. Fold Panels
- Organizes groups into clean **side-by-side vertical panels**.
- Includes **`- Fold`** and **`+ Unfold`** controls to collapse or expand hierarchy levels (**Items**, **subgroups**, and **groups**).

### 4. Zoom Circles
- Renders groups and subgroups as interactive **nested packed circles**.
- Supports **clicking a circle to zoom in**, **scrolling to zoom**, **dragging to pan**, **clicking empty space to zoom out**, and clicking **Reset view**.

---

## Key Features

- **Two-Level Grouping (`Split by` / `Then split by`):** Organize data by a primary column (such as **State**) and nest a secondary column inside it (such as **Category**).
- **Multi-Rule Filtering (`AND` / `OR`):** Add custom filter rules like `state = Tamil Nadu`. Matching items stay **bright** while non-matching items **fade out**, alongside a live **`Matched: X of 41`** counter.
- **Dynamic Color-Coding (`Colour by`):** Color items by **Spice level** (1–5 scale) or **Diet** (**Veg** / **Non-Veg**) with an automatically updating legend.
- **Interactive Hover Details:** Hover over any square or circle to inspect the dish's **name**, **category**, **state**, **diet**, **spice level**, and **calories**.

---

## Tech Stack

- **React**
- **TypeScript**
- **Vite**
- **Plain CSS**

---

## Run It Locally

```
npm install
npm run dev
```

Then open `http://localhost:5173` in your browser.

---

## Roadmap

- [ ] **Drag and drop** squares between groups (`@dnd-kit`)
- [ ] **Save** custom group configurations
- [ ] **Smooth animations** when squares move between boxes
- [ ] 
