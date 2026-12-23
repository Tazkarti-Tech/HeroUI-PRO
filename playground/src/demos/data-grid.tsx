import type {DataGridColumn, DataGridProps} from "@tazkarti-tech/ui";
import type {Demo} from "../demo.ts";

import {File, Folder, FolderOpen, Magnifier} from "@gravity-ui/icons";
import {Button, Chip, Dropdown, Spinner, Switch} from "@heroui/react";
import {DataGrid} from "@tazkarti-tech/ui";
import {useState} from "react";

/* Orders */
interface Order {
  id: string;
  name: string;
  email: string;
  match: string;
  status: "Paid" | "Pending" | "Refunded" | "Failed";
  seats: number;
  total: number;
  placed: Date;
}

const NAMES = [
  "Omar Hassan",
  "Laila Farouk",
  "Youssef Adel",
  "Nour Samir",
  "Mariam Khaled",
  "Karim Nabil",
  "Salma Tarek",
  "Hana Mostafa",
];
const MATCHES = ["Al Ahly v Zamalek", "Pyramids v Ismaily", "Al Masry v Smouha"];
const STATUSES = ["Paid", "Pending", "Refunded", "Failed"] as const;
const COLORS = {Failed: "danger", Paid: "success", Pending: "warning", Refunded: "default"} as const;

const makeOrders = (count: number): Order[] =>
  Array.from({length: count}, (_, index) => {
    const name = NAMES[(index * 5) % NAMES.length]!;

    return {
      email: `${name.split(" ")[0]!.toLowerCase()}@example.com`,
      id: `TZ-${1000 + index}`,
      match: MATCHES[index % 3]!,
      name,
      placed: new Date(2026, 10, 1 + ((index * 7) % 28)),
      seats: 1 + ((index * 3) % 6),
      status: STATUSES[(index * 3) % 4]!,
      total: 150 + ((index * 137) % 2400),
    };
  });

const ORDERS = makeOrders(8);
const egp = new Intl.NumberFormat("en", {currency: "EGP", style: "currency"});

const customer: DataGridColumn<Order> = {
  accessorKey: "name",
  allowsResizing: true,
  allowsSorting: true,
  cell: ({email, name}) => (
    <div className="flex flex-col">
      <span className="truncate font-medium">{name}</span>
      <span className="truncate text-xs text-muted">{email}</span>
    </div>
  ),
  header: "Customer",
  id: "name",
  isRowHeader: true,
  minWidth: 180,
};
const status: DataGridColumn<Order> = {
  accessorKey: "status",
  allowsResizing: true,
  allowsSorting: true,
  cell: (order) => (
    <Chip color={COLORS[order.status]} size="sm" variant="soft">
      {order.status}
    </Chip>
  ),
  header: "Status",
  id: "status",
  minWidth: 120,
};
const total: DataGridColumn<Order> = {
  accessorKey: "total",
  align: "end",
  allowsResizing: true,
  allowsSorting: true,
  cell: (order) => <span className="font-medium tabular-nums">{egp.format(order.total)}</span>,
  header: "Total",
  id: "total",
  minWidth: 130,
};
const columns: DataGridColumn<Order>[] = [
  customer,
  {accessorKey: "id", allowsResizing: true, header: "Order", id: "id", minWidth: 110},
  {accessorKey: "match", allowsResizing: true, header: "Match", id: "match", minWidth: 190},
  status,
  {accessorKey: "seats", align: "center", allowsSorting: true, header: "Seats", id: "seats", minWidth: 90},
  total,
  {accessorKey: "placed", allowsSorting: true, header: "Placed", id: "placed", minWidth: 130},
];
const actions: DataGridColumn<Order> = {
  align: "end",
  cell: ({name}) => (
    <Dropdown>
      <Button isIconOnly aria-label={`Actions for ${name}`} size="sm" variant="tertiary">
        ⋮
      </Button>
      <Dropdown.Popover>
        <Dropdown.Menu>
          <Dropdown.Item id="view">View</Dropdown.Item>
          <Dropdown.Item id="refund">Refund</Dropdown.Item>
        </Dropdown.Menu>
      </Dropdown.Popover>
    </Dropdown>
  ),
  header: "",
  id: "actions",
  pinned: "end",
  width: 68,
};

function Orders(props: Partial<DataGridProps<Order>>) {
  return (
    <DataGrid
      aria-label="Orders"
      columns={columns}
      data={ORDERS}
      getRowId={(order) => order.id}
      {...props}
    />
  );
}

const orderColumns = [...columns, actions];
const pinnedColumns = [{...customer, pinned: "start" as const}, ...columns.slice(1), actions];

/* Files */
interface FileRow {
  id: string;
  name: string;
  size: string;
  type: "Folder" | "Text" | "Image";
  children?: FileRow[];
}

const FILES: FileRow[] = [
  {
    children: [
      {
        children: [
          {id: "3", name: "Brief.md", size: "12 KB", type: "Text"},
          {id: "4", name: "Budget.csv", size: "4 KB", type: "Text"},
        ],
        id: "2",
        name: "Season 2027",
        size: "2 items",
        type: "Folder",
      },
      {id: "5", name: "Notes.md", size: "8 KB", type: "Text"},
    ],
    id: "1",
    name: "Documents",
    size: "2 items",
    type: "Folder",
  },
  {
    children: [{id: "7", name: "Stadium.jpg", size: "2.4 MB", type: "Image"}],
    id: "6",
    name: "Photos",
    size: "1 item",
    type: "Folder",
  },
  {id: "8", name: "readme.txt", size: "1 KB", type: "Text"},
];

const fileColumns: DataGridColumn<FileRow>[] = [
  {
    accessorKey: "name",
    allowsSorting: true,
    cell: ({name, type}) => (
      <span className="flex items-center gap-2 font-medium">
        {type === "Folder" ? <Folder className="text-warning" /> : <File />}
        {name}
      </span>
    ),
    header: "Name",
    id: "name",
    isRowHeader: true,
  },
  {
    accessorKey: "type",
    cell: ({type}) => (
      <Chip color={type === "Folder" ? "warning" : "default"} size="sm" variant="soft">
        {type}
      </Chip>
    ),
    header: "Type",
    id: "type",
  },
  {accessorKey: "size", align: "end", header: "Size", id: "size"},
];

function Tree() {
  const [files, setFiles] = useState(FILES);

  return (
    <DataGrid
      showSelectionCheckboxes
      aria-label="Files"
      columns={fileColumns}
      data={files}
      defaultExpandedKeys={["1", "2"]}
      getChildren={(file) => file.children}
      getRowId={(file) => file.id}
      selectionMode="multiple"
      onReorder={({reorderedData}) => setFiles(reorderedData)}
    />
  );
}

function Reorder() {
  const [orders, setOrders] = useState(ORDERS);

  return (
    <Orders
      columns={[customer, status, total]}
      data={orders}
      onReorder={({reorderedData}) => setOrders(reorderedData)}
    />
  );
}

/* Loading */
function Infinite() {
  const [count, setCount] = useState(12);
  const [isLoading, setLoading] = useState(false);
  const [orders] = useState(() => makeOrders(60));

  return (
    <Orders
      stickyHeader
      data={orders.slice(0, count)}
      isLoadingMore={isLoading}
      loadMoreContent={<Spinner size="sm" />}
      scrollContainerClassName="max-h-[360px]"
      onLoadMore={
        count < orders.length
          ? () => {
              setLoading(true);
              setTimeout(() => {
                setCount((current) => current + 12);
                setLoading(false);
              }, 600);
            }
          : undefined
      }
    />
  );
}

/* Editing */
function Editable() {
  const [tiers, setTiers] = useState([
    {id: "vip", isOpen: true, name: "VIP"},
    {id: "first", isOpen: true, name: "First class"},
    {id: "second", isOpen: false, name: "Second class"},
  ]);
  const update = (id: string, change: Partial<(typeof tiers)[number]>) =>
    setTiers((current) => current.map((tier) => (tier.id === id ? {...tier, ...change} : tier)));

  return (
    <DataGrid
      aria-label="Ticket tiers"
      columns={[
        {
          cell: ({id, name}) => (
            <input
              aria-label="Name"
              className="w-full rounded-lg bg-default px-2 py-1 outline-none focus-visible:outline-2 focus-visible:outline-focus"
              value={name}
              onChange={(event) => update(id, {name: event.target.value})}
            />
          ),
          header: "Tier",
          id: "name",
          isRowHeader: true,
        },
        {
          align: "end",
          cell: ({id, isOpen, name}) => (
            <Switch
              aria-label={`Sell ${name}`}
              isSelected={isOpen}
              size="sm"
              onChange={(value) => update(id, {isOpen: value})}
            >
              <Switch.Content>
                <Switch.Control>
                  <Switch.Thumb />
                </Switch.Control>
              </Switch.Content>
            </Switch>
          ),
          header: "On sale",
          id: "open",
        },
      ]}
      data={tiers}
      getRowId={(tier) => tier.id}
    />
  );
}

export const demos: Demo[] = [
  {
    component: () => (
      <Orders
        allowsColumnResize
        showSelectionCheckboxes
        columns={orderColumns}
        defaultSelectedKeys={new Set(["TZ-1001"])}
        defaultSortDescriptor={{column: "name", direction: "ascending"}}
        footer={<span className="text-xs text-muted">8 orders</span>}
        selectionMode="multiple"
      />
    ),
    id: "default",
    title: "Sorting, selection and resizing",
  },
  {
    component: () => (
      <Orders
        showSelectionCheckboxes
        columns={pinnedColumns}
        contentClassName="min-w-[1200px]"
        selectionMode="multiple"
      />
    ),
    id: "pinned",
    title: "Pinned columns",
  },
  {component: Tree, id: "tree", title: "Tree, with reordering"},
  {component: Reorder, id: "reorder", title: "Reordering"},
  {component: Infinite, id: "infinite", title: "Sticky header and loading"},
  {
    component: () => {
      const [orders] = useState(() => makeOrders(5000));

      return (
        <Orders
          allowsColumnResize
          showSelectionCheckboxes
          virtualized
          columns={pinnedColumns}
          contentClassName="h-[400px] overflow-auto"
          data={orders}
          rowHeight={58}
          selectionMode="multiple"
        />
      );
    },
    id: "virtualized",
    title: "5,000 rows",
  },
  {component: Editable, id: "editable", title: "Editable cells"},
  {
    component: () => (
      <Orders
        data={[]}
        renderEmptyState={() => (
          <>
            <FolderOpen className="mb-2 size-6" />
            <span className="text-foreground">No orders yet</span>
            <span>Orders appear here once tickets are on sale.</span>
          </>
        )}
        variant="secondary"
      />
    ),
    id: "empty",
    title: "Empty",
  },
  {
    component: () => (
      <Orders
        columns={[{...customer, header: ({sortDirection}) => `Customer (${sortDirection ?? "unsorted"})`}, status, total]}
        disabledKeys={["TZ-1002"]}
        footer={<Magnifier />}
        selectionBehavior="replace"
        selectionMode="single"
        variant="secondary"
        verticalAlign="top"
      />
    ),
    id: "secondary",
    title: "Secondary, single selection",
  },
];
