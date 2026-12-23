import type {ReactNode} from "react";
import type {Demo} from "../demo.ts";

import {
  Bell,
  BookOpen,
  Calendar,
  ChartColumn,
  ChevronsExpandVertical,
  CircleQuestion,
  Ellipsis,
  Envelope,
  FileText,
  Gear,
  House,
  Magnifier,
  PencilToSquare,
  Person,
  Plus,
  Sparkles,
  SquareListUl,
  TrashBin,
} from "@gravity-ui/icons";
import {Avatar, Button, Chip, Dropdown, Kbd} from "@heroui/react";
import {Segment, Sidebar, useSidebarPages} from "@tazkarti-tech/ui";
import {useState} from "react";

function Logo({name}: {name: string}) {
  return (
    <div className="flex items-center gap-3 px-2">
      <span className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-accent text-xs font-bold text-accent-foreground">
        {name[0]}
      </span>
      <span className="truncate text-sm font-semibold in-data-[state=collapsed]:sr-only">
        {name}
      </span>
    </div>
  );
}

interface ItemProps {
  children?: ReactNode;
  chip?: ReactNode;
  icon?: ReactNode;
  id: string;
  isCurrent?: boolean;
  label: string;
  onAction?: () => void;
}

const Item = Sidebar.MenuItem;

function renderItem({children, chip, icon, id, isCurrent, label, onAction}: ItemProps) {
  return (
    <Item key={id} id={id} isCurrent={isCurrent} onAction={onAction}>
      {icon ? <Sidebar.MenuIcon>{icon}</Sidebar.MenuIcon> : null}
      <Sidebar.MenuLabel>
        {label}
        {children ? <Sidebar.MenuTrigger /> : null}
      </Sidebar.MenuLabel>
      {chip ? <Sidebar.MenuChip>{chip}</Sidebar.MenuChip> : null}
      {children ? <Sidebar.Submenu>{children}</Sidebar.Submenu> : null}
    </Item>
  );
}

function BasicContent({current, setCurrent}: {current: string; setCurrent: (id: string) => void}) {
  const item = (props: ItemProps) =>
    renderItem({...props, isCurrent: props.id === current, onAction: () => setCurrent(props.id)});

  return (
    <>
      <Sidebar.Header>
        <Logo name="Tazkarti" />
      </Sidebar.Header>
      <Sidebar.Content>
        <Sidebar.Group>
          <Sidebar.Menu aria-label="Main" defaultExpandedKeys={["analytics"]}>
            {item({icon: <House />, id: "dashboard", label: "Dashboard"})}
            {renderItem({
              children: (
                <>
                  {item({id: "overview", label: "Overview"})}
                  {item({id: "reports", label: "Reports"})}
                  {item({id: "conversions", label: "Conversions"})}
                </>
              ),
              icon: <ChartColumn />,
              id: "analytics",
              label: "Analytics",
            })}
            {item({
              chip: (
                <Chip color="success" size="sm" variant="soft">
                  New
                </Chip>
              ),
              icon: <SquareListUl />,
              id: "tracker",
              label: "Tracker",
            })}
            {renderItem({
              children: (
                <>
                  {item({id: "general", label: "General"})}
                  {item({id: "billing", label: "Billing"})}
                </>
              ),
              icon: <Gear />,
              id: "settings",
              label: "Settings",
            })}
          </Sidebar.Menu>
        </Sidebar.Group>
      </Sidebar.Content>
      <Sidebar.Footer>
        <Sidebar.Menu aria-label="Help">
          {item({icon: <CircleQuestion />, id: "help", label: "Help & Information"})}
        </Sidebar.Menu>
      </Sidebar.Footer>
    </>
  );
}

function Basic(props: React.ComponentProps<typeof Sidebar.Provider>) {
  const [current, setCurrent] = useState("dashboard");

  return (
    <Sidebar.Provider {...props}>
      <Sidebar>
        <BasicContent current={current} setCurrent={setCurrent} />
        <Sidebar.Rail />
      </Sidebar>
      <Sidebar.Mobile>
        <BasicContent current={current} setCurrent={setCurrent} />
      </Sidebar.Mobile>
      <Sidebar.Main>
        <div className="flex h-16 items-center gap-3 px-4">
          <Sidebar.Trigger />
          <span className="text-sm font-medium capitalize">{current}</span>
        </div>
        <p className="px-6 text-sm text-muted">
          Press Cmd+B or Ctrl+B to toggle. Below 768px the sidebar opens as a sheet.
        </p>
      </Sidebar.Main>
    </Sidebar.Provider>
  );
}

function MoreActions({label}: {label: string}) {
  return (
    <Sidebar.MenuActions>
      <Dropdown>
        <Sidebar.MenuAction aria-label={`Actions for ${label}`}>
          <Ellipsis />
        </Sidebar.MenuAction>
        <Dropdown.Popover placement="bottom start">
          <Dropdown.Menu>
            <Dropdown.Item id="rename">Rename</Dropdown.Item>
            <Dropdown.Item id="share">Share</Dropdown.Item>
            <Dropdown.Item id="delete" variant="danger">
              Delete
            </Dropdown.Item>
          </Dropdown.Menu>
        </Dropdown.Popover>
      </Dropdown>
    </Sidebar.MenuActions>
  );
}

function ComplexContent() {
  const [current, setCurrent] = useState("onboarding");
  const doc = (id: string, label: string, icon = <FileText />) => (
    <Item key={id} id={id} isCurrent={id === current} onAction={() => setCurrent(id)}>
      <Sidebar.MenuIcon>{icon}</Sidebar.MenuIcon>
      <Sidebar.MenuLabel>{label}</Sidebar.MenuLabel>
      <MoreActions label={label} />
    </Item>
  );

  return (
    <>
      <Sidebar.Header>
        <div className="flex items-center gap-2 px-2">
          <span className="flex size-5 items-center justify-center rounded-md bg-warning text-xs font-bold text-warning-foreground">
            T
          </span>
          <span className="me-auto text-sm font-semibold">Tazkarti</span>
          <Button isIconOnly aria-label="New page" size="sm" variant="ghost">
            <PencilToSquare />
          </Button>
        </div>
        <Segment aria-label="View" defaultSelectedKey="home" size="sm" variant="ghost">
          <Segment.Item id="home">
            <House />
            Home
          </Segment.Item>
          <Segment.Item aria-label="Calendar" id="calendar">
            <Calendar />
          </Segment.Item>
          <Segment.Item aria-label="Agents" id="agents">
            <Sparkles />
          </Segment.Item>
          <Segment.Item aria-label="Inbox" id="inbox">
            <Envelope />
          </Segment.Item>
        </Segment>
      </Sidebar.Header>
      <Sidebar.Content>
        <Sidebar.Group>
          <Sidebar.GroupLabel>Recents</Sidebar.GroupLabel>
          <Sidebar.Menu>
            {doc("user-settings", "User Settings")}
            {doc("onboarding", "Onboarding Flow")}
            {doc("api", "API Gateway")}
            {doc("theme", "Theme Builder with a very long page name")}
          </Sidebar.Menu>
        </Sidebar.Group>
        <Sidebar.Group>
          <Sidebar.GroupLabel>Favorites</Sidebar.GroupLabel>
          <Sidebar.Menu>
            {doc("tutorials", "Tutorials", <BookOpen />)}
            {doc("tasks", "My Tasks", <SquareListUl />)}
          </Sidebar.Menu>
        </Sidebar.Group>
        <Sidebar.Group>
          <Sidebar.GroupLabel>
            Agents{" "}
            <Chip size="sm" variant="tertiary">
              Beta
            </Chip>
          </Sidebar.GroupLabel>
          <Sidebar.Menu>
            {doc("personal", "Personal", <Person />)}
            {renderItem({icon: <Plus />, id: "add", label: "Add new"})}
          </Sidebar.Menu>
        </Sidebar.Group>
        <Sidebar.Group>
          <Sidebar.GroupLabel>Teamspaces</Sidebar.GroupLabel>
          <Sidebar.Menu defaultExpandedKeys={["hq", "projects"]} showGuideLines="hover">
            {renderItem({
              children: (
                <>
                  {doc("hq-home", "Home", <House />)}
                  {renderItem({
                    children: (
                      <>
                        {doc("website", "Website")}
                        {doc("mobile", "Mobile app")}
                      </>
                    ),
                    icon: <FileText />,
                    id: "projects",
                    label: "Projects",
                  })}
                </>
              ),
              icon: <House />,
              id: "hq",
              label: "Tazkarti HQ",
            })}
          </Sidebar.Menu>
        </Sidebar.Group>
      </Sidebar.Content>
      <Sidebar.Footer className="border-t border-separator">
        <Sidebar.Menu aria-label="Workspace">
          {renderItem({
            chip: "12",
            icon: <Bell />,
            id: "updates",
            label: "Updates",
          })}
          {renderItem({icon: <TrashBin />, id: "trash", label: "Trash"})}
        </Sidebar.Menu>
        <div className="flex items-center gap-2 px-1">
          <Button className="flex-1 justify-start" size="sm" variant="tertiary">
            <Magnifier />
            Search
            <Kbd className="ms-auto">
              <Kbd.Abbr keyValue="command" />
              <Kbd.Content>K</Kbd.Content>
            </Kbd>
          </Button>
          <Avatar size="sm">
            <Avatar.Fallback>NA</Avatar.Fallback>
          </Avatar>
        </div>
      </Sidebar.Footer>
    </>
  );
}

function MainPage() {
  const {setActiveValue} = useSidebarPages();

  return (
    <Sidebar.Menu aria-label="Main">
      {renderItem({icon: <House />, id: "overview", isCurrent: true, label: "Overview"})}
      {renderItem({icon: <ChartColumn />, id: "analytics", label: "Analytics"})}
      {renderItem({
        icon: <Gear />,
        id: "settings",
        label: "Settings",
        onAction: () => setActiveValue("settings"),
      })}
    </Sidebar.Menu>
  );
}

function SettingsPage() {
  const {setActiveValue} = useSidebarPages();

  return (
    <Sidebar.Menu aria-label="Settings">
      {renderItem({
        icon: <ChevronsExpandVertical />,
        id: "back",
        label: "Back",
        onAction: () => setActiveValue("main"),
      })}
      {renderItem({id: "profile", label: "Profile"})}
      {renderItem({id: "team", label: "Team"})}
      {renderItem({id: "billing", label: "Billing"})}
    </Sidebar.Menu>
  );
}

export const demos: Demo[] = [
  {component: () => <Basic />, id: "default", isFullPage: true, title: "Default"},
  {
    component: () => <Basic defaultOpen={false} />,
    id: "rail",
    isFullPage: true,
    title: "Icon rail",
  },
  {
    component: () => (
      <Sidebar.Provider
        collapsible="offcanvas"
        style={{"--spacing": "0.2rem"} as React.CSSProperties}
      >
        <Sidebar>
          <ComplexContent />
          <Sidebar.Rail />
        </Sidebar>
        <Sidebar.Mobile style={{"--spacing": "0.2rem"} as React.CSSProperties}>
          <ComplexContent />
        </Sidebar.Mobile>
        <Sidebar.Main>
          <div className="flex h-12 items-center gap-3 px-4">
            <Sidebar.Trigger />
            <span className="text-sm font-medium">Roadmap</span>
          </div>
        </Sidebar.Main>
      </Sidebar.Provider>
    ),
    id: "complex",
    isFullPage: true,
    title: "Complex",
  },
  {
    component: () => <Basic collapsible="offcanvas" variant="floating" />,
    id: "floating",
    isFullPage: true,
    title: "Floating",
  },
  {
    component: () => <Basic side="right" variant="inset" />,
    id: "inset-right",
    isFullPage: true,
    title: "Inset, on the right",
  },
  {
    component: () => (
      <Sidebar.Provider>
        <Sidebar>
          <Sidebar.Header>
            <Logo name="Tazkarti" />
          </Sidebar.Header>
          <Sidebar.Content>
            <Sidebar.Pages>
              <Sidebar.Page value="main">
                <MainPage />
              </Sidebar.Page>
              <Sidebar.Page value="settings">
                <SettingsPage />
              </Sidebar.Page>
            </Sidebar.Pages>
          </Sidebar.Content>
        </Sidebar>
        <Sidebar.Main />
      </Sidebar.Provider>
    ),
    id: "pages",
    isFullPage: true,
    title: "Pages",
  },
];
