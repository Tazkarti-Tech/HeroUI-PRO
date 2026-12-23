"use client";

import type {MapTheme} from "./context.ts";

import {useSyncExternalStore} from "react";

const DARK_QUERY = "(prefers-color-scheme: dark)";

function subscribe(onChange: () => void) {
  const media = matchMedia(DARK_QUERY);
  const observer = new MutationObserver(onChange);

  observer.observe(document.documentElement, {attributeFilter: ["class", "data-theme"]});
  media.addEventListener("change", onChange);

  return () => {
    observer.disconnect();
    media.removeEventListener("change", onChange);
  };
}

/** Reads `data-theme`, including names like `ocean-dark`, then a class, then the system setting. */
function getTheme(): MapTheme {
  const {classList, dataset} = document.documentElement;
  const named = /(?:^|-)(dark|light)$/.exec(dataset.theme ?? "")?.[1];

  if (named) return named as MapTheme;
  if (classList.contains("dark")) return "dark";
  if (classList.contains("light")) return "light";

  return matchMedia(DARK_QUERY).matches ? "dark" : "light";
}

export function useMapTheme(theme: MapTheme | undefined): MapTheme {
  const detected = useSyncExternalStore(subscribe, getTheme, () => "light" as const);

  return theme ?? detected;
}
