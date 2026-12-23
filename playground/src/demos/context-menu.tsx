import type {Demo} from "../demo.ts";
import type {ReactNode} from "react";

import {Copy, Pencil, QrCode, ArrowShapeTurnUpRight, TrashBin} from "@gravity-ui/icons";
import {Button, Header, Kbd, Label} from "@heroui/react";
import {ContextMenu} from "@tazkarti-tech/ui";
import {useState} from "react";

function Area({children, isFocusable}: {children: ReactNode; isFocusable?: boolean}) {
  return (
    <ContextMenu.Trigger
      className="flex h-44 w-full max-w-80 items-center justify-center rounded-2xl border border-dashed border-border p-4 text-center text-sm text-muted"
      tabIndex={isFocusable ? 0 : undefined}
    >
      {children}
    </ContextMenu.Trigger>
  );
}

function Shortcut({children}: {children: string}) {
  return (
    <Kbd slot="keyboard" variant="light">
      <Kbd.Abbr keyValue="command" />
      <Kbd.Content>{children}</Kbd.Content>
    </Kbd>
  );
}

function Standard() {
  const [last, setLast] = useState("");

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <ContextMenu>
        <Area isFocusable>Right-click here, or press and hold on a phone</Area>
        <ContextMenu.Popover>
          <ContextMenu.Menu onAction={(key) => setLast(String(key))}>
            <ContextMenu.Item id="copy" textValue="Copy the code">
              <Copy className="text-muted" />
              <Label>Copy the code</Label>
              <Shortcut>C</Shortcut>
            </ContextMenu.Item>
            <ContextMenu.Item id="show" textValue="Show the QR code">
              <QrCode className="text-muted" />
              <Label>Show the QR code</Label>
            </ContextMenu.Item>
            <ContextMenu.Item id="edit" textValue="Edit">
              <Pencil className="text-muted" />
              <Label>Edit</Label>
              <Shortcut>E</Shortcut>
            </ContextMenu.Item>
            <ContextMenu.Separator />
            <ContextMenu.Item id="cancel" textValue="Cancel the ticket" variant="danger">
              <TrashBin className="text-danger" />
              <Label>Cancel the ticket</Label>
            </ContextMenu.Item>
          </ContextMenu.Menu>
        </ContextMenu.Popover>
      </ContextMenu>
      <p className="text-sm text-muted">{last ? `Last action: ${last}` : "Nothing chosen yet"}</p>
    </div>
  );
}

function Selection() {
  const [columns, setColumns] = useState(new Set(["seat", "price"]));
  const [sort, setSort] = useState(new Set(["date"]));

  return (
    <ContextMenu>
      <Area>Right-click to change the table</Area>
      <ContextMenu.Popover>
        <ContextMenu.Menu>
          <ContextMenu.Section
            selectedKeys={columns}
            selectionMode="multiple"
            onSelectionChange={(keys) => setColumns(new Set(keys as Iterable<string>))}
          >
            <Header>Columns</Header>
            {["Seat", "Price", "Buyer"].map((name) => (
              <ContextMenu.Item key={name} id={name.toLowerCase()} textValue={name}>
                <ContextMenu.ItemIndicator />
                <Label>{name}</Label>
              </ContextMenu.Item>
            ))}
          </ContextMenu.Section>
          <ContextMenu.Separator />
          <ContextMenu.Section
            disallowEmptySelection
            selectedKeys={sort}
            selectionMode="single"
            onSelectionChange={(keys) => setSort(new Set(keys as Iterable<string>))}
          >
            <Header>Sort by</Header>
            {["Date", "Amount"].map((name) => (
              <ContextMenu.Item key={name} id={name.toLowerCase()} textValue={name}>
                <ContextMenu.ItemIndicator type="dot" />
                <Label>{name}</Label>
              </ContextMenu.Item>
            ))}
          </ContextMenu.Section>
        </ContextMenu.Menu>
      </ContextMenu.Popover>
    </ContextMenu>
  );
}

function Controlled() {
  const [isOpen, setOpen] = useState(false);

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <Button size="sm" variant="secondary" onPress={() => setOpen(true)}>
        Open the menu
      </Button>
      <ContextMenu open={isOpen} onOpenChange={setOpen}>
        <Area>The menu is {isOpen ? "open" : "closed"}</Area>
        <ContextMenu.Popover>
          <ContextMenu.Menu>
            <ContextMenu.Item id="one" textValue="Mark as sold out">
              <Label>Mark as sold out</Label>
            </ContextMenu.Item>
            <ContextMenu.Item id="two" textValue="Close the gate">
              <Label>Close the gate</Label>
            </ContextMenu.Item>
          </ContextMenu.Menu>
        </ContextMenu.Popover>
      </ContextMenu>
    </div>
  );
}

export const demos: Demo[] = [
  {component: Standard, id: "default", title: "Right click, long press or Shift+F10"},
  {component: Selection, id: "selection", title: "With sections and selection"},
  {
    component: () => (
      <ContextMenu>
        <Area>Right-click for a menu in a menu</Area>
        <ContextMenu.Popover>
          <ContextMenu.Menu>
            <ContextMenu.Item id="open" textValue="Open the match">
              <Label>Open the match</Label>
            </ContextMenu.Item>
            <ContextMenu.SubmenuTrigger>
              <ContextMenu.Item id="share" textValue="Share">
                <ArrowShapeTurnUpRight className="text-muted" />
                <Label>Share</Label>
                <ContextMenu.SubmenuIndicator />
              </ContextMenu.Item>
              <ContextMenu.Popover>
                <ContextMenu.Menu aria-label="Share">
                  {["Copy the link", "WhatsApp", "Email"].map((name) => (
                    <ContextMenu.Item key={name} id={name} textValue={name}>
                      <Label>{name}</Label>
                    </ContextMenu.Item>
                  ))}
                </ContextMenu.Menu>
              </ContextMenu.Popover>
            </ContextMenu.SubmenuTrigger>
          </ContextMenu.Menu>
        </ContextMenu.Popover>
      </ContextMenu>
    ),
    id: "submenu",
    title: "With a submenu",
  },
  {component: Controlled, id: "controlled", title: "Opened from the outside"},
  {
    component: () => (
      <ContextMenu isDisabled>
        <Area>Disabled: the browser shows its own menu</Area>
        <ContextMenu.Popover>
          <ContextMenu.Menu>
            <ContextMenu.Item id="never">Never shown</ContextMenu.Item>
          </ContextMenu.Menu>
        </ContextMenu.Popover>
      </ContextMenu>
    ),
    id: "disabled",
    title: "Disabled",
  },
];
