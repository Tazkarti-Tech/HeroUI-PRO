"use client";

import type {LoaderVariant} from "../loader/loader.tsx";
import type {
  DisclosureContentProps,
  DisclosureIndicatorProps,
  DisclosureRootProps,
  DisclosureTriggerProps,
} from "@heroui/react";
import type {ComponentPropsWithRef, ReactNode, Ref, RefObject} from "react";

import {Disclosure} from "@heroui/react";
import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {composeClass, cx} from "../../utils/cx.ts";
import {usePresence} from "../../utils/use-presence.ts";
import {LoaderRoot} from "../loader/loader.tsx";
import {TextShimmer} from "../text-shimmer/text-shimmer.tsx";

export type ReasoningStatus = "complete" | "error" | "stopped" | "streaming";

interface ReasoningContextValue {
  bodyRef: RefObject<HTMLDivElement | null>;
  duration?: string;
  status: ReasoningStatus;
}

/** Tells the steps of a `ChainOfThought` how the run is going. */
export const ReasoningContext = createContext<ReasoningContextValue | null>(null);

function useReasoning() {
  const context = useContext(ReasoningContext);

  if (!context) throw new Error("Reasoning parts only work inside a Reasoning");

  return context;
}

const hasVisibleContent = (body: HTMLElement | null) =>
  !!body && (body.textContent.trim() !== "" || !!body.querySelector("img, svg, video, canvas"));

export interface ReasoningProps extends Omit<DisclosureRootProps, "children"> {
  children?: ReactNode;
  /** @default "complete" */
  status?: ReasoningStatus;
  /** The thinking time as text, such as `9s`. Shown when complete or stopped. */
  duration?: string;
  /** Opens when the first text arrives. @default true */
  autoExpand?: boolean;
  /** Milliseconds from `complete` to the automatic collapse. `Infinity` stays open. @default 1000 */
  collapseDelay?: number;
}

export function ReasoningRoot({
  autoExpand = true,
  className,
  collapseDelay = 1000,
  defaultExpanded = false,
  duration,
  isExpanded: isExpandedProp,
  onExpandedChange,
  status = "complete",
  ...props
}: ReasoningProps) {
  const [internal, setInternal] = useState(defaultExpanded);
  const isExpanded = isExpandedProp ?? internal;
  const bodyRef = useRef<HTMLDivElement>(null);
  // Once someone opens or closes the trace, it stays the way they want it.
  const isChosen = useRef(false);
  const isFirstEffect = useRef(true);
  const previousStatus = useRef(status);
  const latest = useRef({isExpanded, onExpandedChange});

  latest.current = {isExpanded, onExpandedChange};

  const setExpanded = (next: boolean) => {
    setInternal(next);
    latest.current.onExpandedChange?.(next);
  };

  // Opens with the first text.
  useLayoutEffect(() => {
    const isFirst = isFirstEffect.current;
    const body = bodyRef.current;

    isFirstEffect.current = false;
    if (status !== "streaming") return;
    if (previousStatus.current !== "streaming") isChosen.current = false;
    if (!autoExpand || !body) return;
    const openWithContent = () => {
      if (isChosen.current || latest.current.isExpanded) return true;
      if (!hasVisibleContent(body)) return false;
      setExpanded(true);

      return true;
    };

    if (isFirst && isExpandedProp === undefined && hasVisibleContent(body)) {
      // A trace that was already streaming before the page showed it did not just open.
      setInternal(true);

      return;
    }
    if (openWithContent()) return;
    const observer = new MutationObserver(() => {
      if (openWithContent()) observer.disconnect();
    });

    observer.observe(body, {characterData: true, childList: true, subtree: true});

    return () => observer.disconnect();
    // Only a new status starts this again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoExpand, status]);

  // Closes some time after the run is complete.
  useEffect(() => {
    const didComplete = previousStatus.current === "streaming" && status === "complete";

    previousStatus.current = status;
    if (!didComplete || collapseDelay === Infinity) return;
    const body = bodyRef.current;
    const collapse = () => {
      if (isChosen.current || !latest.current.isExpanded) return;
      // Closing the trace while someone is in it would drop their focus.
      if (body?.contains(document.activeElement)) {
        body.addEventListener("focusout", retry, {once: true});
      } else {
        setExpanded(false);
      }
    };
    const retry = () => {
      timer = setTimeout(collapse);
    };
    let timer = setTimeout(collapse, collapseDelay);

    return () => {
      clearTimeout(timer);
      body?.removeEventListener("focusout", retry);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const context = useMemo(() => ({bodyRef, duration, status}), [duration, status]);

  return (
    <ReasoningContext value={context}>
      <Disclosure
        className={composeClass(className, "reasoning")}
        data-slot="reasoning"
        data-status={status}
        data-streaming={status === "streaming" || undefined}
        isExpanded={isExpanded}
        onExpandedChange={(next) => {
          isChosen.current = true;
          setExpanded(next);
        }}
        {...props}
      />
    </ReasoningContext>
  );
}
ReasoningRoot.displayName = "Reasoning";

export interface ReasoningTriggerProps extends Omit<DisclosureTriggerProps, "children"> {
  children?: ReactNode;
  /** @default 3 */
  headingLevel?: number;
  ref?: Ref<HTMLButtonElement>;
}

export function ReasoningTrigger({
  children,
  className,
  headingLevel = 3,
  ...props
}: ReasoningTriggerProps) {
  return (
    <Disclosure.Heading className="reasoning__heading" level={headingLevel}>
      <Disclosure.Trigger
        className={composeClass(className, "reasoning__trigger")}
        data-slot="reasoning-trigger"
        {...props}
      >
        {children ?? (
          <>
            <ReasoningLoader />
            <ReasoningLabel />
            <ReasoningIndicator />
          </>
        )}
      </Disclosure.Trigger>
    </Disclosure.Heading>
  );
}
ReasoningTrigger.displayName = "Reasoning.Trigger";

export interface ReasoningLoaderProps extends Omit<ComponentPropsWithRef<"span">, "color"> {
  /** @default "grid" */
  variant?: LoaderVariant;
  /** @default "sm" */
  size?: "lg" | "md" | "sm";
}

/** Shows while the model thinks. The label next to it says so in words. */
export function ReasoningLoader({
  children,
  className,
  size = "sm",
  variant = "grid",
  ...props
}: ReasoningLoaderProps) {
  const {status} = useReasoning();
  const ref = useRef<HTMLSpanElement>(null);
  const {isExiting, isMounted} = usePresence(status === "streaming", ref);

  if (!isMounted) return null;

  return (
    <span
      ref={ref}
      aria-hidden="true"
      className={cx("reasoning__loader", className)}
      data-exiting={isExiting || undefined}
      data-slot="reasoning-loader"
      {...props}
    >
      <LoaderRoot role={undefined} size={size} variant={variant}>
        {children}
      </LoaderRoot>
    </span>
  );
}
ReasoningLoader.displayName = "Reasoning.Loader";

export interface ReasoningLabelRenderProps {
  defaultChildren: ReactNode;
  duration?: string;
  isStreaming: boolean;
  status: ReasoningStatus;
}

export interface ReasoningLabelProps extends Omit<ComponentPropsWithRef<"span">, "children"> {
  children?: ReactNode | ((renderProps: ReasoningLabelRenderProps) => ReactNode);
}

function defaultLabel(status: ReasoningStatus, duration: string | undefined): ReactNode {
  if (status === "streaming") return <TextShimmer>Thinking</TextShimmer>;
  if (status === "error") return "Couldn't finish thinking";
  if (!duration) return status === "stopped" ? "Stopped thinking" : "Thought for a few seconds";

  return (
    <>
      {status === "stopped" ? "Stopped after " : "Thought for "}
      <ReasoningDuration />
    </>
  );
}

export function ReasoningLabel({children, className, ...props}: ReasoningLabelProps) {
  const {duration, status} = useReasoning();
  const [initialStatus] = useState(status);
  const [hasChanged, setHasChanged] = useState(false);
  const isStreaming = status === "streaming";
  const defaultChildren = defaultLabel(status, duration);

  if (!hasChanged && status !== initialStatus) setHasChanged(true);

  return (
    <span
      // A new element for each status, so that the fade plays again.
      key={status}
      className={cx("reasoning__label", className)}
      data-changed={hasChanged || undefined}
      data-slot="reasoning-label"
      data-status={status}
      data-streaming={isStreaming || undefined}
      {...props}
    >
      {typeof children === "function"
        ? children({defaultChildren, duration, isStreaming, status})
        : (children ?? defaultChildren)}
    </span>
  );
}
ReasoningLabel.displayName = "Reasoning.Label";

export type ReasoningDurationProps = ComponentPropsWithRef<"span">;

export function ReasoningDuration({children, className, ...props}: ReasoningDurationProps) {
  const {duration} = useReasoning();
  const content = children ?? duration;

  if (!content) return null;

  return (
    <span
      className={cx("reasoning__duration", className)}
      data-slot="reasoning-duration"
      {...props}
    >
      {content}
    </span>
  );
}
ReasoningDuration.displayName = "Reasoning.Duration";

export type ReasoningIndicatorProps = DisclosureIndicatorProps<"svg"> &
  Omit<ComponentPropsWithRef<"svg">, keyof DisclosureIndicatorProps>;

export function ReasoningIndicator({className, ...props}: ReasoningIndicatorProps) {
  return <Disclosure.Indicator className={cx("reasoning__indicator", className)} {...props} />;
}
ReasoningIndicator.displayName = "Reasoning.Indicator";

export interface ReasoningContentProps extends Omit<DisclosureContentProps, "children"> {
  children?: ReactNode;
}

export function ReasoningContent({children, className, ...props}: ReasoningContentProps) {
  const {bodyRef, status} = useReasoning();

  return (
    <Disclosure.Content
      className={composeClass(className, "reasoning__content")}
      data-slot="reasoning-content"
      {...props}
    >
      <div
        ref={bodyRef}
        aria-busy={status === "streaming" || undefined}
        className="reasoning__body"
        data-slot="reasoning-body"
      >
        {children}
      </div>
    </Disclosure.Content>
  );
}
ReasoningContent.displayName = "Reasoning.Content";

export type ReasoningTextProps = ComponentPropsWithRef<"div">;

export function ReasoningText({children, className, ...props}: ReasoningTextProps) {
  if (children == null || children === "" || children === false) return null;

  return (
    <div className={cx("reasoning__text", className)} data-slot="reasoning-text" {...props}>
      {children}
    </div>
  );
}
ReasoningText.displayName = "Reasoning.Text";
