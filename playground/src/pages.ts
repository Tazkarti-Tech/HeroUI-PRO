import type {Demo} from "./demo.ts";

export interface Page {
  description: string;
  id: string;
  /** Loads the examples when their page is opened. Returns the same promise each time. */
  load: () => Promise<{demos: Demo[]}>;
  title: string;
}

const modules = import.meta.glob<{demos: Demo[]}>("./demos/*.tsx");

function page(id: string, title: string, description: string): Page {
  let promise: ReturnType<Page["load"]> | undefined;

  return {
    description,
    id,
    load: () => (promise ??= modules[`./demos/${id}.tsx`]!()),
    title,
  };
}

export const SECTIONS: {pages: Page[]; title: string}[] = [
  {
    pages: [
      page("agenda", "Agenda", "Day, week and month calendar with drag to create, move and resize."),
      page("data-grid", "Data grid", "Sorting, pinned columns, reordering, tree rows and 5,000 rows."),
      page("map", "Map", "Markers, popups, routes, arcs, clusters, heatmaps and zones."),
      page("kpi", "KPI and KPI group", "Metric cards with a trend, chart and progress."),
      page("widget", "Widget", "Dashboard panel, with segments, trend chips and numbers."),
      page("list-view", "List view", "Rows with selection, actions and thousands of items."),
      page("kanban", "Kanban", "Cards that move between columns by drag or keyboard."),
    ],
    title: "Data",
  },
  {
    pages: [
      page("area-chart", "Area chart", "Trends with gradient fills, stacked or as a sparkline."),
      page("bar-chart", "Bar chart", "Grouped, stacked and horizontal bars."),
      page("line-chart", "Line chart", "Trends of one or more series."),
      page("composed-chart", "Composed chart", "Bars, lines and areas in one plot."),
      page("pie-chart", "Pie chart", "Pies, donuts with a label and nested donuts."),
      page("radar-chart", "Radar chart", "Several measures around a center."),
      page("radial-chart", "Radial chart", "Rings, gauges and progress."),
      page("chart-tooltip", "Chart tooltip", "The tooltip of all charts, also for your own."),
    ],
    title: "Charts",
  },
  {
    pages: [
      page("app-layout", "App layout", "Page shell with a navbar, sidebar and aside."),
      page("sidebar", "Sidebar", "Nested menus, pages, actions and a mobile sheet."),
      page("stepper", "Stepper", "Progress through numbered steps, in a row or a column."),
      page("navbar", "Navbar", "Top navigation with a mobile menu."),
      page("resizable", "Resizable", "Panels with a border that people can drag."),
      page("command", "Command", "Search palette for pages and actions."),
      page("file-tree", "File tree", "Nested folders with selection and drag and drop."),
      page("floating-toc", "Floating TOC", "Table of contents that opens from a set of bars."),
    ],
    title: "Layout",
  },
  {
    pages: [
      page("cells", "Settings cells", "Color picker, select, slider and switch as rows of a panel."),
      page("button-groups", "Button groups", "Checkboxes and radios as large cards."),
      page("selects", "Native and inline select", "The browser's own select, and one inside text."),
      page("number-stepper", "Number stepper", "Plus and minus around a rolling number."),
      page("rating", "Rating", "Stars or other icons, also for averages."),
      page("emoji-picker", "Emoji picker", "Searchable grid with skin tones and categories."),
      page("emoji-reaction-button", "Emoji reaction button", "Reactions with a count."),
      page("pressable-feedback", "Pressable feedback", "Ripple, highlight, hold and progress."),
    ],
    title: "Forms",
  },
  {
    pages: [
      page("item-card", "Item card group", "Settings-style rows, as a list or a grid."),
      page("timeline", "Timeline", "Vertical events with a start or centered axis."),
      page("carousel", "Carousel", "Slides with arrows, dots and thumbnails."),
      page("holo-card", "Holo card", "A card that tilts and shines under the pointer."),
      page("context-menu", "Context menu", "Right-click or long-press menu with submenus."),
      page("drop-zone", "Drop zone", "File upload by drag and drop, with progress."),
      page("hover-card", "Hover card", "Rich preview on hover and focus."),
      page("action-bar", "Action bar", "Floating bar for bulk actions."),
      page("empty-state", "Empty state", "What a list shows before it has anything in it."),
    ],
    title: "Display",
  },
  {
    pages: [
      page("chat-conversation", "Chat conversation", "Messages that follow new text until you scroll up."),
      page("chat-message", "Chat message", "Bubbles, replies and cards."),
      page("chat-message-actions", "Chat message actions", "Copy, rate and retry a reply."),
      page("chat-list-view", "Chat list view", "Recent chats, for a sidebar."),
      page("chat-attachment", "Chat attachment", "Files and pictures, with their upload."),
      page("chat-source", "Chat source", "Links and files that an answer is based on."),
      page("chat-tool", "Chat tool", "Tool calls with their input, result and approval."),
      page("reasoning", "Reasoning", "What a model thinks, open while it streams."),
      page("chain-of-thought", "Chain of thought", "The steps of an agent."),
      page("approval-card", "Approval card", "Questions and approvals before an agent goes on."),
      page("markdown", "Markdown", "Answers with lists, tables and code, also while they are being written."),
      page("code-block", "Code block", "Code in colour, with a copy button."),
      page("prompt-input", "Prompt input", "The field to write to a model, with files, mentions and a queue."),
      page("model-selector", "Model selector", "Pick a model and how hard it should think."),
      page("prompt-suggestion", "Prompt suggestion", "Starters for an empty chat."),
    ],
    title: "AI chat",
  },
  {
    pages: [
      page("agent-progress", "Agent progress", "Live task list of an AI agent run."),
      page("text-shimmer", "Text shimmer", "A light that runs over a label while work goes on."),
      page("loader", "Loaders", "14 loader animations and chat skeletons."),
    ],
    title: "Status",
  },
];

export const PAGES = SECTIONS.flatMap(({pages}) => pages);
