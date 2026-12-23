import type {Demo} from "./demo.ts";
import type {Page} from "./pages.ts";
import type {ReactNode} from "react";

import "../../src/tokens.css";
import "./styles.css";
import "./component-styles.ts";

import {Moon, Sun} from "@gravity-ui/icons";
import {Button, I18nProvider} from "@heroui/react";
import {AppLayout, ItemCard, Navbar, Sidebar} from "@tazkarti-tech/ui";
import {StrictMode, Suspense, use, useEffect, useRef, useState, useSyncExternalStore} from "react";
import {createRoot} from "react-dom/client";

import {PAGES, SECTIONS} from "./pages.ts";

const useHash = () =>
  useSyncExternalStore(
    (notify) => {
      window.addEventListener("hashchange", notify);

      return () => window.removeEventListener("hashchange", notify);
    },
    () => window.location.hash.replace(/^#\/?/, ""),
  );

/** Mounts its content when it comes near the viewport, as a page may have eight maps. */
function Lazily({children}: {children: ReactNode}) {
  const ref = useRef<HTMLDivElement>(null);
  const [isNear, setNear] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setNear(true);
      },
      {rootMargin: "300px"},
    );

    observer.observe(ref.current!);

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className="relative flex min-h-60 items-center justify-center overflow-x-auto rounded-2xl border border-border bg-background p-4 sm:p-8"
    >
      {isNear ? children : null}
    </div>
  );
}

interface ExampleProps {
  demo: Demo;
  frameQuery: string;
  pageId: string;
}

function Example({demo, frameQuery, pageId}: ExampleProps) {
  const url = `#/${pageId}/${demo.id}`;

  return (
    <section className="flex flex-col gap-3">
      <h2 className="flex items-baseline justify-between gap-4 text-sm font-medium">
        {demo.title}
        <a
          className="shrink-0 font-normal text-muted hover:text-foreground"
          href={`?${frameQuery}${url}`}
          rel="noreferrer"
          target="_blank"
        >
          Open alone
        </a>
      </h2>
      {demo.isFullPage || demo.isFramed ? (
        <iframe
          className={`w-full rounded-2xl border border-border ${demo.isFramed ? "h-80" : "h-160"}`}
          loading="lazy"
          src={`?${frameQuery}${url}`}
          title={demo.title}
        />
      ) : (
        <Lazily>
          <demo.component />
        </Lazily>
      )}
    </section>
  );
}

const Examples = ({frameQuery, page}: {frameQuery: string; page: Page}) =>
  use(page.load()).demos.map((demo) => (
    <Example key={demo.id} demo={demo} frameQuery={frameQuery} pageId={page.id} />
  ));

function SingleDemo({demoId, page}: {demoId: string; page: Page}) {
  const demo = use(page.load()).demos.find(({id}) => id === demoId);

  if (!demo) return <p className="p-8">This example does not exist.</p>;

  return (
    <main
      className={
        demo.isFullPage ? "" : "flex min-h-dvh items-center justify-center bg-background p-8"
      }
      data-demo={demo.id}
    >
      <demo.component />
    </main>
  );
}

const Overview = () => (
  <>
    <header className="flex max-w-2xl flex-col gap-3">
      <h1 className="text-3xl font-semibold tracking-tight">Tazkarti UI</h1>
      <p className="text-muted">
        Application components for HeroUI v3, with light and dark themes, right-to-left layouts and
        full keyboard support. This is an independent project that is not affiliated with HeroUI.
      </p>
    </header>
    {SECTIONS.map(({pages, title}) => (
      <section key={title} className="flex flex-col gap-3">
        <h2 className="text-sm font-medium text-muted">{title}</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {pages.map(({description, id, title: name}) => (
            <a
              key={id}
              className="rounded-3xl outline-none focus-visible:ring-2 focus-visible:ring-focus"
              href={`#/${id}`}
            >
              <ItemCard className="h-full transition-colors hover:bg-surface-secondary">
                <ItemCard.Content>
                  <ItemCard.Title>{name}</ItemCard.Title>
                  <ItemCard.Description>{description}</ItemCard.Description>
                </ItemCard.Content>
              </ItemCard>
            </a>
          ))}
        </div>
      </section>
    ))}
  </>
);

const Nav = ({current}: {current: string | undefined}) => (
  <>
    <Sidebar.Header>
      <a className="truncate px-2 text-sm font-semibold" href="#/">
        Tazkarti UI
      </a>
    </Sidebar.Header>
    <Sidebar.Content>
      {SECTIONS.map(({pages, title}) => (
        <Sidebar.Group key={title}>
          <Sidebar.GroupLabel>{title}</Sidebar.GroupLabel>
          <Sidebar.Menu aria-label={title}>
            {pages.map(({id, title: name}) => (
              <Sidebar.MenuItem key={id} href={`#/${id}`} id={id} isCurrent={id === current}>
                <Sidebar.MenuLabel>{name}</Sidebar.MenuLabel>
              </Sidebar.MenuItem>
            ))}
          </Sidebar.Menu>
        </Sidebar.Group>
      ))}
    </Sidebar.Content>
  </>
);

interface SiteProps {
  dir: string;
  onDirChange: (dir: string) => void;
  onThemeChange: (theme: string) => void;
  page: Page | undefined;
  theme: string;
}

function Site({dir, onDirChange, onThemeChange, page, theme}: SiteProps) {
  const nav = <Nav current={page?.id} />;

  useEffect(() => {
    document.title = page ? `${page.title} · Tazkarti UI` : "Tazkarti UI";
    window.scrollTo(0, 0);
  }, [page]);

  return (
    <AppLayout
      navbar={
        <Navbar maxWidth="full">
          <Navbar.Header>
            <AppLayout.MenuToggle />
            <span className="truncate text-sm font-medium">{page?.title ?? "Overview"}</span>
            <Navbar.Spacer />
            <Navbar.Content>
              <Button
                size="sm"
                variant="ghost"
                onPress={() => onDirChange(dir === "ltr" ? "rtl" : "ltr")}
              >
                {dir === "ltr" ? "Right to left" : "Left to right"}
              </Button>
              <Button
                isIconOnly
                aria-label={theme === "light" ? "Use the dark theme" : "Use the light theme"}
                size="sm"
                variant="ghost"
                onPress={() => onThemeChange(theme === "light" ? "dark" : "light")}
              >
                {theme === "light" ? <Moon /> : <Sun />}
              </Button>
            </Navbar.Content>
          </Navbar.Header>
        </Navbar>
      }
      sidebar={
        <>
          <Sidebar>{nav}</Sidebar>
          <Sidebar.Mobile>{nav}</Sidebar.Mobile>
        </>
      }
    >
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-10 p-4 pb-16 sm:p-8 sm:pb-24">
        {page ? (
          <>
            <header className="flex flex-col gap-1">
              <h1 className="text-2xl font-semibold tracking-tight">{page.title}</h1>
              <p className="text-muted">{page.description}</p>
            </header>
            <Suspense key={page.id}>
              <Examples frameQuery={`theme=${theme}&dir=${dir}`} page={page} />
            </Suspense>
          </>
        ) : (
          <Overview />
        )}
      </div>
    </AppLayout>
  );
}

function App() {
  const [pageId, demoId] = useHash().split("/");
  const [query] = useState(() => new URLSearchParams(window.location.search));
  const [theme, setTheme] = useState(
    () =>
      query.get("theme") ??
      (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"),
  );
  const [dir, setDir] = useState(query.get("dir") ?? "ltr");

  useEffect(() => {
    const root = document.documentElement;

    root.className = theme;
    root.dataset.theme = theme;
    root.dir = dir;
    root.lang = dir === "rtl" ? "ar" : "en";
  }, [dir, theme]);

  const page = PAGES.find(({id}) => id === pageId);

  return (
    <I18nProvider locale={dir === "rtl" ? "ar-EG" : "en-US"}>
      {page && demoId ? (
        <Suspense>
          <SingleDemo demoId={demoId} page={page} />
        </Suspense>
      ) : (
        <Site dir={dir} page={page} theme={theme} onDirChange={setDir} onThemeChange={setTheme} />
      )}
    </I18nProvider>
  );
}

// A tab from before the last deployment asks for files that no longer exist.
window.addEventListener("vite:preloadError", () => location.reload());

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
