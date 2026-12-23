"use client";

import type {PointerEvent, RefObject} from "react";

import {useCallback, useEffect, useRef, useState} from "react";

export interface HoloCardSpring {
  damping?: number;
  mass?: number;
  stiffness?: number;
}

export interface TiltOptions {
  activateOnHover: boolean;
  hoverScale: number;
  isEnabled: boolean;
  maxTilt: number;
  parallaxStrength: number;
  settleSpring: HoloCardSpring | undefined;
  spring: HoloCardSpring | undefined;
  tiltOnTouch: boolean;
}

const FOLLOW: Required<HoloCardSpring> = {damping: 28, mass: 1, stiffness: 180};
const SETTLE: Required<HoloCardSpring> = {damping: 22, mass: 1, stiffness: 120};

/** Where the pointer is (-1 to 1 on both axes, 0 in the middle) and how lit up the card is. */
const REST = {light: 0, x: 0, y: 0};
const AXES = ["x", "y", "light"] as const;

/** A step of at most this many seconds keeps the spring stable when frames are dropped. */
const MAX_STEP = 1 / 60;

const clamp = (value: number) => Math.min(1, Math.max(-1, value));

/** Lets the card follow the pointer like a spring, by way of CSS variables on the root. */
export function useTilt(ref: RefObject<HTMLElement | null>, options: TiltOptions) {
  const {activateOnHover, isEnabled} = options;
  const [isAwake, setAwake] = useState(false);
  const latest = useRef(options);
  const motion = useRef({frame: 0, last: 0, now: {...REST}, target: {...REST}, velocity: {...REST}});

  useEffect(() => {
    latest.current = options;
  });

  const draw = useCallback(() => {
    const {hoverScale, maxTilt, parallaxStrength} = latest.current;
    const {light, x, y} = motion.current.now;
    const shift = (parallaxStrength * maxTilt) / 14.29;
    const values: Record<string, string> = {
      "--holo-card-background-x": `${50 + x * 13}%`,
      "--holo-card-background-y": `${50 + y * 17}%`,
      "--holo-card-opacity": light.toFixed(3),
      "--holo-card-pointer-x": `${(50 + x * 50).toFixed(2)}%`,
      "--holo-card-pointer-y": `${(50 + y * 50).toFixed(2)}%`,
      "--holo-card-rotate-x": `${(-y * maxTilt).toFixed(3)}deg`,
      "--holo-card-rotate-y": `${(x * maxTilt).toFixed(3)}deg`,
      "--holo-card-scale": (1 + (hoverScale - 1) * light).toFixed(4),
      "--holo-card-shift-x": `${(-x * shift).toFixed(2)}px`,
      "--holo-card-shift-y": `${(-y * shift).toFixed(2)}px`,
    };

    for (const [name, value] of Object.entries(values)) ref.current?.style.setProperty(name, value);
  }, [ref]);

  const step = useCallback(
    function run(time: number) {
      const state = motion.current;
      const {settleSpring, spring} = latest.current;
      const isLeaving = state.target.light === 0;
      const {damping, mass, stiffness} = isLeaving
        ? {...SETTLE, ...settleSpring}
        : {...FOLLOW, ...spring};
      let remaining = Math.min((time - state.last) / 1000, 0.1);
      let isMoving = false;

      state.last = time;
      while (remaining > 0) {
        const seconds = Math.min(remaining, MAX_STEP);

        for (const axis of AXES) {
          const pull = stiffness * (state.target[axis] - state.now[axis]);

          state.velocity[axis] += ((pull - damping * state.velocity[axis]) / mass) * seconds;
          state.now[axis] += state.velocity[axis] * seconds;
        }
        remaining -= seconds;
      }
      for (const axis of AXES) {
        const distance = Math.abs(state.target[axis] - state.now[axis]);

        if (distance > 0.001 || Math.abs(state.velocity[axis]) > 0.01) isMoving = true;
      }
      if (!isMoving) {
        state.now = {...state.target};
        state.velocity = {...REST};
      }
      draw();
      state.frame = isMoving ? requestAnimationFrame(run) : 0;
      if (!isMoving && isLeaving) setAwake(false);
    },
    [draw],
  );

  const moveTo = useCallback(
    (target: typeof REST) => {
      const state = motion.current;

      state.target = target;
      if (state.frame) return;
      state.last = performance.now();
      state.frame = requestAnimationFrame(step);
    },
    [step],
  );

  useEffect(() => {
    const state = motion.current;

    if (!isEnabled) return;

    return () => {
      cancelAnimationFrame(state.frame);
      Object.assign(state, {frame: 0, now: {...REST}, target: {...REST}, velocity: {...REST}});
      draw();
      setAwake(false);
    };
  }, [draw, isEnabled]);

  const follow = (event: PointerEvent<HTMLElement>) => {
    const card = ref.current?.querySelector<HTMLElement>(".holo-card__surface");

    if (!isEnabled || !ref.current || !card) return;
    if (event.pointerType !== "mouse" && !options.tiltOnTouch) return;
    // The root stays flat, so its middle is also the middle of the tilted card.
    const box = ref.current.getBoundingClientRect();

    setAwake(true);
    moveTo({
      light: 1,
      x: clamp((event.clientX - box.left - box.width / 2) / (card.offsetWidth / 2)),
      y: clamp((event.clientY - box.top - box.height / 2) / (card.offsetHeight / 2)),
    });
  };

  return {
    follow,
    isActive: isEnabled && (isAwake || !activateOnHover),
    settle: () => {
      if (isEnabled) moveTo({...REST});
    },
  };
}
