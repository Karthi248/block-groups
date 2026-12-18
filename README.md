Block Groups

An interactive multi-view visual data explorer and subgroup builder built with React, TypeScript, and Vite.
Instead of rigid trees, flowcharts, or dropdown menus, Block Groups lets you explore datasets across four interactive layouts—from individual color-coded squares and stacked horizontal bars to collapsible panels and zoomable packed circles.
Live Demo: block-groups.onrender.com

Dataset

The prototype currently explores 41 South Indian dishes, structured with the following attributes:
name • category • state • diet • spice • calories

Visualization Views

Switch between four distinct views from the toolbar to inspect the dataset at different levels of detail:
• Blocks: Represents every row as an individual color-coded square nested inside group and subgroup boxes so you can see every item and where it lands.
• Stacked Bars: Aggregates items into proportional horizontal bars segmented and color-coded by attribute values (such as Veg vs. Non-Veg counts).
• Fold Panels: Organizes groups into clean side-by-side panels with - Fold and + Unfold controls to collapse or expand hierarchy levels (Items, subgroups, and groups).
• Zoom Circles: Renders groups and subgroups as interactive nested packed circles—click a circle to zoom in, scroll to zoom, drag to pan, click empty space to zoom out, or click Reset view.

Key Features

• Two-Level Grouping (Split by / Then split by): Organize data by a primary attribute (e.g., State) and nest a secondary attribute inside it (e.g., Category).
• Multi-Rule Filtering (AND / OR): Add custom filter rules like state = Tamil Nadu. Matching items stay bright while non-matching items fade out, alongside a live Matched: X of 41 counter.
• Dynamic Color-Coding (Colour by): Color items by Spice level (1–5 scale) or Diet (Veg / Non-Veg) with an automatically updating legend.
• Interactive Hover Details: Hover over any square or circle to inspect the dish's name, category, state, diet, spice level, and calories.

Tech Stack

• Frontend: React, TypeScript
• Build Tool: Vite
• Styling: Plain CSS

Getting Started

1. Clone the repository
   
git clone <your-repository-url>
cd block-groups

3. Install dependencies
   
npm install

4. Start the development server
   
npm run dev

6. Open http://localhost:5173 in your browser.

Future Updates 

• Drag-and-drop squares between groups using @dnd-kit
• Save and export custom group configurations
• Smooth layout animations when transitioning between views and containers
