import type {AppLayoutProps} from "@tazkarti-tech/ui";
import type {Demo} from "../demo.ts";

import {ChartColumn, Envelope, House, Magnifier, Persons} from "@gravity-ui/icons";
import {Button} from "@heroui/react";
import {AppLayout, KPI, Navbar, Sidebar} from "@tazkarti-tech/ui";
import {useState} from "react";

const PAGES = [
  {icon: <House />, id: "home", label: "Home"},
  {icon: <Envelope />, id: "inbox", label: "Inbox"},
  {icon: <Persons />, id: "guests", label: "Guests"},
  {icon: <ChartColumn />, id: "reports", label: "Reports"},
];

interface NavProps {
  current: string;
  onNavigate: (id: string) => void;
}

function Nav({current, onNavigate}: NavProps) {
  return (
    <>
      <Sidebar.Header>
        <span className="truncate px-2 text-sm font-semibold">Tazkarti</span>
      </Sidebar.Header>
      <Sidebar.Content>
        <Sidebar.Menu aria-label="Main">
          {PAGES.map(({icon, id, label}) => (
            <Sidebar.MenuItem
              key={id}
              id={id}
              isCurrent={id === current}
              onAction={() => onNavigate(id)}
            >
              <Sidebar.MenuIcon>{icon}</Sidebar.MenuIcon>
              <Sidebar.MenuLabel>{label}</Sidebar.MenuLabel>
            </Sidebar.MenuItem>
          ))}
        </Sidebar.Menu>
      </Sidebar.Content>
    </>
  );
}

function Details() {
  return (
    <div className="flex flex-col gap-4 p-5 text-sm">
      <h2 className="font-semibold">Details</h2>
      {["Assignee", "Team", "Priority", "Status"].map((label) => (
        <div key={label} className="flex justify-between">
          <span className="text-muted">{label}</span>
          <span>Normal</span>
        </div>
      ))}
    </div>
  );
}

function Layout(props: AppLayoutProps) {
  const [current, setCurrent] = useState("home");
  const nav = <Nav current={current} onNavigate={setCurrent} />;

  return (
    <AppLayout
      navbar={
        <Navbar maxWidth="full">
          <Navbar.Header>
            <AppLayout.MenuToggle />
            <Sidebar.Trigger />
            <span className="text-sm font-medium">
              {PAGES.find(({id}) => id === current)?.label}
            </span>
            <Navbar.Spacer />
            <Navbar.Content>
              <Button isIconOnly aria-label="Search" size="sm" variant="ghost">
                <Magnifier />
              </Button>
              {props.aside ? (
                <AppLayout.AsideTrigger closedTooltip="Show details" openTooltip="Hide details" />
              ) : null}
            </Navbar.Content>
          </Navbar.Header>
        </Navbar>
      }
      sidebar={
        <>
          <Sidebar>
            {nav}
            {props.sidebarResizable ? null : <Sidebar.Rail />}
          </Sidebar>
          <Sidebar.Mobile>{nav}</Sidebar.Mobile>
        </>
      }
      {...props}
    >
      <div className="grid gap-4 p-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({length: 12}, (_, index) => (
          <KPI key={index}>
            <KPI.Header>
              <KPI.Title>Metric {index + 1}</KPI.Title>
            </KPI.Header>
            <KPI.Content>
              <KPI.Value value={(index + 1) * 1290} />
            </KPI.Content>
          </KPI>
        ))}
      </div>
    </AppLayout>
  );
}

export const demos: Demo[] = [
  {component: () => <Layout />, id: "default", isFullPage: true, title: "Default"},
  {
    component: () => (
      <Layout
        aside={<Details />}
        asideMobile="sheet"
        asideToggleShortcut="mod+."
        footer={<span className="text-sm text-muted">Saved 2 minutes ago</span>}
        scrollMode="content"
        toolbar={<span className="text-sm">Filters</span>}
      />
    ),
    id: "aside",
    isFullPage: true,
    title: "Aside, toolbar and footer",
  },
  {
    component: () => (
      <Layout
        asideResizable
        sidebarResizable
        aside={<Details />}
        asideResizeBehavior="preserve-pixel-size"
        resizableAutoSaveId="demo"
        sidebarCollapsible="offcanvas"
        sidebarDefaultSize="240px"
        sidebarMaxSize="420px"
        sidebarMinSize="180px"
      />
    ),
    id: "resizable",
    isFullPage: true,
    title: "Resizable sidebar and aside",
  },
];
