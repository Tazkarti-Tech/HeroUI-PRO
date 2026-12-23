"use client";

import type {
  ButtonProps,
  CardRootProps,
  CheckboxGroupProps,
  CheckboxRootProps,
  CloseButtonProps,
  InputProps,
  RadioGroupProps,
  RadioRootProps,
} from "@heroui/react";
import type {ComponentPropsWithRef, KeyboardEvent, ReactNode, Ref, RefObject} from "react";

import {
  Button,
  Card,
  Checkbox,
  CheckboxGroup,
  CloseButton,
  Description,
  Input,
  Radio,
  RadioGroup,
  ScrollShadow,
} from "@heroui/react";
import {
  Fragment,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {useLocale} from "react-aria-components";
import {mergeRefs} from "react-aria/mergeRefs";

import {composeClass, cx} from "../../utils/cx.ts";
import {useControllable} from "../../utils/use-controllable.ts";

export interface ApprovalCardOptionItem {
  id: string;
  label: string;
  description?: string;
}

export interface ApprovalCardQuestion {
  id: string;
  title: string;
  /** Without options and `allowCustom`, the question asks for approval of one action. */
  options?: ApprovalCardOptionItem[];
  /** @default "single" */
  selectionMode?: "multiple" | "single";
  /** Adds a text field for another answer. @default false */
  allowCustom?: boolean;
  /** @default true */
  allowSkip?: boolean;
}

export interface ApprovalCardAnswer {
  /** The ids of the picked options. Empty for an approval. */
  selected: string[];
  custom?: string;
}

/** The answers by the id of their question. */
export type ApprovalCardValue = Record<string, ApprovalCardAnswer>;

export interface ApprovalCardSubmitResult {
  answers: ApprovalCardValue;
  /** The ids of the questions without an answer. */
  skipped: string[];
}

const isConfirmation = ({allowCustom, options}: ApprovalCardQuestion) =>
  !options?.length && !allowCustom;

const isAnswered = (question: ApprovalCardQuestion, value: ApprovalCardValue) => {
  const answer = value[question.id];

  if (!answer) return false;

  return isConfirmation(question) || answer.selected.length > 0 || !!answer.custom?.trim();
};

/** Splits the questions into the ones with and without an answer. */
export function getApprovalCardResult(
  questions: ApprovalCardQuestion[],
  value: ApprovalCardValue,
): ApprovalCardSubmitResult {
  const answers: ApprovalCardValue = {};
  const skipped: string[] = [];

  for (const question of questions) {
    if (!isAnswered(question, value)) {
      skipped.push(question.id);
      continue;
    }
    const {custom, selected} = value[question.id]!;
    const text = custom?.trim();

    answers[question.id] = text ? {custom: text, selected} : {selected};
  }

  return {answers, skipped};
}

interface CardContextValue {
  answer: (answer: ApprovalCardAnswer) => void;
  contentId: string;
  contentRef: RefObject<HTMLDivElement | null>;
  goTo: (step: number) => void;
  hasSwapped: boolean;
  isLastStep: boolean;
  next: () => void;
  onDismiss?: () => void;
  question: ApprovalCardQuestion;
  questions: ApprovalCardQuestion[];
  registerSteps: () => () => void;
  registerTitle: () => () => void;
  skip: () => void;
  step: number;
  stepsCount: number;
  titleId: string;
  titleCount: number;
  value: ApprovalCardValue;
  /** Fields that stand out from the card. */
  fieldVariant: "primary" | "secondary";
}

const CardContext = createContext<CardContextValue | null>(null);

function useCard() {
  const context = useContext(CardContext);

  if (!context) throw new Error("ApprovalCard parts only work inside an ApprovalCard");

  return context;
}

/** Counts how many of a part are on the page. */
function useCount() {
  const [count, setCount] = useState(0);
  const register = useCallback(() => {
    setCount((current) => current + 1);

    return () => setCount((current) => current - 1);
  }, []);

  return [count, register] as const;
}

export interface ApprovalCardProps
  extends
    Omit<ComponentPropsWithRef<"div">, "defaultValue" | "onChange" | "onSubmit">,
    Pick<CardRootProps, "render" | "variant"> {
  questions: ApprovalCardQuestion[];
  value?: ApprovalCardValue;
  defaultValue?: ApprovalCardValue;
  onChange?: (value: ApprovalCardValue) => void;
  /** The index of the question that shows. */
  currentStep?: number;
  /** @default 0 */
  defaultStep?: number;
  onStepChange?: (step: number) => void;
  onSubmit?: (result: ApprovalCardSubmitResult) => void;
  onSkip?: (questionId: string) => void;
  onDismiss?: () => void;
}

export function ApprovalCardRoot({
  children,
  className,
  currentStep,
  defaultStep = 0,
  defaultValue,
  onChange,
  onDismiss,
  onKeyDown,
  onKeyDownCapture,
  onSkip,
  onStepChange,
  onSubmit,
  questions,
  ref,
  value: valueProp,
  variant = "default",
  ...props
}: ApprovalCardProps) {
  const [value, setValue] = useControllable<ApprovalCardValue>(
    valueProp,
    defaultValue ?? {},
    onChange,
  );
  const [stepState, setStep] = useControllable(currentStep, defaultStep, onStepChange);
  const [titleCount, registerTitle] = useCount();
  const [stepsCount, registerSteps] = useCount();
  const rootRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const shouldFocus = useRef(false);
  const id = useId();
  const step = Math.min(Math.max(stepState, 0), questions.length - 1);
  const question = questions[step];
  const [firstQuestion] = useState(question?.id);
  const [hasSwapped, setHasSwapped] = useState(false);
  const isLastStep = step >= questions.length - 1;

  if (!hasSwapped && question?.id !== firstQuestion) setHasSwapped(true);

  // After Continue or Skip, the answers of the next question are ready for the arrow keys.
  useEffect(() => {
    if (!shouldFocus.current) return;
    shouldFocus.current = false;
    const content = contentRef.current;
    const target =
      content?.querySelector<HTMLElement>("input:checked") ??
      content?.querySelector<HTMLElement>("input:not(:disabled)");

    if (target) target.focus();
    else if (!rootRef.current?.contains(document.activeElement)) rootRef.current?.focus();
  }, [question?.id]);

  if (!question) return null;

  const change = (answer: ApprovalCardAnswer | null) => {
    const {[question.id]: _, ...rest} = value;
    const nextValue = answer ? {...rest, [question.id]: answer} : rest;

    setValue(nextValue);

    return nextValue;
  };

  const leave = (nextValue: ApprovalCardValue) => {
    if (isLastStep) {
      onSubmit?.(getApprovalCardResult(questions, nextValue));
    } else {
      shouldFocus.current = true;
      setStep(step + 1);
    }
  };

  const canContinue = isConfirmation(question) || isAnswered(question, value);

  const next = () => {
    if (!canContinue) return;
    leave(isConfirmation(question) ? change({selected: []}) : value);
  };

  const skip = () => {
    const nextValue = value[question.id] ? change(null) : value;

    onSkip?.(question.id);
    leave(nextValue);
  };

  const context: CardContextValue = {
    answer: (answer) => change(answer.selected.length > 0 || answer.custom ? answer : null),
    contentId: `${id}-content`,
    contentRef,
    fieldVariant: variant === "secondary" || variant === "tertiary" ? "primary" : "secondary",
    goTo: setStep,
    hasSwapped,
    isLastStep,
    next,
    onDismiss,
    question,
    questions,
    registerSteps,
    registerTitle,
    skip,
    step,
    stepsCount,
    titleCount,
    titleId: `${id}-title`,
    value,
  };

  const onShortcut = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDownCapture?.(event);
    if (event.defaultPrevented || event.nativeEvent.isComposing) return;
    if (event.key !== "Enter" || !canContinue || event.altKey || event.shiftKey) return;
    const {type} = event.target as HTMLInputElement;
    const isOption = type === "radio" || type === "checkbox";

    if (!event.metaKey && !event.ctrlKey && !isOption) return;
    // Handled on the way down, because options keep Enter to themselves, and so that a focused Skip
    // button does not see the key as well.
    event.preventDefault();
    event.stopPropagation();
    next();
  };

  const onKey = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.nativeEvent.isComposing) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const target = event.target as HTMLInputElement;
    const isTyping =
      target.type !== "radio" &&
      target.type !== "checkbox" &&
      !!target.closest("input, textarea, select, [contenteditable]");

    if (event.key === "Enter" && isTyping && contentRef.current?.contains(target)) {
      event.preventDefault();
      next();
    }
    if (isTyping || !/^[1-9]$/.test(event.key)) return;
    const option = question.options?.[Number(event.key) - 1];
    const input = [
      ...(contentRef.current?.querySelectorAll<HTMLElement>("[data-option]") ?? []),
    ]
      .find((element) => element.dataset.option === option?.id)
      ?.querySelector<HTMLInputElement>("input:not(:disabled)");

    if (!input) return;
    event.preventDefault();
    input.focus();
    input.click();
  };

  return (
    <CardContext value={context}>
      <Card
        ref={mergeRefs(rootRef, ref)}
        aria-label={titleCount > 0 ? undefined : question.title}
        aria-labelledby={titleCount > 0 ? `${id}-title` : undefined}
        className={cx("approval-card", className)}
        data-slot="approval-card"
        role="group"
        tabIndex={-1}
        variant={variant}
        onKeyDown={onKey}
        onKeyDownCapture={onShortcut}
        {...props}
      >
        {children ?? (
          <>
            <ApprovalCardHeader>
              <ApprovalCardTitle />
              {onDismiss ? <ApprovalCardDismiss /> : null}
            </ApprovalCardHeader>
            <ApprovalCardContent>
              <ApprovalCardOptions />
              <ApprovalCardCustomInput />
            </ApprovalCardContent>
            <ApprovalCardFooter>
              {questions.length > 1 ? (
                <>
                  <ApprovalCardSteps />
                  <ApprovalCardStepCount />
                  <ApprovalCardSkippedCount />
                </>
              ) : null}
              <ApprovalCardActions>
                <ApprovalCardSkip />
                <ApprovalCardContinue />
              </ApprovalCardActions>
            </ApprovalCardFooter>
          </>
        )}
      </Card>
    </CardContext>
  );
}
ApprovalCardRoot.displayName = "ApprovalCard";

type DivProps = ComponentPropsWithRef<"div">;

export type ApprovalCardHeaderProps = DivProps;

export function ApprovalCardHeader({className, ...props}: ApprovalCardHeaderProps) {
  return (
    <div
      className={cx("approval-card__header", className)}
      data-slot="approval-card-header"
      {...props}
    />
  );
}
ApprovalCardHeader.displayName = "ApprovalCard.Header";

export type ApprovalCardTitleProps = DivProps;

/** Names the card. It is no heading, so that a chat keeps its outline. */
export function ApprovalCardTitle({children, className, ...props}: ApprovalCardTitleProps) {
  const {hasSwapped, question, registerTitle, titleId} = useCard();

  useLayoutEffect(() => registerTitle(), [registerTitle]);

  return (
    <div
      key={question.id}
      className={cx("approval-card__title", className)}
      data-slot="approval-card-title"
      data-swapped={hasSwapped || undefined}
      id={titleId}
      {...props}
    >
      {children ?? question.title}
    </div>
  );
}
ApprovalCardTitle.displayName = "ApprovalCard.Title";

export type ApprovalCardDismissProps = CloseButtonProps & {ref?: Ref<HTMLButtonElement>};

export function ApprovalCardDismiss({className, onPress, ...props}: ApprovalCardDismissProps) {
  const {onDismiss} = useCard();

  return (
    <CloseButton
      aria-label="Dismiss"
      className={composeClass(className, "approval-card__dismiss")}
      data-slot="approval-card-dismiss"
      onPress={(event) => {
        onPress?.(event);
        onDismiss?.();
      }}
      {...props}
    />
  );
}
ApprovalCardDismiss.displayName = "ApprovalCard.Dismiss";

export type ApprovalCardContentProps = DivProps;

export function ApprovalCardContent({className, ref, ...props}: ApprovalCardContentProps) {
  const {contentId, contentRef, hasSwapped, question, stepsCount} = useCard();
  const mergedRef = useMemo(() => mergeRefs(contentRef, ref), [contentRef, ref]);

  return (
    <div
      key={question.id}
      ref={mergedRef}
      aria-labelledby={stepsCount > 0 ? `${contentId}-tab` : undefined}
      className={cx("approval-card__content", className)}
      data-slot="approval-card-content"
      data-swapped={hasSwapped || undefined}
      id={contentId}
      role={stepsCount > 0 ? "tabpanel" : undefined}
      {...props}
    />
  );
}
ApprovalCardContent.displayName = "ApprovalCard.Content";

type OptionsOwnProps = "children" | "className" | "defaultValue" | "onChange" | "render" | "style" | "validate" | "value";

export interface ApprovalCardOptionsProps
  extends
    Omit<RadioGroupProps & CheckboxGroupProps, OptionsOwnProps | "ref">,
    Pick<DivProps, "className" | "ref" | "style"> {
  children?: ReactNode | ((option: ApprovalCardOptionItem) => ReactNode);
}

export function ApprovalCardOptions({children, className, ...props}: ApprovalCardOptionsProps) {
  const {answer, fieldVariant, question, titleCount, titleId, value} = useCard();
  const current = value[question.id];
  const options = question.options ?? [];

  if (options.length === 0) return null;
  const shared = {
    "aria-label": titleCount > 0 ? undefined : question.title,
    "aria-labelledby": titleCount > 0 ? titleId : undefined,
    className: cx("approval-card__options", className),
    "data-slot": "approval-card-options",
    variant: fieldVariant,
    ...props,
  };
  const list = (
    <ScrollShadow className="approval-card__option-list" size={24}>
      {typeof children === "function"
        ? options.map((option) => <Fragment key={option.id}>{children(option)}</Fragment>)
        : (children ??
          options.map(({id}) => <ApprovalCardOption key={id} value={id} />))}
    </ScrollShadow>
  );

  return question.selectionMode === "multiple" ? (
    <CheckboxGroup
      {...shared}
      value={current?.selected ?? []}
      onChange={(selected) => answer({...current, selected})}
    >
      {list}
    </CheckboxGroup>
  ) : (
    <RadioGroup
      {...shared}
      value={current?.selected[0] ?? null}
      onChange={(selected) => answer({selected: [selected]})}
    >
      {list}
    </RadioGroup>
  );
}
ApprovalCardOptions.displayName = "ApprovalCard.Options";

export interface ApprovalCardOptionProps
  extends
    Omit<
      CheckboxRootProps & RadioRootProps,
      "children" | "className" | "ref" | "render" | "style" | "value"
    >,
    Pick<DivProps, "className" | "ref" | "style"> {
  /** Replaces the label. */
  children?: ReactNode;
  value: string;
}

export function ApprovalCardOption({
  children,
  className,
  ref,
  value,
  ...props
}: ApprovalCardOptionProps) {
  const {question} = useCard();
  const option = question.options?.find(({id}) => id === value);
  const isMultiple = question.selectionMode === "multiple";
  const shared = {
    ...props,
    className: cx("approval-card__option", className),
    "data-option": value,
    "data-slot": "approval-card-option",
    value,
  };
  const label = (
    <span className="approval-card__option-label">{children ?? option?.label ?? value}</span>
  );
  const description = option?.description ? (
    <Description className="approval-card__option-description">{option.description}</Description>
  ) : null;

  return isMultiple ? (
    <Checkbox ref={ref as never} {...shared}>
      <Checkbox.Content className="approval-card__option-content">
        <Checkbox.Control className="approval-card__option-control">
          <Checkbox.Indicator />
        </Checkbox.Control>
        {label}
      </Checkbox.Content>
      {description}
    </Checkbox>
  ) : (
    <Radio ref={ref as never} {...shared}>
      <Radio.Content className="approval-card__option-content">
        <Radio.Control className="approval-card__option-control">
          <Radio.Indicator />
        </Radio.Control>
        {label}
      </Radio.Content>
      {description}
    </Radio>
  );
}
ApprovalCardOption.displayName = "ApprovalCard.Option";

export type ApprovalCardCustomInputProps = Omit<InputProps, "defaultValue" | "value"> & {
  ref?: Ref<HTMLInputElement>;
};

export function ApprovalCardCustomInput({
  className,
  onChange,
  ...props
}: ApprovalCardCustomInputProps) {
  const {answer, fieldVariant, question, value} = useCard();
  const current = value[question.id];

  if (!question.allowCustom) return null;

  return (
    <Input
      aria-label="Other answer"
      className={composeClass(className, "approval-card__custom-input")}
      data-slot="approval-card-custom-input"
      placeholder="Something else…"
      type="text"
      variant={fieldVariant}
      {...props}
      value={current?.custom ?? ""}
      onChange={(event) => {
        const custom = event.target.value;

        // Only one answer fits a single choice, so typing takes the place of the picked option.
        answer({
          custom,
          selected: question.selectionMode === "multiple" ? (current?.selected ?? []) : [],
        });
        onChange?.(event);
      }}
    />
  );
}
ApprovalCardCustomInput.displayName = "ApprovalCard.CustomInput";

export type ApprovalCardFooterProps = DivProps;

export function ApprovalCardFooter({className, ...props}: ApprovalCardFooterProps) {
  return (
    <div
      className={cx("approval-card__footer", className)}
      data-slot="approval-card-footer"
      {...props}
    />
  );
}
ApprovalCardFooter.displayName = "ApprovalCard.Footer";

export interface ApprovalCardStepRenderProps {
  index: number;
  isAnswered: boolean;
  question: ApprovalCardQuestion;
}

export interface ApprovalCardStepsProps extends Omit<DivProps, "children"> {
  children?: ReactNode | ((renderProps: ApprovalCardStepRenderProps) => ReactNode);
  /** With more questions, the dots move along with the current one. @default 7 */
  maxVisible?: number;
}

const StepsWindowContext = createContext({end: Infinity, start: 0});

export function ApprovalCardSteps({
  children,
  className,
  maxVisible = 7,
  onKeyDown,
  ...props
}: ApprovalCardStepsProps) {
  const {goTo, questions, registerSteps, step, value} = useCard();
  const {direction} = useLocale();
  const count = Math.max(1, maxVisible);
  const start = Math.min(
    Math.max(0, step - Math.floor(count / 2)),
    Math.max(0, questions.length - count),
  );
  const context = useMemo(() => ({end: start + count, start}), [count, start]);

  useLayoutEffect(() => registerSteps(), [registerSteps]);

  return (
    <StepsWindowContext value={context}>
      <div
        aria-label="Questions"
        className={cx("approval-card__steps", className)}
        data-single={questions.length === 1 || undefined}
        data-slot="approval-card-steps"
        role="tablist"
        onKeyDown={(event) => {
          onKeyDown?.(event);
          const forward = direction === "rtl" ? "ArrowLeft" : "ArrowRight";
          const back = direction === "rtl" ? "ArrowRight" : "ArrowLeft";
          const last = questions.length - 1;
          const target = {
            [back]: Math.max(0, step - 1),
            [forward]: Math.min(last, step + 1),
            End: last,
            Home: 0,
          }[event.key];

          if (event.defaultPrevented || target === undefined) return;
          event.preventDefault();
          goTo(target);
          event.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]')[target]?.focus();
        }}
        {...props}
      >
        {typeof children === "function"
          ? questions.map((question, index) => (
              <Fragment key={question.id}>
                {children({index, isAnswered: isAnswered(question, value), question})}
              </Fragment>
            ))
          : (children ?? questions.map(({id}) => <ApprovalCardStep key={id} id={id} />))}
      </div>
    </StepsWindowContext>
  );
}
ApprovalCardSteps.displayName = "ApprovalCard.Steps";

export interface ApprovalCardStepProps extends DivProps {
  /** The id of the question. */
  id: string;
}

export function ApprovalCardStep({className, id, onClick, ...props}: ApprovalCardStepProps) {
  const {contentId, goTo, questions, step, value} = useCard();
  const {end, start} = useContext(StepsWindowContext);
  const index = questions.findIndex((question) => question.id === id);
  const question = questions[index];

  if (!question) return null;
  const isDone = isAnswered(question, value);
  const isCurrent = index === step;
  const isEdge =
    !isCurrent &&
    ((index === start && start > 0) || (index === end - 1 && end < questions.length));

  return (
    // The arrow keys are handled by the list, and a click selects.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events
    <div
      aria-controls={contentId}
      aria-label={`Question ${index + 1}, ${isDone ? "answered" : "not answered"}`}
      aria-selected={isCurrent}
      className={cx("approval-card__step", className)}
      data-answered={isDone || undefined}
      data-current={isCurrent || undefined}
      data-edge={isEdge || undefined}
      data-hidden={index < start || index >= end || undefined}
      data-slot="approval-card-step"
      id={isCurrent ? `${contentId}-tab` : undefined}
      role="tab"
      tabIndex={isCurrent ? 0 : -1}
      onClick={(event) => {
        onClick?.(event);
        goTo(index);
      }}
      {...props}
    />
  );
}
ApprovalCardStep.displayName = "ApprovalCard.Step";

export interface ApprovalCardStepCountRenderProps {
  current: number;
  total: number;
}

export interface ApprovalCardStepCountProps extends Omit<DivProps, "children"> {
  /** Replaces the words for screen readers. */
  children?: ReactNode | ((renderProps: ApprovalCardStepCountRenderProps) => ReactNode);
}

export function ApprovalCardStepCount({
  children,
  className,
  ...props
}: ApprovalCardStepCountProps) {
  const {questions, step} = useCard();
  const current = step + 1;
  const total = questions.length;

  return (
    <div
      className={cx("approval-card__step-count", className)}
      data-single={total === 1 || undefined}
      data-slot="approval-card-step-count"
      {...props}
    >
      <span aria-hidden="true" dir="ltr">
        <span className="approval-card__step-count-current">{current}</span>/{total}
      </span>
      <span aria-live="polite" className="approval-card__sr-only">
        {typeof children === "function"
          ? children({current, total})
          : (children ?? `Question ${current} of ${total}`)}
      </span>
    </div>
  );
}
ApprovalCardStepCount.displayName = "ApprovalCard.StepCount";

export interface ApprovalCardSkippedCountRenderProps {
  count: number;
}

export interface ApprovalCardSkippedCountProps extends Omit<DivProps, "children"> {
  children?: ReactNode | ((renderProps: ApprovalCardSkippedCountRenderProps) => ReactNode);
}

/** Reminds of open questions on the last one. */
export function ApprovalCardSkippedCount({
  children,
  className,
  ...props
}: ApprovalCardSkippedCountProps) {
  const {hasSwapped, isLastStep, question, questions, value} = useCard();
  const count = questions.filter(
    (other) => other.id !== question.id && !isAnswered(other, value),
  ).length;

  return (
    <div
      className={cx("approval-card__skipped-count", className)}
      data-empty={count === 0 || undefined}
      data-last-step={isLastStep || undefined}
      data-slot="approval-card-skipped-count"
      data-swapped={hasSwapped || undefined}
      {...props}
    >
      {typeof children === "function" ? children({count}) : (children ?? `${count} skipped`)}
    </div>
  );
}
ApprovalCardSkippedCount.displayName = "ApprovalCard.SkippedCount";

export type ApprovalCardActionsProps = DivProps;

export function ApprovalCardActions({className, ...props}: ApprovalCardActionsProps) {
  return (
    <div
      className={cx("approval-card__actions", className)}
      data-slot="approval-card-actions"
      {...props}
    />
  );
}
ApprovalCardActions.displayName = "ApprovalCard.Actions";

export interface ApprovalCardSkipProps extends ButtonProps {
  ref?: Ref<HTMLButtonElement>;
}

export function ApprovalCardSkip({children, className, onPress, ...props}: ApprovalCardSkipProps) {
  const {question, skip} = useCard();

  if (question.allowSkip === false) return null;

  return (
    <Button
      className={composeClass(className, "approval-card__skip")}
      data-slot="approval-card-skip"
      size="sm"
      variant="ghost"
      onPress={(event) => {
        onPress?.(event);
        skip();
      }}
      {...props}
    >
      {children ?? "Skip"}
    </Button>
  );
}
ApprovalCardSkip.displayName = "ApprovalCard.Skip";

export interface ApprovalCardContinueRenderProps {
  isLastStep: boolean;
}

export interface ApprovalCardContinueProps extends Omit<ButtonProps, "children"> {
  children?: ReactNode | ((renderProps: ApprovalCardContinueRenderProps) => ReactNode);
  ref?: Ref<HTMLButtonElement>;
}

export function ApprovalCardContinue({
  children,
  className,
  isDisabled,
  onPress,
  ...props
}: ApprovalCardContinueProps) {
  const {hasSwapped, isLastStep, next, question, questions, value} = useCard();
  const labelOf = (isLast: boolean) =>
    typeof children === "function"
      ? children({isLastStep: isLast})
      : (children ?? (isLast ? "Send" : "Continue"));
  const label = labelOf(isLastStep);
  const otherLabel = questions.length > 1 ? labelOf(!isLastStep) : null;

  return (
    <Button
      className={composeClass(className, "approval-card__continue")}
      data-slot="approval-card-continue"
      isDisabled={isDisabled ?? !(isConfirmation(question) || isAnswered(question, value))}
      size="sm"
      onPress={(event) => {
        onPress?.(event);
        next();
      }}
      {...props}
    >
      <span className="approval-card__continue-labels">
        <span
          key={String(isLastStep)}
          className="approval-card__continue-label"
          data-swapped={hasSwapped || undefined}
        >
          {label}
        </span>
        {/* Keeps the width of the longer word, so that Skip stays in its place. */}
        {typeof otherLabel === "string" ? (
          <span aria-hidden="true" className="approval-card__continue-spacer">
            {otherLabel}
          </span>
        ) : null}
      </span>
    </Button>
  );
}
ApprovalCardContinue.displayName = "ApprovalCard.Continue";
