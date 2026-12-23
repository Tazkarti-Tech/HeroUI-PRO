"use client";

import type {Key, ReactElement} from "react";

import {useCallback, useLayoutEffect, useRef, useState} from "react";

export interface LeavingItem {
  element: ReactElement;
  isEntering: boolean;
  isExiting: boolean;
}

interface State {
  items: LeavingItem[];
  keys: string;
}

/** Keeps removed elements in their place until `drop` is called for them. */
export function useLeaving(elements: ReactElement[]) {
  const keys = elements.map(({key}) => key).join("\n");
  const [state, setState] = useState<State>(() => ({
    items: elements.map((element) => ({element, isEntering: false, isExiting: false})),
    keys,
  }));
  // What was last on the screen. A removed element is no longer in `elements`.
  const shown = useRef(new Map<Key | null, ReactElement>());
  let {items} = state;

  if (keys !== state.keys) {
    const present = new Set(elements.map(({key}) => key));
    const known = new Map(items.map((item) => [item.element.key, item]));
    const next: LeavingItem[] = elements.map((element) => {
      const previous = known.get(element.key);

      return {
        element,
        isEntering: previous && !previous.isExiting ? previous.isEntering : true,
        isExiting: false,
      };
    });

    items.forEach((item, index) => {
      const {key} = item.element;

      if (present.has(key)) return;
      const before = items[index - 1]?.element.key;
      const place = index === 0 ? 0 : next.findIndex(({element}) => element.key === before) + 1;

      next.splice(place, 0, {
        element: shown.current.get(key) ?? item.element,
        isEntering: false,
        isExiting: true,
      });
    });
    items = next;
    setState({items, keys});
  }

  useLayoutEffect(() => {
    for (const element of elements) shown.current.set(element.key, element);
  });

  const drop = useCallback((key: Key | null) => {
    shown.current.delete(key);
    setState((current) => ({
      ...current,
      items: current.items.filter((item) => item.element.key !== key || !item.isExiting),
    }));
  }, []);

  const settle = useCallback((key: Key | null) => {
    setState((current) => ({
      ...current,
      items: current.items.map((item) =>
        item.element.key === key ? {...item, isEntering: false} : item,
      ),
    }));
  }, []);

  const latest = new Map(elements.map((element) => [element.key, element]));

  return {
    drop,
    items: items.map((item) => ({...item, element: latest.get(item.element.key) ?? item.element})),
    settle,
  };
}
