import type {Demo} from "./demo.ts";

import "../../src/tokens.css";
import "./styles.css";
import "./component-styles.ts";

import {Button, I18nProvider} from "@heroui/react";
import {StrictMode, useEffect, useState, useSyncExternalStore} from "react";
import {createRoot} from "react-dom/client";

const modules = import.meta.glob<{demos: Demo[]}>("./demos/*.tsx", {eager: true});
const groups = Object.entries(modules).map(([path, module]) => ({
  demos: module.demos,
  name: path.replace(/^.*\/|\.tsx$/g, ""),
}));

const useHash = () =>
  useSyncExternalStore(
    (notify) => {
      window.addEventListener("hashchange", notify);

      return () => window.removeEventListener("hashchange", notify);
    },
    () => window.location.hash.replace(/^#\/?/, ""),
  );

function App() {
  const [group = "", demoId] = useHash().split("/");
  const [query] = useState(() => new URLSearchParams(window.location.search));
  const [theme, setTheme] = useState(query.get("theme") ?? "light");
  const [dir, setDir] = useState(query.get("dir") ?? "ltr");

  useEffect(() => {
    const root = document.documentElement;

    root.className = theme;
    root.dataset.theme = theme;
    root.dir = dir;
    root.lang = dir === "rtl" ? "ar" : "en";
  }, [dir, theme]);

  const current = groups.find(({name}) => name === group);
  const demo = current?.demos.find(({id}) => id === demoId);

  if (demo) {
    return (
      <I18nProvider locale={dir === "rtl" ? "ar-EG" : "en-US"}>
        <main
          className={
            demo.isFullPage ? "" : "flex min-h-dvh items-center justify-center bg-background p-8"
          }
          data-demo={demo.id}
        >
          <demo.component />
        </main>
      </I18nProvider>
    );
  }

  return (
    <I18nProvider locale={dir === "rtl" ? "ar-EG" : "en-US"}>
      <div className="mx-auto flex max-w-5xl flex-col gap-8 p-6">
        <header className="flex flex-wrap items-center gap-2">
          <h1 className="me-auto text-xl font-semibold">Tazkarti UI</h1>
          <Button
            size="sm"
            variant="secondary"
            onPress={() => setTheme(theme === "light" ? "dark" : "light")}
          >
            {theme === "light" ? "Dark" : "Light"}
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onPress={() => setDir(dir === "ltr" ? "rtl" : "ltr")}
          >
            {dir === "ltr" ? "RTL" : "LTR"}
          </Button>
        </header>
        <nav aria-label="Components" className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
          {groups.map(({name}) => (
            <a
              key={name}
              className={name === group ? "font-medium text-accent" : "text-muted"}
              href={`#/${name}`}
            >
              {name}
            </a>
          ))}
        </nav>
        {current?.demos.map(({component: Component, id, isFullPage, title}) => (
          <section key={id} className="flex flex-col gap-3">
            <h2 className="text-sm font-medium">
              <a href={`#/${group}/${id}`}>{title}</a>
            </h2>
            {isFullPage ? (
              <iframe
                className="h-160 w-full rounded-2xl border border-border"
                src={`?theme=${theme}&dir=${dir}#/${group}/${id}`}
                title={title}
              />
            ) : (
              <div className="relative flex min-h-60 items-center justify-center rounded-2xl border border-border bg-background p-8">
                <Component />
              </div>
            )}
          </section>
        ))}
      </div>
    </I18nProvider>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
