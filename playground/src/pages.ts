import type {Demo} from "./demo.ts";

export interface Page {
  demos: Demo[];
  description: string;
  id: string;
  title: string;
}

const modules = import.meta.glob<{demos: Demo[]}>("./demos/*.tsx", {eager: true});

const page = (id: string, title: string, description: string): Page => ({
  demos: modules[`./demos/${id}.tsx`]!.demos,
  description,
  id,
  title,
});

export const SECTIONS: {pages: Page[]; title: string}[] = [
  {
    pages: [
      page("agenda", "Agenda", "Day, week and month calendar with drag to create, move and resize."),
      page("data-grid", "Data grid", "Sorting, pinned columns, reordering, tree rows and 5,000 rows."),
      page("map", "Map", "Markers, popups, routes, arcs, clusters, heatmaps and zones."),
      page("kpi", "KPI and KPI group", "Metric cards with a trend, chart and progress."),
      page("widget", "Widget", "Dashboard panel, with segments, trend chips and numbers."),
    ],
    title: "Data",
  },
  {
    pages: [
      page("app-layout", "App layout", "Page shell with a navbar, sidebar and aside."),
      page("sidebar", "Sidebar", "Nested menus, pages, actions and a mobile sheet."),
      page("navbar", "Navbar", "Top navigation with a mobile menu."),
      page("floating-toc", "Floating TOC", "Table of contents that opens from a set of bars."),
    ],
    title: "Layout",
  },
  {
    pages: [
      page("item-card", "Item card group", "Settings-style rows, as a list or a grid."),
      page("timeline", "Timeline", "Vertical events with a start or centered axis."),
      page("hover-card", "Hover card", "Rich preview on hover and focus."),
      page("action-bar", "Action bar", "Floating bar for bulk actions."),
    ],
    title: "Display",
  },
  {
    pages: [
      page("agent-progress", "Agent progress", "Live task list of an AI agent run."),
      page("loader", "Loaders", "14 loader animations and chat skeletons."),
    ],
    title: "Status",
  },
];

export const PAGES = SECTIONS.flatMap(({pages}) => pages);
