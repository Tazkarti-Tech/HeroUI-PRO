"use client";

import type {KeyboardEvent, ReactElement, Ref, RefObject} from "react";
import type {
  AutocompleteProps,
  PopoverProps,
  TokenFieldProps,
  TokenInputProps,
  TokenProps,
} from "react-aria-components";
import type {TokenSegment} from "react-stately/useTokenFieldState";

import {useCallback, useLayoutEffect, useMemo, useRef, useState} from "react";
import {
  Autocomplete,
  Popover,
  Token,
  TokenField,
  TokenFieldValue,
  TokenInput,
} from "react-aria-components";
import {mergeRefs} from "react-aria/mergeRefs";
import {tokenFieldPositionToDOMRange} from "react-aria/useTokenField";

import {composeClass} from "../../utils/cx.ts";
import {useControllable} from "../../utils/use-controllable.ts";

import {usePromptInput} from "./context.ts";

export {TokenFieldValue};

export interface TokenPosition {
  /** Of the segment. */
  index: number;
  /** In its text. */
  offset: number;
}

interface ActiveTrigger {
  anchor: TokenPosition;
  query: string;
  trigger: string;
}

const NOTHING: ActiveTrigger | null = null;

/** Finds the trigger that the text before the caret belongs to, such as `@ad` in `ask @ad|`. */
export function findTrigger(
  value: TokenFieldValue,
  triggers: string[],
  allowsSpaces: boolean,
): ActiveTrigger | null {
  if (!value.selectedRange.isCollapsed) return NOTHING;
  const {index, offset} = value.caretPosition;
  const segment = value.segments[index];

  if (segment?.type !== "text") return NOTHING;
  const text = segment.text.slice(0, offset);
  let found: ActiveTrigger | null = NOTHING;

  for (const trigger of triggers) {
    const start = text.lastIndexOf(trigger);

    if (start === -1 || (found && start < found.anchor.offset)) continue;
    const query = text.slice(start + trigger.length);
    // An address such as me@example.com is no mention.
    const isWordStart = start === 0 ? index === 0 : /\s/.test(text[start - 1]!);

    if (!isWordStart || (allowsSpaces ? /\n/ : /\s/).test(query)) continue;
    found = {anchor: {index, offset: start}, query, trigger};
  }

  return found;
}

export interface UsePromptInputTokensOptions {
  /** What opens the menu at the start of a word. @default ["@", "/"] */
  triggers?: string[];
  /** Whether a query goes on after a space. @default false */
  allowsSpaces?: boolean;
  defaultValue?: TokenFieldValue;
  value?: TokenFieldValue;
  onChange?: (value: TokenFieldValue) => void;
}

export interface InsertTokenOptions {
  /** @default true */
  appendSpace?: boolean;
  /** Anything to keep with the token, such as the id of a person. */
  value?: unknown;
}

export interface PromptInputTokenState {
  /** Where the trigger starts. */
  anchor: TokenPosition | null;
  /** Hides the menu until the next edit or move of the caret. */
  close: () => void;
  inputRef: RefObject<HTMLDivElement | null>;
  /** Replaces the trigger and its query, or adds a token at the caret. */
  insertToken: (text: string, options?: InsertTokenOptions) => void;
  isOpen: boolean;
  /** The text after the trigger. */
  query: string;
  setValue: (value: TokenFieldValue) => void;
  trigger: string | null;
  value: TokenFieldValue;
  /** For the parts, not for your code. */
  internal: {dismiss: () => void; setFocused: (isFocused: boolean) => void};
}

const DEFAULT_TRIGGERS = ["@", "/"];

const placeOf = (active: ActiveTrigger | null) =>
  active && `${active.trigger}${active.anchor.index}:${active.anchor.offset}`;

export function usePromptInputTokens({
  allowsSpaces = false,
  defaultValue,
  onChange,
  triggers = DEFAULT_TRIGGERS,
  value: valueProp,
}: UsePromptInputTokensOptions = {}): PromptInputTokenState {
  const [value, setValue] = useControllable<TokenFieldValue>(
    valueProp,
    () => defaultValue ?? new TokenFieldValue([]),
    onChange,
  );
  const inputRef = useRef<HTMLDivElement>(null);
  const [isFocused, setFocused] = useState(false);
  const [closedValue, setClosedValue] = useState<TokenFieldValue>();
  const [dismissedPlace, setDismissedPlace] = useState<string | null>(null);
  const active = findTrigger(value, triggers, allowsSpaces);
  const place = placeOf(active);
  const latest = useRef({active, place, value});

  latest.current = {active, place, value};

  // Escape only counts for the trigger it was pressed in.
  if (dismissedPlace !== null && dismissedPlace !== place) setDismissedPlace(null);

  const close = useCallback(() => setClosedValue(latest.current.value), []);
  const dismiss = useCallback(() => setDismissedPlace(latest.current.place), []);

  const insertToken = useCallback(
    (text: string, {appendSpace = true, value: data}: InsertTokenOptions = {}) => {
      const {active, value} = latest.current;
      const {end, start} = value.selectedRange;

      setValue(
        value.replaceRangeWithSegments(
          active?.anchor ?? start,
          end,
          [
            {text, type: "token", value: data},
            ...(appendSpace ? [{text: " ", type: "text" as const}] : []),
          ],
          false,
        ),
      );
      inputRef.current?.focus();
    },
    [setValue],
  );

  return {
    anchor: active?.anchor ?? null,
    close,
    inputRef,
    insertToken,
    internal: useMemo(() => ({dismiss, setFocused}), [dismiss]),
    isOpen: isFocused && !!active && dismissedPlace !== place && closedValue !== value,
    query: active?.query ?? "",
    setValue,
    trigger: active?.trigger ?? null,
    value,
  };
}

export type PromptInputTokensProps = AutocompleteProps<object>;

/** Lets the arrow keys move through the menu while the caret stays in the field. */
export function PromptInputTokens(props: PromptInputTokensProps) {
  return <Autocomplete {...props} />;
}
PromptInputTokens.displayName = "PromptInput.Tokens";

export interface PromptInputTokenInputProps
  extends
    Omit<TokenInputProps, "children">,
    Pick<
      TokenFieldProps,
      "aria-describedby" | "aria-label" | "aria-labelledby" | "autoFocus" | "onBlur" | "onFocus"
    > {
  tokens: PromptInputTokenState;
  /** Draws a token. */
  children?: (segment: TokenSegment) => ReactElement;
  /** Whether Shift+Enter starts a new line. @default true */
  allowsNewlines?: boolean;
  /** @default false */
  allowSubmitWhileRunning?: boolean;
  isDisabled?: boolean;
  /** @default false */
  isReadOnly?: boolean;
  /** @default "What do you want to know?" */
  placeholder?: string;
  ref?: Ref<HTMLDivElement>;
}

interface Continues {
  continuePropagation: () => void;
}

const drawToken = ({text}: TokenSegment) => <PromptInputToken>{text}</PromptInputToken>;

/** A field that can hold tokens, used in place of the text area. */
export function PromptInputTokenInput({
  allowSubmitWhileRunning = false,
  allowsNewlines = true,
  "aria-describedby": ariaDescribedby,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  autoFocus,
  children = drawToken,
  className,
  isDisabled: isDisabledProp,
  isReadOnly = false,
  onBlur,
  onFocus,
  placeholder = "What do you want to know?",
  ref,
  tokens,
  ...props
}: PromptInputTokenInputProps) {
  const {isExpanded, isInputDisabled, isRunning, layout, reportWrap, setValue, submit} =
    usePromptInput();
  const {inputRef, internal, isOpen, value} = tokens;
  const isDisabled = isDisabledProp ?? isInputDisabled;
  const isLine = layout === "compact" && !isExpanded;
  const text = value.toString();

  // The send button and the compact layout only know plain text.
  useLayoutEffect(() => setValue(text), [setValue, text]);

  useLayoutEffect(() => {
    const input = inputRef.current;

    if (!input || !isLine) return;
    const {lineHeight, paddingBlockEnd, paddingBlockStart} = getComputedStyle(input);
    const padding = parseFloat(paddingBlockStart) + parseFloat(paddingBlockEnd);

    reportWrap(input.scrollHeight - padding > 1.5 * parseFloat(lineHeight));
  }, [inputRef, isLine, reportWrap, text]);

  return (
    <TokenField
      allowsNewlines={allowsNewlines}
      aria-describedby={ariaDescribedby}
      aria-label={ariaLabel ?? (ariaLabelledby ? undefined : placeholder)}
      aria-labelledby={ariaLabelledby}
      autoFocus={autoFocus}
      className="prompt-input__token-field"
      isDisabled={isDisabled}
      isReadOnly={isReadOnly}
      value={value}
      onBlur={(event) => {
        // While the arrow keys move through the menu, React Aria sends blur events, although the
        // field keeps the focus.
        if (document.activeElement !== inputRef.current) internal.setFocused(false);
        onBlur?.(event);
      }}
      onChange={tokens.setValue}
      onFocus={(event) => {
        internal.setFocused(true);
        onFocus?.(event);
      }}
      onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key === "Escape" && isOpen) {
          // Only the menu closes, not a dialog around the composer.
          event.preventDefault();
          internal.dismiss();
        } else {
          // React Aria keeps keys to itself otherwise, and shortcuts of the page would stop working.
          (event as KeyboardEvent<HTMLDivElement> & Partial<Continues>).continuePropagation?.();
        }
      }}
      onSubmit={() => {
        if (!isRunning || allowSubmitWhileRunning) submit();
      }}
    >
      <TokenInput
        ref={mergeRefs(inputRef, ref)}
        aria-placeholder={placeholder}
        className={composeClass(className, "prompt-input__token-input")}
        data-empty={text === "" || undefined}
        data-placeholder={placeholder}
        data-slot="prompt-input-token-input"
        {...props}
      >
        {children}
      </TokenInput>
    </TokenField>
  );
}
PromptInputTokenInput.displayName = "PromptInput.TokenInput";

export type PromptInputTokenProps = TokenProps & {ref?: Ref<HTMLSpanElement>};

export function PromptInputToken({className, ...props}: PromptInputTokenProps) {
  return (
    <Token
      className={composeClass(className, "prompt-input__token")}
      data-slot="prompt-input-token"
      {...props}
    />
  );
}
PromptInputToken.displayName = "PromptInput.Token";

export interface PromptInputTokenSuggestionsProps extends Omit<
  PopoverProps,
  "getTargetRect" | "triggerRef"
> {
  tokens: PromptInputTokenState;
  ref?: Ref<HTMLElement>;
}

/** A menu next to the trigger. It stays hidden without items. */
export function PromptInputTokenSuggestions({
  className,
  tokens,
  ...props
}: PromptInputTokenSuggestionsProps) {
  const {anchor, close, inputRef, isOpen} = tokens;

  return (
    <Popover
      isNonModal
      className={composeClass(className, "prompt-input__token-suggestions popover")}
      data-slot="prompt-input-token-suggestions"
      getTargetRect={(input) =>
        anchor ? tokenFieldPositionToDOMRange(input, anchor).getBoundingClientRect() : null
      }
      isOpen={isOpen}
      placement="bottom start"
      triggerRef={inputRef}
      onOpenChange={(isOpen) => {
        if (!isOpen) close();
      }}
      {...props}
    />
  );
}
PromptInputTokenSuggestions.displayName = "PromptInput.TokenSuggestions";
