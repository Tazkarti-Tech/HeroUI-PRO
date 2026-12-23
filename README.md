# @tazkarti-tech/ui

Application components for [HeroUI v3](https://heroui.com): agenda, data grid, charts, map, sidebar, app layout and more. They are built on the free `@heroui/react` and React Aria, and take every color, radius and shadow from your HeroUI theme.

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
// The map and the charts are only in their own entries, as they need an extra package.
import {Map} from "@tazkarti-tech/ui/map";
import {AreaChart} from "@tazkarti-tech/ui/area-chart";
```

Compound parts such as `Sidebar.MenuItem` also work in Next.js server components.

## Components

| Component | What it does |
| --- | --- |
| `Agenda`, `useAgenda` | Day, week and month calendar. Drag to create, move and resize, keyboard actions, swiping, time zones |
| `ActionBar` | Floating bar for bulk actions |
| `DataGrid` | Sorting, selection, pinned and resizable columns, row reordering, tree rows, virtualization, infinite loading |
| `AreaChart`, `BarChart`, `LineChart`, `ComposedChart` | Charts with axes: stacked, grouped, horizontal, dashed or as a sparkline |
| `PieChart`, `RadarChart`, `RadialChart` | Round charts: donuts, comparisons, gauges and progress rings |
| `ChartTooltip` | The tooltip of all charts, also for your own content |
| `DropZone` | File upload by drag and drop, click or paste, with a list of files and their progress |
| `FloatingToc` | Table of contents that opens from a set of bars |
| `HoverCard` | Rich preview on hover and focus |
| `ItemCard`, `ItemCardGroup` | Settings-style rows, as a list or a grid |
| `KPI`, `KPIGroup` | Metric cards with a value, trend, chart and progress |
| `Map` | MapLibre map with markers, popups, controls, routes, arcs, clusters, heatmaps and zones |
| `Stepper`, `useStepperStep` | Steps in a row or a column, clickable or for display only |
| `Timeline` | Vertical events with a start or centered axis |
| `Widget` | Dashboard panel with a header, legend and footer |
| `ListView` | Rows with selection, actions, drag to reorder and thousands of items |
| `Kanban`, `useKanban`, `useKanbanColumn` | Cards that move between columns by drag or keyboard |
| `FileTree`, `useFileTree`, `useFileTreeDrag` | Nested folders with selection, a filter and drag and drop |
| `Command` | Search palette for pages and actions |
| `ContextMenu` | Right-click or long-press menu, with submenus |
| `Resizable` | Panels with a border that people can drag, which can remember their sizes |
| `Carousel`, `useCarousel` | Slides with arrows, dots and thumbnails |
| `HoloCard` | A card that tilts and shines under the pointer |
| `EmojiPicker` | Searchable emoji with skin tones and categories |
| `CellColorPicker`, `CellSelect`, `CellSlider`, `CellSwitch` | Controls as rows of a settings panel |
| `CheckboxButtonGroup`, `RadioButtonGroup` | Checkboxes and radios as large cards |
| `NativeSelect`, `InlineSelect` | The browser's own select, and a select inside text |
| `NumberStepper` | Plus and minus around a rolling number |
| `Rating` | Stars or other icons, also for averages such as 3.7 |
| `EmojiReactionButton` | Reactions with a count |
| `PressableFeedback` | Ripple, highlight, hold to confirm and progress for any button or card |
| `EmptyState` | What a list shows before it has anything in it |
| `TextShimmer` | A light that runs over a label while work goes on |
| `AgentProgress` | Live task list of an AI agent run |
| `ChatConversation` | Scrolling chat that follows new messages, with a button back to the end |
| `ChatMessage`, `ChatMessageActions` | Messages of a person and of a model, with copy, rating and other buttons |
| `ChatListView` | List of conversations with rename, pin and delete |
| `ChatAttachment`, `ChatAttachmentGroup`, `ChatAttachmentInput` | Files and pictures with their upload, as a row or a stack, by button, drop or paste |
| `ChatSource`, `ChatTool` | Links that an answer is based on, and calls of a tool with their input and output |
| `Reasoning`, `ChainOfThought` | What a model thinks before it answers, as text or as steps |
| `ApprovalCard` | Questions from a model, one at a time |
| `PromptInput`, `PromptSuggestion` | Field for prompts with files, mentions, commands and a queue, and ideas for prompts |
| `ModelSelector` | Pick a model and its effort level |
| `Markdown`, `StreamMarkdown` | Answers with lists, tables and code, also while they are being written |
| `CodeBlock` | Code in color with a copy button |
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

### Charts

```bash
npm install recharts
```

```tsx
<AreaChart aria-label="Visits per month" data={visits} height={300}>
  <AreaChart.Grid />
  <AreaChart.XAxis dataKey="month" />
  <AreaChart.YAxis />
  <AreaChart.Area dataKey="app" name="App" stroke="var(--chart-3)" type="monotone" />
  <AreaChart.Area dataKey="web" name="Web" stroke="var(--chart-5)" type="monotone" />
  <AreaChart.Tooltip />
</AreaChart>
```

The parts are the [Recharts](https://recharts.github.io/en-US/api/) components with defaults for HeroUI, so all of their props work. Version 3.11 or later is needed.

- **Colors:** `--chart-1` to `--chart-5` are shades of your accent, from light to dark. Change them in CSS, or give a series its own `stroke` or `fill`. Series without a color take the shades in a fixed order.
- **Tooltip:** pass `content={<AreaChart.TooltipContent valueFormatter={format} indicator="line" />}`, or build your own with the parts of `ChartTooltip`.
- **Horizontal bars:** set `layout="vertical"`, `dataKey` on the `YAxis`, and add an `XAxis`. Use `<BarChart.XAxis hide />` if you do not want to see it.
- **Gauges:** `<RadialChart.AngleAxis domain={[0, 100]} />` sets the value of a full ring.
- **Right-to-left pages:** time still runs from left to right. Set `reversed` on the `XAxis` and `orientation="right"` on the `YAxis` to mirror a chart.

### Drop zone

```tsx
<DropZone>
  <DropZone.Area onDrop={async (event) => upload(await getDroppedFiles(event))}>
    <DropZone.Icon />
    <DropZone.Label>Drag files here or click to browse</DropZone.Label>
    <DropZone.Trigger />
  </DropZone.Area>
  <DropZone.Input multiple accept="image/*,.pdf" onSelect={(files) => upload([...files])} />
  <DropZone.FileList>
    {uploads.map(({id, name, progress, size, status}) => (
      <DropZone.FileItem key={id} status={status}>
        <DropZone.FileFormatIcon color="red" format="PDF" />
        <DropZone.FileInfo>
          <DropZone.FileName>{name}</DropZone.FileName>
          <DropZone.FileMeta>{formatFileSize(size)}</DropZone.FileMeta>
        </DropZone.FileInfo>
        <DropZone.FileProgress value={progress}>
          <DropZone.FileProgressTrack>
            <DropZone.FileProgressFill />
          </DropZone.FileProgressTrack>
        </DropZone.FileProgress>
        <DropZone.FileRemoveTrigger onPress={() => remove(id)} />
      </DropZone.FileItem>
    ))}
  </DropZone.FileList>
</DropZone>
```

`upload` and `remove` are yours: the component does not send files. Browsers do not apply `accept` to dropped files, so check them with `isAcceptedFile(file, accept)`. `getDroppedFiles` also reads the files in dropped folders.

### Carousel and resizable panels

These two need their own packages, so they are not in the main entry:

```bash
npm install embla-carousel embla-carousel-react   # Carousel
npm install react-resizable-panels                # Resizable
```

```tsx
import {Carousel} from "@tazkarti-tech/ui/carousel";
import {Resizable} from "@tazkarti-tech/ui/resizable";
```

### Chat

`Markdown` and `CodeBlock` need their own packages, so they are not in the main entry:

```bash
npm install shiki                                    # CodeBlock
npm install shiki react-markdown remark-gfm marked   # Markdown
```

```tsx
import {ChatConversation, ChatMessage, PromptInput} from "@tazkarti-tech/ui";
import {StreamMarkdown} from "@tazkarti-tech/ui/markdown";

<ChatMessage.Assistant>
  <ChatMessage.Body>
    <ChatMessage.Content>
      <StreamMarkdown animated isAnimating={isStreaming}>
        {answer}
      </StreamMarkdown>
    </ChatMessage.Content>
  </ChatMessage.Body>
</ChatMessage.Assistant>;
```

The parts only draw the chat. Requests to a model and the storage of messages stay in your app, so any provider works.

### Emoji

`EmojiPicker` shows the emoji that you give it. A list with every emoji up to Unicode 15, with English names and search words, is in an entry of its own because of its size (about 30 kB compressed):

```tsx
import {EMOJI_CATEGORIES, EMOJIS} from "@tazkarti-tech/ui/emoji-data";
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

- **KPI:** `KPI.Chart` is a small SVG instead of Recharts, so `tooltip` takes `true` or a render function. The charts also fit into a KPI card.
- **Charts:** `RadialChart.TooltipContent` names a ring after the `name` of its row.
- **Drop zone:** removed files leave with a CSS animation, so Motion is not needed. `getDroppedFiles`, `isAcceptedFile` and `formatFileSize` are additions.
- **App layout:** resizable panels are built in, so it does not need `react-resizable-panels`.
- **Kanban and holo card:** Motion is not needed, so its props are not accepted.
- **Emoji picker:** `EmojiPicker.Search`, `withSkinTone` and the emoji data are additions.
- **Code block:** `theme` also takes one theme for light and one for dark pages, which is the default.
- **Markdown:** `StreamMarkdown` is written for this package, with `isAnimating`, `animated` and `caret`, so `streamdown` is not needed. `repairMarkdown` is an addition.
- **Chat tool:** input and output are plain text without colors, so that the main entry does not need Shiki.
- **Prompt input:** the queue is dragged without Motion.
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
