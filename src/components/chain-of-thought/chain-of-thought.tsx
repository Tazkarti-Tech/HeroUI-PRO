"use client";

import type {ReasoningStatus} from "../reasoning/reasoning.tsx";
import type {ComponentPropsWithRef, ReactNode} from "react";

import {createContext, useContext, useMemo} from "react";

import {cx} from "../../utils/cx.ts";
import {CheckIcon, CloseIcon, MinusIcon} from "../../utils/icons.tsx";
import {LoaderRoot} from "../loader/loader.tsx";
import {ReasoningContext} from "../reasoning/reasoning.tsx";

export type ChainOfThoughtStepStatus = "active" | "complete" | "error" | "pending";

/** What a step shows: an active step turns `interrupted` when its run stops or fails. */
export type ChainOfThoughtStepDisplayStatus = ChainOfThoughtStepStatus | "interrupted";

export interface ChainOfThoughtStepStatusLabelRenderProps {
  defaultLabel: string;
  status: ChainOfThoughtStepDisplayStatus;
}

export interface ChainOfThoughtStepIndicatorRenderProps {
  /** Missing for a step without a status. */
  status?: ChainOfThoughtStepDisplayStatus;
}

const STATUS_LABELS: Record<ChainOfThoughtStepDisplayStatus, string> = {
  active: "In progress",
  complete: "Completed",
  error: "Failed",
  interrupted: "Didn't finish",
  pending: "Not started",
};

interface ChainContextValue {
  status: ReasoningStatus;
  statusLabel?: (renderProps: ChainOfThoughtStepStatusLabelRenderProps) => ReactNode;
}

const ChainContext = createContext<ChainContextValue>({status: "complete"});

export interface ChainOfThoughtProps extends ComponentPropsWithRef<"ol"> {
  /** The run. Taken from the `Reasoning` around it, or `"complete"` outside one. */
  status?: ReasoningStatus;
  /** The hidden text before each step. An empty result keeps the built-in one. */
  statusLabel?: (renderProps: ChainOfThoughtStepStatusLabelRenderProps) => ReactNode;
}

export function ChainOfThoughtRoot({
  className,
  status: statusProp,
  statusLabel,
  ...props
}: ChainOfThoughtProps) {
  const reasoning = useContext(ReasoningContext);
  const status = statusProp ?? reasoning?.status ?? "complete";
  const context = useMemo(() => ({status, statusLabel}), [status, statusLabel]);

  return (
    <ChainContext value={context}>
      <ol
        className={cx("chain-of-thought", className)}
        data-slot="chain-of-thought"
        data-status={status}
        {...props}
      />
    </ChainContext>
  );
}
ChainOfThoughtRoot.displayName = "ChainOfThought";

function Mark({children, status}: {children?: ReactNode; status?: ChainOfThoughtStepDisplayStatus}) {
  return (
    // A new element for each status, so that the new mark fades in.
    <span key={status} className="chain-of-thought__step-mark" data-status={status}>
      {status === "complete" ? (children ?? <CheckIcon />) : null}
      {status === "error" ? <CloseIcon /> : null}
      {status === "interrupted" ? <MinusIcon /> : null}
      {status === "active" ? <LoaderRoot role={undefined} size="sm" variant="ring" /> : null}
    </span>
  );
}

export interface ChainOfThoughtStepProps extends ComponentPropsWithRef<"li"> {
  /** Without it, the step shows a neutral dot. */
  status?: ChainOfThoughtStepStatus;
  /** An element takes the place of the check. A function draws the whole mark for every status. */
  indicator?: ReactNode | ((renderProps: ChainOfThoughtStepIndicatorRenderProps) => ReactNode);
}

export function ChainOfThoughtStep({
  children,
  className,
  indicator,
  status: statusProp,
  ...props
}: ChainOfThoughtStepProps) {
  const {status: runStatus, statusLabel} = useContext(ChainContext);
  const hasEnded = runStatus === "stopped" || runStatus === "error";
  const status = hasEnded && statusProp === "active" ? "interrupted" : statusProp;

  // These steps will never start.
  if (hasEnded && status === "pending") return null;
  const defaultLabel = status && STATUS_LABELS[status];

  return (
    <li
      aria-current={status === "active" ? "step" : undefined}
      className={cx("chain-of-thought__step", className)}
      data-slot="chain-of-thought-step"
      data-status={status}
      {...props}
    >
      <span
        aria-hidden="true"
        className="chain-of-thought__step-indicator"
        data-slot="chain-of-thought-step-indicator"
        data-status={status}
      >
        {typeof indicator === "function" ? (
          indicator({status})
        ) : (
          <Mark status={status}>{indicator}</Mark>
        )}
      </span>
      <div className="chain-of-thought__step-body" data-slot="chain-of-thought-step-body">
        {status && defaultLabel ? (
          <span className="chain-of-thought__step-status">
            {statusLabel?.({defaultLabel, status}) || defaultLabel}:{" "}
          </span>
        ) : null}
        {children}
      </div>
    </li>
  );
}
ChainOfThoughtStep.displayName = "ChainOfThought.Step";

export type ChainOfThoughtStepTitleProps = ComponentPropsWithRef<"div">;

export function ChainOfThoughtStepTitle({className, ...props}: ChainOfThoughtStepTitleProps) {
  return (
    <div
      className={cx("chain-of-thought__step-title", className)}
      data-slot="chain-of-thought-step-title"
      {...props}
    />
  );
}
ChainOfThoughtStepTitle.displayName = "ChainOfThought.StepTitle";

export type ChainOfThoughtStepDescriptionProps = ComponentPropsWithRef<"div">;

export function ChainOfThoughtStepDescription({
  className,
  ...props
}: ChainOfThoughtStepDescriptionProps) {
  return (
    <div
      className={cx("chain-of-thought__step-description", className)}
      data-slot="chain-of-thought-step-description"
      {...props}
    />
  );
}
ChainOfThoughtStepDescription.displayName = "ChainOfThought.StepDescription";
