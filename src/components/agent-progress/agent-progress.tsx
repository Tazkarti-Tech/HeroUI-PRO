"use client";

import type {
  DisclosureContentProps,
  DisclosureIndicatorProps,
  DisclosureProps,
  DisclosureTriggerProps,
} from "@heroui/react";
import type {ComponentPropsWithRef, ReactNode, Ref, RefObject} from "react";

import {Disclosure} from "@heroui/react";
import {
  cloneElement,
  createContext,
  isValidElement,
  use,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {mergeRefs} from "react-aria/mergeRefs";

import {flattenChildren, isElementOf, textOf} from "../../utils/children.ts";
import {composeClass, cx} from "../../utils/cx.ts";
import {CheckIcon, CloseIcon, MinusIcon, PauseIcon} from "../../utils/icons.tsx";
import {useControllable} from "../../utils/use-controllable.ts";

export type AgentProgressStatus =
  "planning" | "running" | "awaiting-input" | "complete" | "stopped" | "error";

export type AgentProgressTaskStatus =
  "pending" | "active" | "complete" | "error" | "skipped" | "requires-action";

/** What a task shows: an active task turns `interrupted` when its run stops or fails. */
export type AgentProgressTaskDisplayStatus = AgentProgressTaskStatus | "interrupted";

export interface AgentProgressTaskStatusLabelRenderProps {
  defaultLabel: string;
  status: AgentProgressTaskDisplayStatus;
}

export interface AgentProgressTaskIndicatorRenderProps {
  status: AgentProgressTaskDisplayStatus;
}

const RUN_LABELS: Record<AgentProgressStatus, string> = {
  "awaiting-input": "Needs input",
  complete: "Done",
  error: "Needs retry",
  planning: "Planning",
  running: "Running",
  stopped: "Stopped",
};

const TASK_LABELS: Record<AgentProgressTaskDisplayStatus, string> = {
  active: "In progress",
  complete: "Completed",
  error: "Failed",
  interrupted: "Didn't finish",
  pending: "Not started",
  "requires-action": "Needs approval",
  skipped: "Skipped",
};

/** The run status drawn with the task marks. */
const RUN_MARKS: Record<AgentProgressStatus, AgentProgressTaskDisplayStatus> = {
  "awaiting-input": "requires-action",
  complete: "complete",
  error: "error",
  planning: "pending",
  running: "active",
  stopped: "interrupted",
};

interface TaskEntry {
  element: HTMLElement;
  status: AgentProgressTaskDisplayStatus;
}

interface RootContextValue {
  announce: (message: string) => void;
  currentTask: string | null;
  contentRef: RefObject<HTMLDivElement | null>;
  hasRendered: RefObject<boolean>;
  nextEnterIndex: () => number;
  setTask: (id: string, entry: TaskEntry | null) => void;
  status: AgentProgressStatus;
}

const RootContext = createContext<RootContextValue | null>(null);
const ListContext = createContext<
  ((props: AgentProgressTaskStatusLabelRenderProps) => ReactNode) | undefined
>(undefined);

interface TaskContextValue {
  activeLabel: ReactNode;
  elapsed: ReactNode;
  hasChanged: boolean;
  status: AgentProgressTaskDisplayStatus;
  titleRef: RefObject<HTMLDivElement | null>;
}

const TaskContext = createContext<TaskContextValue | null>(null);

function useRoot() {
  const context = use(RootContext);

  if (!context) throw new Error("AgentProgress parts must be used inside <AgentProgress>");

  return context;
}

function useTask() {
  const context = use(TaskContext);

  if (!context) throw new Error("Task parts must be used inside <AgentProgress.Task>");

  return context;
}

/** Marks an element that arrives after the first render, until its fade ends. */
function useEnter(ref: RefObject<HTMLElement | null>, isStaggered = false) {
  const {hasRendered, nextEnterIndex} = useRoot();

  useLayoutEffect(() => {
    const element = ref.current;

    if (!element || !hasRendered.current) return;
    const onEnd = (event: AnimationEvent) => {
      if (event.target === element) element.removeAttribute("data-entering");
    };

    if (isStaggered) {
      element.style.setProperty("--agent-progress-enter-index", String(nextEnterIndex()));
    }
    element.setAttribute("data-entering", "true");
    element.addEventListener("animationend", onEnd);

    return () => element.removeEventListener("animationend", onEnd);
  }, [hasRendered, isStaggered, nextEnterIndex, ref]);
}

function Entering({
  as: Tag = "span",
  ref,
  ...props
}: ComponentPropsWithRef<"span"> & {as?: "div" | "span"}) {
  const innerRef = useRef<HTMLElement>(null);

  useEnter(innerRef);

  return <Tag ref={mergeRefs(ref, innerRef) as Ref<never>} {...props} />;
}

export interface AgentProgressProps extends Omit<DisclosureProps, "children"> {
  children?: ReactNode | ((renderProps: {isExpanded: boolean}) => ReactNode);
  /** @default "running" */
  status?: AgentProgressStatus;
  /** Collapses when `status` turns `complete`, and starts a complete plan closed. @default true */
  collapseOnComplete?: boolean;
  /** @default "card" */
  variant?: "card" | "plain";
  /** @default "md" */
  size?: "sm" | "md";
}

function AgentProgressRoot({
  children,
  className,
  collapseOnComplete = true,
  defaultExpanded,
  isExpanded: isExpandedProp,
  onExpandedChange,
  size = "md",
  status = "running",
  variant = "card",
  ...props
}: AgentProgressProps) {
  const [isExpanded, setExpanded] = useControllable(
    isExpandedProp,
    defaultExpanded ?? !(status === "complete" && collapseOnComplete),
    onExpandedChange,
  );
  const contentRef = useRef<HTMLDivElement>(null);
  const hasRendered = useRef(false);
  const tasks = useRef(new Map<string, TaskEntry>());
  const [currentTask, setCurrentTask] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState({id: 0, text: ""});
  const queue = useRef<string[]>([]);
  const enterIndex = useRef(0);

  const nextEnterIndex = useCallback(() => {
    if (enterIndex.current === 0) queueMicrotask(() => (enterIndex.current = 0));

    return Math.min(enterIndex.current++, 4);
  }, []);

  const setTask = useCallback((id: string, entry: TaskEntry | null) => {
    if (entry) tasks.current.set(id, entry);
    else tasks.current.delete(id);
    let first: [string, TaskEntry] | null = null;

    for (const task of tasks.current) {
      if (task[1].status !== "active" && task[1].status !== "requires-action") continue;
      const isEarlier =
        !first ||
        first[1].element.compareDocumentPosition(task[1].element) &
          Node.DOCUMENT_POSITION_PRECEDING;

      if (isEarlier) first = task;
    }
    setCurrentTask(first?.[0] ?? null);
  }, []);

  const announce = useCallback((message: string) => {
    if (queue.current.length === 0) {
      queueMicrotask(() => {
        const text = queue.current.join(". ");

        queue.current = [];
        setAnnouncement(({id}) => ({id: id + 1, text}));
      });
    }
    queue.current.push(message);
  }, []);

  const previousStatus = useRef(status);

  useEffect(() => {
    const didComplete = status === "complete" && previousStatus.current !== "complete";

    previousStatus.current = status;
    // Collapsing while someone is working inside the tasks would drop their focus.
    if (didComplete && collapseOnComplete && !contentRef.current?.contains(document.activeElement)) {
      setExpanded(false);
    }
  }, [collapseOnComplete, setExpanded, status]);

  useEffect(() => {
    hasRendered.current = true;

    return () => {
      hasRendered.current = false;
    };
  }, []);

  const context = useMemo(
    () => ({announce, contentRef, currentTask, hasRendered, nextEnterIndex, setTask, status}),
    [announce, currentTask, nextEnterIndex, setTask, status],
  );

  return (
    <RootContext value={context}>
      <Disclosure
        className={composeClass(
          className,
          "agent-progress",
          `agent-progress--${variant}`,
          size === "sm" && "agent-progress--sm",
        )}
        data-size={size}
        data-slot="agent-progress"
        data-status={status}
        isExpanded={isExpanded}
        onExpandedChange={setExpanded}
        {...props}
      >
        {(values) => (
          <>
            {typeof children === "function" ? children({isExpanded: values.isExpanded}) : children}
            <span aria-live="polite" className="agent-progress__announcer" role="log">
              <span key={announcement.id}>{announcement.text}</span>
            </span>
          </>
        )}
      </Disclosure>
    </RootContext>
  );
}
AgentProgressRoot.displayName = "AgentProgress";

export interface AgentProgressHeaderProps extends DisclosureTriggerProps {
  /** @default 3 */
  headingLevel?: number;
  ref?: Ref<HTMLButtonElement>;
}

function AgentProgressHeader({className, headingLevel = 3, ...props}: AgentProgressHeaderProps) {
  return (
    <Disclosure.Heading className="agent-progress__heading" level={headingLevel}>
      <Disclosure.Trigger
        className={composeClass(className, "agent-progress__header")}
        data-slot="agent-progress-header"
        {...props}
      />
    </Disclosure.Heading>
  );
}
AgentProgressHeader.displayName = "AgentProgress.Header";

function AgentProgressHeaderRow({className, ...props}: ComponentPropsWithRef<"div">) {
  return (
    <div
      className={cx("agent-progress__header-row", className)}
      data-slot="agent-progress-header-row"
      {...props}
    />
  );
}
AgentProgressHeaderRow.displayName = "AgentProgress.HeaderRow";

function AgentProgressHeaderAction({className, ...props}: ComponentPropsWithRef<"div">) {
  return (
    <Entering
      as="div"
      className={cx("agent-progress__header-action", className)}
      data-slot="agent-progress-header-action"
      {...(props as ComponentPropsWithRef<"span">)}
    />
  );
}
AgentProgressHeaderAction.displayName = "AgentProgress.HeaderAction";

function AgentProgressTitle({className, ...props}: ComponentPropsWithRef<"span">) {
  return (
    <span
      className={cx("agent-progress__title", className)}
      data-slot="agent-progress-title"
      {...props}
    />
  );
}
AgentProgressTitle.displayName = "AgentProgress.Title";

function Mark({isAnimated, status}: {isAnimated: boolean; status: AgentProgressTaskDisplayStatus}) {
  return (
    <span
      key={status}
      className="agent-progress__task-mark"
      data-animated={isAnimated || undefined}
      data-status={status}
    >
      {status === "complete" ? <CheckIcon /> : null}
      {status === "error" ? <CloseIcon /> : null}
      {status === "requires-action" ? <PauseIcon /> : null}
      {status === "skipped" ? <MinusIcon /> : null}
      {status === "pending" ? (
        <svg aria-hidden="true" viewBox="0 0 16 16">
          <circle cx="8" cy="8" fill="none" pathLength="42" r="7" stroke="currentColor" />
        </svg>
      ) : null}
    </span>
  );
}

function withIcon(children: ReactNode, className: string, status: string): ReactNode {
  if (!isValidElement<{className?: string; "data-status"?: string}>(children)) return children;

  return cloneElement(children, {
    className: cx(className, children.props.className),
    "data-status": status,
  });
}

function useHasChanged(value: unknown) {
  const [initial] = useState(value);
  const [hasChanged, setHasChanged] = useState(false);

  if (!hasChanged && value !== initial) setHasChanged(true);

  return hasChanged || value !== initial;
}

function AgentProgressStatusMark({children, className, ...props}: ComponentPropsWithRef<"span">) {
  const {status} = useRoot();
  const hasChanged = useHasChanged(status);

  if (status === "planning") return null;

  return (
    <Entering
      aria-hidden="true"
      className={cx("agent-progress__status-mark", className)}
      data-slot="agent-progress-status-mark"
      data-status={status}
      {...props}
    >
      {children ? (
        withIcon(children, "agent-progress__status-icon", status)
      ) : (
        <Mark key={status} isAnimated={hasChanged} status={RUN_MARKS[status]} />
      )}
    </Entering>
  );
}
AgentProgressStatusMark.displayName = "AgentProgress.StatusMark";

export interface AgentProgressSummaryProps extends ComponentPropsWithRef<"span"> {
  /** Replaces the status word. `null` hides it. */
  statusLabel?: ReactNode;
}

function AgentProgressSummary({
  children,
  className,
  statusLabel,
  ...props
}: AgentProgressSummaryProps) {
  const {status} = useRoot();
  const label = statusLabel === undefined ? RUN_LABELS[status] : statusLabel;
  const hasDetail = flattenChildren(children).length > 0;

  return (
    <span
      className={cx("agent-progress__summary", className)}
      data-slot="agent-progress-summary"
      data-status={status}
      {...props}
    >
      {label === null || label === "" ? null : (
        <Entering
          key={`status-${status}-${textOf(label)}`}
          className="agent-progress__summary-status"
          data-hidden={(statusLabel === undefined && status === "running") || undefined}
        >
          {label}
        </Entering>
      )}
      {hasDetail ? (
        <Entering
          // Fades when the wording changes, but not on every tick of a timer.
          key={`detail-${textOf(children).replace(/\d+/g, "#")}`}
          className="agent-progress__summary-detail"
        >
          {children}
        </Entering>
      ) : null}
    </span>
  );
}
AgentProgressSummary.displayName = "AgentProgress.Summary";

function AgentProgressIndicator({className, ...props}: DisclosureIndicatorProps) {
  return (
    <Disclosure.Indicator
      aria-hidden="true"
      className={cx("agent-progress__indicator", className)}
      {...props}
    />
  );
}
AgentProgressIndicator.displayName = "AgentProgress.Indicator";

export interface AgentProgressContentProps extends DisclosureContentProps {
  ref?: Ref<HTMLDivElement>;
}

function AgentProgressContent({children, className, ref, ...props}: AgentProgressContentProps) {
  const {contentRef} = useRoot();

  return (
    <Disclosure.Content
      ref={mergeRefs(contentRef, ref) as never}
      className={composeClass(className, "agent-progress__content")}
      {...props}
    >
      <div className="agent-progress__body">{children as ReactNode}</div>
    </Disclosure.Content>
  );
}
AgentProgressContent.displayName = "AgentProgress.Content";

export interface AgentProgressListProps extends ComponentPropsWithRef<"ol"> {
  /** Visually hidden status text, read before each task. */
  statusLabel?: (renderProps: AgentProgressTaskStatusLabelRenderProps) => ReactNode;
}

function AgentProgressList({className, statusLabel, ...props}: AgentProgressListProps) {
  return (
    <ListContext value={statusLabel}>
      <ol
        className={cx("agent-progress__list", className)}
        data-slot="agent-progress-list"
        // Safari drops list semantics when `list-style` is none.
        role="list"
        {...props}
      />
    </ListContext>
  );
}
AgentProgressList.displayName = "AgentProgress.List";

export interface AgentProgressTaskProps extends ComponentPropsWithRef<"li"> {
  /** @default "pending" */
  status?: AgentProgressTaskStatus;
  /** Shown instead of the title while the task is `active`. */
  activeLabel?: ReactNode;
  /** Elapsed time, shown in `TaskMeta`. */
  elapsed?: ReactNode;
}

function AgentProgressTask({
  activeLabel,
  children,
  className,
  elapsed,
  ref,
  status: statusProp = "pending",
  ...props
}: AgentProgressTaskProps) {
  const {announce, currentTask, setTask, status: runStatus} = useRoot();
  const statusLabel = use(ListContext);
  const id = useId();
  const itemRef = useRef<HTMLLIElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const isRunOver = runStatus === "stopped" || runStatus === "error";
  const status: AgentProgressTaskDisplayStatus =
    statusProp === "active" && isRunOver ? "interrupted" : statusProp;
  const defaultLabel = TASK_LABELS[status];
  const label = statusLabel?.({defaultLabel, status}) || defaultLabel;
  const labelText = textOf(label) || defaultLabel;
  const latestLabel = useRef(labelText);

  latestLabel.current = labelText;
  useEnter(itemRef, true);

  useLayoutEffect(() => {
    setTask(id, {element: itemRef.current!, status});

    return () => setTask(id, null);
  }, [id, setTask, status]);

  const announced = useRef(status);

  useEffect(() => {
    if (announced.current === status) return;
    announced.current = status;
    announce(`${titleRef.current?.textContent ?? ""}, ${latestLabel.current}`);
  }, [announce, status]);

  const hasChanged = useHasChanged(status);
  const context = useMemo(
    () => ({activeLabel, elapsed, hasChanged, status, titleRef}),
    [activeLabel, elapsed, hasChanged, status],
  );
  const parts = flattenChildren(children);
  const indicator = parts.find((part) => isElementOf(part, AgentProgressTaskIndicator));

  return (
    <TaskContext value={context}>
      <li
        ref={mergeRefs(ref, itemRef)}
        aria-current={currentTask === id ? "step" : undefined}
        className={cx("agent-progress__task", className)}
        data-slot="agent-progress-task"
        data-status={status}
        {...props}
      >
        {indicator ?? <AgentProgressTaskIndicator />}
        <div className="agent-progress__task-body">
          <span className="agent-progress__task-status">{label} </span>
          {parts.filter((part) => part !== indicator)}
        </div>
      </li>
    </TaskContext>
  );
}
AgentProgressTask.displayName = "AgentProgress.Task";

export interface AgentProgressTaskIndicatorProps extends Omit<
  ComponentPropsWithRef<"span">,
  "children"
> {
  children?: ReactNode | ((renderProps: AgentProgressTaskIndicatorRenderProps) => ReactNode);
}

function AgentProgressTaskIndicator({
  children,
  className,
  ...props
}: AgentProgressTaskIndicatorProps) {
  const {hasChanged, status} = useTask();
  const custom = typeof children === "function" ? children({status}) : children;

  return (
    <span
      aria-hidden="true"
      className={cx("agent-progress__task-indicator", className)}
      data-slot="agent-progress-task-indicator"
      data-status={status}
      {...props}
    >
      {custom ? (
        <span className="agent-progress__task-mark" data-custom="true">
          {withIcon(custom, "agent-progress__task-icon", status)}
        </span>
      ) : (
        <Mark key={status} isAnimated={hasChanged} status={status} />
      )}
    </span>
  );
}
AgentProgressTaskIndicator.displayName = "AgentProgress.TaskIndicator";

function AgentProgressTaskTitle({
  children,
  className,
  ref,
  ...props
}: ComponentPropsWithRef<"div">) {
  const {activeLabel, status, titleRef} = useTask();

  return (
    <div
      ref={mergeRefs(ref, titleRef)}
      className={cx("agent-progress__task-title", className)}
      data-slot="agent-progress-task-title"
      {...props}
    >
      {status === "active" && activeLabel ? activeLabel : children}
    </div>
  );
}
AgentProgressTaskTitle.displayName = "AgentProgress.TaskTitle";

function AgentProgressTaskDescription({className, ...props}: ComponentPropsWithRef<"div">) {
  return (
    <div
      className={cx("agent-progress__task-description", className)}
      data-slot="agent-progress-task-description"
      {...props}
    />
  );
}
AgentProgressTaskDescription.displayName = "AgentProgress.TaskDescription";

function AgentProgressTaskMeta({children, className, ...props}: ComponentPropsWithRef<"div">) {
  const {elapsed} = useTask();
  const content = children ?? elapsed;

  if (content == null || content === false) return null;

  return (
    <div
      className={cx("agent-progress__task-meta", className)}
      data-slot="agent-progress-task-meta"
      {...props}
    >
      {content}
    </div>
  );
}
AgentProgressTaskMeta.displayName = "AgentProgress.TaskMeta";

function AgentProgressTaskActions({className, ...props}: ComponentPropsWithRef<"div">) {
  return (
    <Entering as="div" className="agent-progress__task-actions-frame">
      <div
        className={cx("agent-progress__task-actions", className)}
        data-slot="agent-progress-task-actions"
        {...props}
      />
    </Entering>
  );
}
AgentProgressTaskActions.displayName = "AgentProgress.TaskActions";

function AgentProgressTaskContent({className, ...props}: ComponentPropsWithRef<"div">) {
  return (
    <Entering
      as="div"
      className={cx("agent-progress__task-content", className)}
      data-slot="agent-progress-task-content"
      {...(props as ComponentPropsWithRef<"span">)}
    />
  );
}
AgentProgressTaskContent.displayName = "AgentProgress.TaskContent";

function AgentProgressFooter({className, ...props}: ComponentPropsWithRef<"div">) {
  return (
    <Entering
      as="div"
      className={cx("agent-progress__footer", className)}
      data-slot="agent-progress-footer"
      {...(props as ComponentPropsWithRef<"span">)}
    />
  );
}
AgentProgressFooter.displayName = "AgentProgress.Footer";

export const AgentProgress = Object.assign(AgentProgressRoot, {
  Content: AgentProgressContent,
  Footer: AgentProgressFooter,
  Header: AgentProgressHeader,
  HeaderAction: AgentProgressHeaderAction,
  HeaderRow: AgentProgressHeaderRow,
  Indicator: AgentProgressIndicator,
  List: AgentProgressList,
  Root: AgentProgressRoot,
  StatusMark: AgentProgressStatusMark,
  Summary: AgentProgressSummary,
  Task: AgentProgressTask,
  TaskActions: AgentProgressTaskActions,
  TaskContent: AgentProgressTaskContent,
  TaskDescription: AgentProgressTaskDescription,
  TaskIndicator: AgentProgressTaskIndicator,
  TaskMeta: AgentProgressTaskMeta,
  TaskTitle: AgentProgressTaskTitle,
  Title: AgentProgressTitle,
});
