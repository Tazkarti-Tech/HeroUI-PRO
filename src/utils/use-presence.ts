"use client";

import type {RefObject} from "react";

import {useLayoutEffect, useState} from "react";

/** Keeps an element mounted while its exit animation runs. */
export function usePresence(isOpen: boolean, ref: RefObject<Element | null>) {
  const [isMounted, setMounted] = useState(isOpen);

  if (isOpen && !isMounted) setMounted(true);

  useLayoutEffect(() => {
    if (isOpen || !isMounted) return;
    let isCancelled = false;
    // Animations start with the style change made by this commit, so they are readable here.
    const running = ref.current?.getAnimations?.({subtree: true}) ?? [];
    const finite = running.filter(
      (animation) => animation.effect?.getComputedTiming().iterations !== Infinity,
    );

    void Promise.allSettled(finite.map((animation) => animation.finished)).then(() => {
      if (!isCancelled) setMounted(false);
    });

    return () => {
      isCancelled = true;
    };
  }, [isMounted, isOpen, ref]);

  return {isExiting: isMounted && !isOpen, isMounted};
}
