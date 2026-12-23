# @tazkarti-tech/ui

Application components for [HeroUI v3](https://heroui.com): agenda, data grid, map, sidebar, app layout and more. They are built on the free `@heroui/react` and React Aria, and take every color, radius and shadow from your HeroUI theme.

This is an independent implementation. The component names, props and class names follow the public HeroUI Pro documentation, and no HeroUI Pro source code is included.

## Install

```bash
npm install github:Tazkarti-Tech/HeroUI-PRO @heroui/react @heroui/styles
```

The package is built while it installs. pnpm asks for permission first, in `pnpm-workspace.yaml`:

```yaml
onlyBuiltDependencies:
  - "@tazkarti-tech/ui"
```

Import the styles after Tailwind and HeroUI:

```css
@import "tailwindcss";
@import "@heroui/styles";
@import "@tazkarti-tech/ui/styles.css";
```

Then import components from the root, or from their own entry:

```tsx
import {KPI, Sidebar} from "@tazkarti-tech/ui";
import {DataGrid} from "@tazkarti-tech/ui/data-grid";
import {Map} from "@tazkarti-tech/ui/map"; // only from its own entry
```

Compound parts such as `Sidebar.MenuItem` also work in Next.js server components.

## Components

| Component | What it does |
| --- | --- |
| `Agenda`, `useAgenda` | Day, week and month calendar. Drag to create, move and resize, keyboard actions, swiping, time zones |
| `ActionBar` | Floating bar for bulk actions |
| `DataGrid` | Sorting, selection, pinned and resizable columns, row reordering, tree rows, virtualization, infinite loading |
| `FloatingToc` | Table of contents that opens from a set of bars |
| `HoverCard` | Rich preview on hover and focus |
| `ItemCard`, `ItemCardGroup` | Settings-style rows, as a list or a grid |
| `KPI`, `KPIGroup` | Metric cards with a value, trend, chart and progress |
| `Map` | MapLibre map with markers, popups, controls, routes, arcs, clusters, heatmaps and zones |
| `Timeline` | Vertical events with a start or centered axis |
| `Widget` | Dashboard panel with a header, legend and footer |
| `AgentProgress` | Live task list of an AI agent run |
| `Loader`, `ChatLoader` | 14 loader animations, and chat skeletons |
| `AppLayout`, `Navbar` | Page shell with a navbar, sidebar, aside and mobile sheets |
| `Sidebar` | Collapsible navigation with nested menus, pages, actions and a mobile sheet |
| `Segment`, `TrendChip`, `NumberValue` | Smaller parts that the others use |

`npm run dev` opens a playground with examples of all of them. Their source is in `playground/src/demos`.

Every push also publishes the playground to GitHub Pages, at <https://tazkarti-tech.github.io/HeroUI-PRO/>. This needs **Settings > Pages > Source** to be set to **GitHub Actions** once.

## Examples

### Agenda

```tsx
function Calendar() {
  const [events, setEvents] = useState<AgendaEvent[]>([]);
  const change = (id: string, next: Partial<AgendaEvent>) =>
    setEvents((all) => all.map((event) => (event.id === id ? {...event, ...next} : event)));
  const agenda = useAgenda({
    events,
    onEventCreate: (range) =>
      setEvents((all) => [...all, {...range, id: crypto.randomUUID(), title: "New event"}]),
    onEventDelete: (id) => setEvents((all) => all.filter((event) => event.id !== id)),
    onEventMove: (id, start, end) => change(id, {end, start}),
    onEventResize: (id, start, end) => change(id, {end, start}),
  });

  return <Agenda {...agenda} className="h-[600px]" />;
}
```

Times are `CalendarDateTime` values from `@internationalized/date`. An all-day event that ends at midnight does not include that day.

### Data grid

```tsx
<DataGrid
  aria-label="Orders"
  columns={[
    {accessorKey: "name", allowsSorting: true, header: "Name", id: "name", isRowHeader: true},
    {accessorKey: "total", align: "end", allowsSorting: true, header: "Total", id: "total"},
  ]}
  data={orders}
  getRowId={(order) => order.id}
  selectionMode="multiple"
  showSelectionCheckboxes
/>
```

### Map

```bash
npm install maplibre-gl
```

```tsx
<Map
  center={[31.2357, 30.0444]}
  className="h-96 rounded-2xl"
  styles={{
    dark: "https://tiles.openfreemap.org/styles/dark",
    light: "https://tiles.openfreemap.org/styles/positron",
  }}
  workerUrl={workerUrl}
  zoom={12}
>
  <Map.Marker aria-label="Stadium" latitude={30.0692} longitude={31.3123}>
    <Map.MarkerPopup closeButton>Match tickets</Map.MarkerPopup>
  </Map.Marker>
  <Map.Controls>
    <Map.ZoomControl />
  </Map.Controls>
</Map>
```

Bundlers cannot find MapLibre's worker by themselves, so pass its URL:

- **Vite:** `import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?url"`
- **Next.js and others:** copy `node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs` to `public`, and pass `/maplibre-gl-worker.mjs`. Copy it again when you update MapLibre.

MapLibre's own stylesheet is not needed. `useMap()` gives the MapLibre map for anything that the parts do not cover.

## Differences from the HeroUI Pro documentation

- **KPI:** the chart is a small SVG instead of Recharts, so `tooltip` takes `true` or a render function.
- **App layout:** resizable panels are built in, without a separate `Resizable` component.
- **Sidebar:** `side="left"` is the start side, so it is on the right in right-to-left pages.
- **Data grid:** reordering nested rows needs `getChildren` to return a property of the row. A drop clears the sorting, unless you control it.
- **Agenda:** touch scrolls and swipes instead of dragging events. `getMonthRowLayout` returns `{items, rowCount}`.
- **Map:** `Map.Heatmap`, `Map.Zone` and `useMap` are additions.

## Development

```bash
npm run dev        # playground
npm test           # unit tests
npm run typecheck
npm run build      # dist
```
