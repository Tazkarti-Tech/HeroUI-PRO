import type {LinkProps} from "react-aria-components";

export type Navigate = (href: string) => void;

export const isExternalUrl = (href: string | undefined) => /^https?:\/\//i.test(href ?? "");

/** External links open in a new tab without giving that page access to this one. */
export function linkProps(href: string | undefined) {
  return isExternalUrl(href) ? {href, rel: "noopener noreferrer", target: "_blank"} : {href};
}

export const hardNavigate: Navigate = (href) => window.location.assign(href);

export const RELOAD = {forceReload: true} as unknown as NonNullable<LinkProps["routerOptions"]>;

/** Adapts `navigate` to a React Aria router, which keeps Cmd-click, middle click and `target`. */
export const toRouter = (navigate: Navigate) => (href: string, options?: unknown) => {
  if ((options as {forceReload?: boolean} | undefined)?.forceReload) hardNavigate(href);
  else navigate(href);
};
