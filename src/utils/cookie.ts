const YEAR = 60 * 60 * 24 * 365;

/** Remembers an open or closed panel, in a form the server can read on the next request. */
export function savePanelState(name: "aside_state" | "sidebar_state", isOpen: boolean) {
  document.cookie = `${name}=${isOpen}; path=/; max-age=${YEAR}; samesite=lax`;
}
