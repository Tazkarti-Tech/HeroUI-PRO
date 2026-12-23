const YEAR = 60 * 60 * 24 * 365;

/** Remembers an open or closed panel, in a form the server can read on the next request. */
export function savePanelState(name: "aside_state" | "sidebar_state", isOpen: boolean) {
  document.cookie = `${name}=${isOpen}; path=/; max-age=${YEAR}; samesite=lax`;
}

/** The part of `localStorage` that is needed to remember panel sizes. */
export type LayoutStorage = Pick<Storage, "getItem" | "setItem">;

/** `localStorage`, for as long as the browser allows it. */
export const browserStorage: LayoutStorage = {
  getItem: (key) => {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem: (key, value) => {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Blocked or full. The sizes are then only kept until the page is closed.
    }
  },
};

/**
 * Keeps panel sizes in a cookie, so that the server can already render them, and in `localStorage`.
 * The name of the cookie is the key, and its value is URI encoded.
 */
export function createCookieStorage(): LayoutStorage {
  return {
    getItem: (key) => {
      const entry = document.cookie.split("; ").find((cookie) => cookie.startsWith(`${key}=`));

      return entry
        ? decodeURIComponent(entry.slice(key.length + 1))
        : browserStorage.getItem(key);
    },
    setItem: (key, value) => {
      document.cookie = `${key}=${encodeURIComponent(value)}; path=/; max-age=${YEAR}; samesite=lax`;
      browserStorage.setItem(key, value);
    },
  };
}
