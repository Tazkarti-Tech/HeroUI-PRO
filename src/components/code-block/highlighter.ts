"use client";

import type {HighlighterCore, ThemedToken} from "shiki/core";

import {useMemo, useSyncExternalStore} from "react";

export type CodeBlockTheme = string | {dark: string; light: string};

export interface HighlightedCode {
  /** Only for a single theme, which brings its own surface. */
  background?: string;
  foreground?: string;
  lines: ThemedToken[][];
}

let core: Promise<HighlighterCore> | undefined;
/** `null` stands for a language or a theme that does not exist. */
const loaded = new Map<string, HighlighterCore | null>();
const started = new Set<string>();
const listeners = new Set<() => void>();

/** The languages and themes are separate files, and each one is only fetched when it is used. */
async function load(key: string, language: string, themes: string[]) {
  try {
    const [{createHighlighterCore}, {createJavaScriptRegexEngine}, {bundledLanguages}, bundle] =
      await Promise.all([
        import("shiki/core"),
        import("shiki/engine/javascript"),
        import("shiki/langs"),
        import("shiki/themes"),
      ]);

    core ??= createHighlighterCore({
      engine: createJavaScriptRegexEngine({forgiving: true}),
      langs: [],
      themes: [],
    });
    const highlighter = await core;
    const grammar = (bundledLanguages as Record<string, never>)[language];
    const styles = themes.map((theme) => (bundle.bundledThemes as Record<string, never>)[theme]);

    if (grammar && styles.every(Boolean)) {
      await Promise.all([
        highlighter.loadLanguage(grammar),
        ...styles.map((style) => highlighter.loadTheme(style!)),
      ]);
      loaded.set(key, highlighter);
    } else {
      loaded.set(key, null);
    }
  } catch (error) {
    // The code can still be read without colours.
    console.warn(`CodeBlock could not load the colours for "${language}".`, error);
    loaded.set(key, null);
  }
  for (const listener of listeners) listener();
}

const PLAIN = new Set(["", "ansi", "plain", "plaintext", "text", "txt"]);

/** Returns `null` until the colours are there, and for plain text. */
export function useHighlightedCode(
  code: string,
  language: string,
  theme: CodeBlockTheme,
): HighlightedCode | null {
  const [light, dark] = typeof theme === "string" ? [theme] : [theme.light, theme.dark];
  const id = language.toLowerCase();
  const isPlain = PLAIN.has(id);
  const key = [id, light, dark].join("|");
  const highlighter = useSyncExternalStore(
    (onChange) => {
      listeners.add(onChange);
      if (!isPlain && !started.has(key)) {
        started.add(key);
        void load(key, id, dark ? [light, dark] : [light]);
      }

      return () => void listeners.delete(onChange);
    },
    () => (isPlain ? null : (loaded.get(key) ?? null)),
    () => null,
  );

  return useMemo(() => {
    if (!highlighter) return null;
    if (dark) {
      const {tokens} = highlighter.codeToTokens(code, {
        cssVariablePrefix: "--code-",
        defaultColor: false,
        lang: id,
        themes: {dark, light},
      });

      return {lines: tokens};
    }
    const {bg, fg, tokens} = highlighter.codeToTokens(code, {lang: id, theme: light});

    return {background: bg, foreground: fg, lines: tokens};
  }, [code, dark, highlighter, id, light]);
}
