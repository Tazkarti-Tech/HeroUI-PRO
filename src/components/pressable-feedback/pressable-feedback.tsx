"use client";

import type {DOMRenderProps} from "@heroui/react";
import type {ComponentPropsWithRef, CSSProperties, ReactNode, Ref, RefObject} from "react";

import {dom} from "@heroui/react";
import {useEffect, useRef, useState} from "react";
import {mergeRefs} from "react-aria/mergeRefs";

import {cx} from "../../utils/cx.ts";

export interface PressableFeedbackProps
  extends Omit<ComponentPropsWithRef<"button">, "disabled">, DOMRenderProps<"button", undefined> {
  /** @default false */
  isDisabled?: boolean;
}

export function PressableFeedbackRoot({
  className,
  isDisabled = false,
  ...props
}: PressableFeedbackProps) {
  return (
    <dom.button
      className={cx("pressable-feedback", className)}
      data-slot="pressable-feedback"
      disabled={isDisabled}
      type="button"
      {...props}
    />
  );
}
PressableFeedbackRoot.displayName = "PressableFeedback";

interface HostHandlers {
  /** The pointer or a key goes down. `point` is missing for keys. */
  onStart?: (point: {x: number; y: number} | undefined) => void;
  /** The press ends or is given up. */
  onEnd?: () => void;
  /** A click that no pointer or key press led to, for example from a screen reader. */
  onVirtualClick?: () => void;
  onClick?: () => void;
}

/** Listens on the element that the effect lies in, so it works inside any button or card. */
function useHost(ref: RefObject<HTMLElement | null>, isDisabled: boolean, handlers: HostHandlers) {
  const latest = useRef(handlers);

  useEffect(() => {
    latest.current = handlers;
  });

  useEffect(() => {
    const host = ref.current?.parentElement;

    if (!host || isDisabled) return;
    const controller = new AbortController();
    const {signal} = controller;
    let isPressed = false;
    let releasedAt = -Infinity;
    const isInert = () =>
      host.matches(':disabled, [aria-disabled="true"], [data-disabled="true"], [data-pending]');

    const start = (point?: {x: number; y: number}) => {
      if (isInert()) return;
      isPressed = true;
      latest.current.onStart?.(point);
    };
    const end = () => {
      if (!isPressed) return;
      isPressed = false;
      latest.current.onEnd?.();
    };
    const release = () => {
      releasedAt = performance.now();
      end();
    };

    host.addEventListener(
      "pointerdown",
      (event) => {
        if (event.button === 0) start({x: event.clientX, y: event.clientY});
      },
      {signal},
    );
    host.addEventListener("pointerleave", end, {signal});
    host.addEventListener("blur", end, {signal});
    // The pointer may be released outside of the element.
    window.addEventListener("pointerup", release, {signal});
    window.addEventListener("pointercancel", end, {signal});
    host.addEventListener(
      "keydown",
      (event) => {
        if (event.target !== host || event.repeat) return;
        if (event.key === "Enter" || event.key === " ") start();
      },
      {signal},
    );
    window.addEventListener("keyup", release, {signal});
    host.addEventListener(
      "click",
      () => {
        if (isInert()) return;
        // The click of a pointer or key comes during the press or right after its release.
        if (!isPressed && performance.now() - releasedAt > 100) latest.current.onVirtualClick?.();
        latest.current.onClick?.();
      },
      {signal},
    );

    return () => {
      controller.abort();
      if (isPressed) latest.current.onEnd?.();
    };
  }, [isDisabled, ref]);
}

export type PressableFeedbackHighlightProps = ComponentPropsWithRef<"div">;

export function PressableFeedbackHighlight({
  className,
  ...props
}: PressableFeedbackHighlightProps) {
  return (
    <span
      aria-hidden="true"
      className={cx("pressable-feedback__highlight", className)}
      data-slot="pressable-feedback-highlight"
      {...props}
    />
  );
}
PressableFeedbackHighlight.displayName = "PressableFeedback.Highlight";

export interface PressableFeedbackRippleProps {
  ref?: Ref<HTMLSpanElement>;
  className?: string;
  style?: CSSProperties;
  /**
   * How long the circle grows, in milliseconds.
   * @default 150
   */
  duration?: number;
  /** @default 0.08 */
  hoverOpacity?: number;
  /** @default 0.12 */
  pressedOpacity?: number;
  /**
   * A short tap still shows the ripple for this long, in milliseconds.
   * @default 225
   */
  minimumPressDuration?: number;
  isDisabled?: boolean;
}

export function PressableFeedbackRipple({
  className,
  duration = 150,
  hoverOpacity,
  isDisabled = false,
  minimumPressDuration = 225,
  pressedOpacity,
  ref: refProp,
  style,
}: PressableFeedbackRippleProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const surface = useRef<HTMLSpanElement>(null);
  const release = useRef<ReturnType<typeof setTimeout>>(undefined);
  const startedAt = useRef(0);

  useEffect(() => () => clearTimeout(release.current), []);

  useHost(ref, isDisabled, {
    onEnd: () => {
      const rest = minimumPressDuration - (performance.now() - startedAt.current);

      release.current = setTimeout(
        () => surface.current?.removeAttribute("data-pressed"),
        Math.max(0, rest),
      );
    },
    onStart: (point) => {
      const element = surface.current;

      if (!element) return;
      const box = element.getBoundingClientRect();
      // A key press starts in the middle.
      const x = point ? point.x - box.left : box.width / 2;
      const y = point ? point.y - box.top : box.height / 2;
      const reach = Math.hypot(Math.max(x, box.width - x), Math.max(y, box.height - y));

      clearTimeout(release.current);
      startedAt.current = performance.now();
      element.style.setProperty("--ripple-x", `${x}px`);
      element.style.setProperty("--ripple-y", `${y}px`);
      // The edge is soft, so the circle has to be larger than the way to the farthest corner.
      element.style.setProperty("--ripple-size", `${reach * 2.9}px`);
      element.setAttribute("data-pressed", "true");

      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      element.animate?.([{scale: 0.2}, {scale: 1}], {
        duration,
        easing: "cubic-bezier(0.2, 0, 0, 1)",
        pseudoElement: "::after",
      });
    },
  });

  return (
    <span
      ref={mergeRefs(ref, refProp)}
      aria-hidden="true"
      className={cx("pressable-feedback__ripple", className)}
      data-disabled={isDisabled ? "true" : undefined}
      data-slot="pressable-feedback-ripple"
      style={
        {
          "--pressable-feedback-ripple-hover-opacity": hoverOpacity,
          "--pressable-feedback-ripple-pressed-opacity": pressedOpacity,
          ...style,
        } as CSSProperties
      }
    >
      <span
        ref={surface}
        className="pressable-feedback__ripple-surface"
        data-slot="pressable-feedback-ripple-surface"
      />
    </span>
  );
}
PressableFeedbackRipple.displayName = "PressableFeedback.Ripple";

export type PressableFeedbackSweep = "right" | "left" | "down" | "up";

type Phase = "idle" | "running" | "complete";

/** Runs one step after another and forgets the rest when the component goes away. */
function useTimer() {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  return (delay: number, run: () => void) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(run, delay);
  };
}

export interface PressableFeedbackHoldConfirmProps {
  ref?: Ref<HTMLSpanElement>;
  className?: string;
  /** Shown while the overlay is revealed. */
  children?: ReactNode;
  /**
   * How long to hold, in milliseconds.
   * @default 2000
   */
  duration?: number;
  /**
   * How long the overlay takes to go back, in milliseconds.
   * @default 200
   */
  releaseDuration?: number;
  /**
   * The edge that the overlay moves to.
   * @default "right"
   */
  sweep?: PressableFeedbackSweep;
  /** @default true */
  resetOnComplete?: boolean;
  isDisabled?: boolean;
  onComplete?: () => void;
}

/**
 * Asks to hold the button instead of clicking it. Works with a pointer and with the Enter and Space
 * keys. A screen reader cannot hold, so its click runs the full time and a second one stops it.
 */
export function PressableFeedbackHoldConfirm({
  children,
  className,
  duration = 2000,
  isDisabled = false,
  onComplete,
  ref: refProp,
  releaseDuration = 200,
  resetOnComplete = true,
  sweep = "right",
}: PressableFeedbackHoldConfirmProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const wait = useTimer();

  const cancel = () => {
    wait(0, () => {});
    setPhase("idle");
  };
  const start = () => {
    if (phase === "complete") return;
    setPhase("running");
    wait(duration, () => {
      setPhase("complete");
      onComplete?.();
      if (resetOnComplete) wait(releaseDuration, () => setPhase("idle"));
    });
  };

  useHost(ref, isDisabled, {
    onEnd: () => {
      if (phase === "running") cancel();
    },
    onStart: start,
    onVirtualClick: phase === "running" ? cancel : start,
  });

  return (
    <span
      ref={mergeRefs(ref, refProp)}
      aria-hidden="true"
      className={cx("pressable-feedback__hold-confirm", className)}
      data-complete={phase === "complete" ? "true" : undefined}
      data-holding={phase === "running" ? "true" : undefined}
      data-slot="pressable-feedback-hold-confirm"
      data-sweep={sweep}
      style={
        {
          "--pressable-feedback-hold-confirm-duration": `${duration}ms`,
          "--pressable-feedback-hold-confirm-release-duration": `${releaseDuration}ms`,
        } as CSSProperties
      }
    >
      {children}
    </span>
  );
}
PressableFeedbackHoldConfirm.displayName = "PressableFeedback.HoldConfirm";

export interface PressableFeedbackProgressFeedbackProps {
  ref?: Ref<HTMLSpanElement>;
  className?: string;
  /** Shown while the overlay is revealed. */
  children?: ReactNode;
  /**
   * How long the overlay takes to fill the button, in milliseconds.
   * @default 2000
   */
  duration?: number;
  /**
   * How long the overlay takes to go back, in milliseconds.
   * @default 300
   */
  releaseDuration?: number;
  /**
   * The edge that the overlay moves to.
   * @default "right"
   */
  sweep?: PressableFeedbackSweep;
  /** @default true */
  autoReset?: boolean;
  /**
   * How long the finished overlay stays, in milliseconds.
   * @default 1500
   */
  resetDelay?: number;
  isDisabled?: boolean;
  onComplete?: () => void;
  onReset?: () => void;
}

/** Fills the button after one click. */
export function PressableFeedbackProgressFeedback({
  autoReset = true,
  children,
  className,
  duration = 2000,
  isDisabled = false,
  onComplete,
  onReset,
  ref: refProp,
  releaseDuration = 300,
  resetDelay = 1500,
  sweep = "right",
}: PressableFeedbackProgressFeedbackProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const wait = useTimer();

  useHost(ref, isDisabled, {
    onClick: () => {
      if (phase !== "idle") return;
      setPhase("running");
      wait(duration, () => {
        setPhase("complete");
        onComplete?.();
        if (!autoReset) return;
        wait(resetDelay, () => {
          setPhase("idle");
          onReset?.();
        });
      });
    },
  });

  return (
    <span
      ref={mergeRefs(ref, refProp)}
      aria-hidden="true"
      className={cx("pressable-feedback__progress-feedback", className)}
      data-complete={phase === "complete" ? "true" : undefined}
      data-progressing={phase === "running" ? "true" : undefined}
      data-slot="pressable-feedback-progress-feedback"
      data-sweep={sweep}
      style={
        {
          "--pressable-feedback-progress-feedback-duration": `${duration}ms`,
          "--pressable-feedback-progress-feedback-release-duration": `${releaseDuration}ms`,
        } as CSSProperties
      }
    >
      {children}
    </span>
  );
}
PressableFeedbackProgressFeedback.displayName = "PressableFeedback.ProgressFeedback";
