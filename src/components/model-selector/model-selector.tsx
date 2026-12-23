"use client";

import type {ModelSelectorLabels, ModelSelectorModel, ShownRow} from "./context.ts";
import type {
  ButtonProps,
  ListBoxItemProps,
  ListBoxRootProps,
  ListBoxSectionProps,
  SearchFieldProps,
  SelectPopoverProps,
  SelectRootProps,
} from "@heroui/react";
import type {ReactNode, Ref} from "react";

import {Button, Chip, Header, ListBox, ScrollShadow, SearchField, Select} from "@heroui/react";
import {
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {Autocomplete, Text, useFilter, useLocale} from "react-aria-components";

import {flattenChildren, isElementOf} from "../../utils/children.ts";
import {composeClass, cx} from "../../utils/cx.ts";
import {ChevronDownIcon} from "../../utils/icons.tsx";
import {useControllable} from "../../utils/use-controllable.ts";

import {
  DEFAULT_LABELS,
  ModelSelectorContext,
  PopoverContext,
  useModelSelector,
} from "./context.ts";
import {ModelSelectorDetail} from "./model-selector-detail.tsx";
import {ModelSelectorEffort} from "./model-selector-effort.tsx";

export type {
  ModelSelectorEffortLevel,
  ModelSelectorLabels,
  ModelSelectorModel,
} from "./context.ts";

/** The level to use for a model that may not have the wanted one. */
function levelOf(model: ModelSelectorModel | undefined, wanted: string | undefined) {
  const efforts = model?.efforts ?? [];

  return (
    efforts.find(({id}) => id === wanted) ??
    efforts.find(({id}) => id === model?.defaultEffort) ??
    efforts[0]
  );
}

export interface ModelSelectorProps extends Omit<
  SelectRootProps<ModelSelectorModel>,
  | "children"
  | "defaultSelectedKey"
  | "defaultValue"
  | "fullWidth"
  | "items"
  | "onChange"
  | "onClear"
  | "onSelectionChange"
  | "placeholder"
  | "selectedKey"
  | "selectionMode"
  | "value"
  | "variant"
> {
  /** In the order of the list. */
  models: ModelSelectorModel[];
  /** The id of the model. */
  value?: string;
  /** @default the first model that is not disabled */
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** The id of the effort level. */
  effort?: string;
  defaultEffort?: string;
  /** Also called when a model lacks the level, with the one that is used instead. */
  onEffortChange?: (effort: string) => void;
  labels?: Partial<ModelSelectorLabels>;
  children?: ReactNode;
}

export function ModelSelectorRoot({
  "aria-label": ariaLabel,
  children,
  className,
  defaultEffort,
  defaultOpen = false,
  defaultValue,
  effort: effortProp,
  isDisabled = false,
  isOpen: isOpenProp,
  labels: labelsProp,
  models,
  onChange,
  onEffortChange,
  onOpenChange,
  value: valueProp,
  ...props
}: ModelSelectorProps) {
  const [value, setValue] = useControllable<string | undefined>(
    valueProp,
    () => defaultValue ?? models.find((model) => !model.isDisabled)?.id,
    onChange as (value: string | undefined) => void,
  );
  const [isOpen, setOpen] = useControllable(isOpenProp, defaultOpen, onOpenChange);
  const model = models.find(({id}) => id === value);
  // What the user picked, also while a model without that level is selected.
  const [picked, setPicked] = useState(
    () => effortProp ?? levelOf(model, defaultEffort)?.id ?? defaultEffort,
  );
  const [lastEffortProp, setLastEffortProp] = useState(effortProp);
  const fallback = useRef<string>(undefined);

  if (effortProp !== undefined && effortProp !== lastEffortProp) {
    setLastEffortProp(effortProp);
    // A level that comes back from `onEffortChange` after a fallback is not a new choice.
    if (effortProp !== fallback.current) setPicked(effortProp);
  }

  const effort = levelOf(model, effortProp ?? picked);
  const wanted = levelOf(model, picked)?.id;
  const shown = useRef({effort: effort?.id, modelId: model?.id});
  const report = useRef(onEffortChange);

  report.current = onEffortChange;

  useEffect(() => {
    const previous = shown.current;

    shown.current = {effort: effort?.id, modelId: model?.id};
    if (previous.modelId === model?.id || !wanted || wanted === previous.effort) return;
    fallback.current = wanted;
    shown.current.effort = wanted;
    report.current?.(wanted);
  }, [effort?.id, model?.id, wanted]);

  const labels = useMemo(() => ({...DEFAULT_LABELS, ...labelsProp}), [labelsProp]);
  const triggerLabel = ariaLabel ?? labels.trigger;
  const context = useMemo(
    () => ({
      effort,
      isDisabled,
      isOpen,
      labels,
      model,
      models,
      pickEffort: (id: string) => {
        fallback.current = undefined;
        setPicked(id);
        report.current?.(id);
      },
      triggerLabel,
    }),
    [effort, isDisabled, isOpen, labels, model, models, triggerLabel],
  );

  return (
    <ModelSelectorContext value={context}>
      <Select
        aria-label={triggerLabel}
        className={composeClass(className, "model-selector")}
        data-slot="model-selector"
        isDisabled={isDisabled}
        isOpen={isOpen}
        value={value ?? null}
        onChange={(key) => setValue(String(key))}
        onOpenChange={setOpen}
        {...props}
      >
        {children ?? (
          <>
            <ModelSelectorTrigger />
            <ModelSelectorPopover />
          </>
        )}
      </Select>
    </ModelSelectorContext>
  );
}
ModelSelectorRoot.displayName = "ModelSelector";

export type ModelSelectorTriggerProps = ButtonProps & {ref?: Ref<HTMLButtonElement>};

export function ModelSelectorTrigger({children, className, ...props}: ModelSelectorTriggerProps) {
  const {model, triggerLabel} = useModelSelector();
  const labelId = useId();

  return (
    <>
      <Button
        aria-labelledby={labelId}
        className={composeClass(className, "model-selector__trigger")}
        data-slot="model-selector-trigger"
        size="md"
        variant="ghost"
        {...props}
      >
        {children ?? (
          <>
            {model?.icon ? (
              <span aria-hidden="true" className="model-selector__trigger-icon">
                {model.icon}
              </span>
            ) : null}
            <span className="model-selector__trigger-name">
              {model?.shortName ?? model?.name ?? triggerLabel}
            </span>
            <ChevronDownIcon className="model-selector__trigger-indicator" />
          </>
        )}
      </Button>
      <span hidden id={labelId}>
        {[triggerLabel, model?.name].filter(Boolean).join(", ")}
      </span>
    </>
  );
}
ModelSelectorTrigger.displayName = "ModelSelector.Trigger";

/** Looks for a part at any depth, as far as the elements can be read. */
function contains(node: ReactNode, type: unknown): boolean {
  return flattenChildren(node).some(
    (child) =>
      isElementOf(child, type) ||
      contains((child as {props?: {children?: ReactNode}}).props?.children, type),
  );
}

const OPPOSITE: Record<string, string> = {bottom: "top", top: "bottom"};

/** "top end" on the side "bottom" is "bottom end". */
const withSide = (placement: string, side: string) =>
  placement.replace(/^(top|bottom)\b/, (first) => (OPPOSITE[first] === side ? side : first));

/**
 * Reads the side that the popover opened on. It stays there, so that a level with a description
 * makes the list shorter instead of moving the whole popover.
 */
function ReadSide({onRead}: {onRead: (side: string | undefined) => void}) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    onRead(ref.current?.closest<HTMLElement>("[data-placement]")?.dataset.placement);
  }, [onRead]);

  return <span ref={ref} hidden />;
}

export interface ModelSelectorPopoverProps extends Omit<SelectPopoverProps, "children"> {
  children?: ReactNode;
}

export function ModelSelectorPopover({
  children,
  className,
  placement = "top end",
  shouldFlip = true,
  ...props
}: ModelSelectorPopoverProps) {
  const {isOpen} = useModelSelector();
  const [side, setSide] = useState<string>();
  const {contains: isPartOf} = useFilter({ignorePunctuation: true, sensitivity: "base"});
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");
  const [shown, setShown] = useState<ShownRow | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const hasSearch = contains(children, ModelSelectorSearch);
  const [wasOpen, setWasOpen] = useState(isOpen);

  if (wasOpen !== isOpen) {
    setWasOpen(isOpen);
    setQuery("");
    setMessage("");
    setShown(null);
    // While it closes, the popover keeps its side.
    if (isOpen) setSide(undefined);
  }

  useEffect(() => () => clearTimeout(timer.current), []);

  const keep = useCallback(() => clearTimeout(timer.current), []);
  const show = useCallback((row: ShownRow) => {
    clearTimeout(timer.current);
    setShown((current) =>
      current?.id === row.id && current.element === row.element ? current : row,
    );
  }, []);
  const hide = useCallback((id?: string) => {
    clearTimeout(timer.current);
    // Long enough to reach the next row, or the card.
    timer.current = setTimeout(
      () => setShown((current) => (id === undefined || current?.id === id ? null : current)),
      120,
    );
  }, []);
  const context = useMemo(
    () => ({announce: setMessage, hasSearch, hide, keep, query, show, shown}),
    [hasSearch, hide, keep, query, show, shown],
  );
  const content = children ?? (
    <>
      <ModelSelectorList />
      <ModelSelectorEffort />
      <ModelSelectorDetail />
    </>
  );

  return (
    <PopoverContext value={context}>
      <Select.Popover
        className={composeClass(className, "model-selector__popover")}
        data-slot="model-selector-popover"
        placement={(side ? withSide(placement, side) : placement) as typeof placement}
        shouldFlip={shouldFlip && !side}
        {...props}
      >
        <ReadSide onRead={setSide} />
        {hasSearch ? (
          <Autocomplete
            filter={(text, value) =>
              value.split(/\s+/).every((word) => isPartOf(text, word))
            }
            inputValue={query}
            onInputChange={setQuery}
          >
            {content}
          </Autocomplete>
        ) : (
          content
        )}
        <span aria-live="polite" className="model-selector__announcer" role="status">
          {message}
        </span>
      </Select.Popover>
    </PopoverContext>
  );
}
ModelSelectorPopover.displayName = "ModelSelector.Popover";

export interface ModelSelectorSearchProps extends Omit<
  SearchFieldProps,
  "children" | "defaultValue" | "onChange" | "value"
> {
  children?: ReactNode;
}

export function ModelSelectorSearch({children, className, ...props}: ModelSelectorSearchProps) {
  const {labels} = useModelSelector();

  return (
    <SearchField
      autoFocus
      fullWidth
      aria-label={labels.searchPlaceholder}
      className={composeClass(className, "model-selector__search")}
      data-slot="model-selector-search"
      variant="secondary"
      {...props}
    >
      {children ?? (
        <SearchField.Group>
          <SearchField.SearchIcon />
          <SearchField.Input placeholder={labels.searchPlaceholder} />
          <SearchField.ClearButton />
        </SearchField.Group>
      )}
    </SearchField>
  );
}
ModelSelectorSearch.displayName = "ModelSelector.Search";

/** `null` stands for the models without a provider. */
function groupByProvider(models: ModelSelectorModel[]) {
  const groups = new Map<string | null, ModelSelectorModel[]>();

  for (const model of models) {
    const provider = model.provider ?? null;

    groups.set(provider, [...(groups.get(provider) ?? []), model]);
  }

  return [...groups];
}

export interface ModelSelectorListProps extends Omit<
  ListBoxRootProps<ModelSelectorModel>,
  "children"
> {
  /** The text above the list, or `null` for none. */
  title?: ReactNode;
  /** Groups and items. Without them, the models are grouped by their provider. */
  children?: ReactNode;
}

export function ModelSelectorList({
  children,
  className,
  title,
  ...props
}: ModelSelectorListProps) {
  const {labels, models} = useModelSelector();
  const {hasSearch, query} = useContext(PopoverContext);
  const heading = title === undefined ? labels.title : title;

  return (
    <>
      {heading == null ? null : <div className="model-selector__title">{heading}</div>}
      <ScrollShadow
        className="model-selector__list"
        data-searchable={hasSearch || undefined}
        data-slot="model-selector-list"
        size={24}
      >
        <ListBox
          aria-label={labels.title}
          className={cx("model-selector__list-box", className)}
          renderEmptyState={() => <Empty query={query} />}
          {...props}
        >
          {children ??
            groupByProvider(models).map(([provider, group]) =>
              provider === null ? (
                group.map((model) => <ModelSelectorItem key={model.id} model={model} />)
              ) : (
                <ModelSelectorGroup key={provider} title={provider}>
                  {group.map((model) => (
                    <ModelSelectorItem key={model.id} model={model} />
                  ))}
                </ModelSelectorGroup>
              ),
            )}
        </ListBox>
      </ScrollShadow>
    </>
  );
}
ModelSelectorList.displayName = "ModelSelector.List";

function Empty({query}: {query: string}) {
  const {labels} = useModelSelector();
  const {announce} = useContext(PopoverContext);
  const title = labels.emptyTitle(query);

  // The focus stays in the search field, so nothing else says that the list is empty.
  useEffect(() => {
    announce(title);

    return () => announce("");
  }, [announce, title]);

  return (
    <div className="model-selector__empty">
      <span className="model-selector__empty-title">{title}</span>
      <span className="model-selector__empty-hint">{labels.emptyHint}</span>
    </div>
  );
}

export interface ModelSelectorGroupProps extends Omit<ListBoxSectionProps, "children"> {
  title?: ReactNode;
  children?: ReactNode;
}

export function ModelSelectorGroup({
  children,
  className,
  title,
  ...props
}: ModelSelectorGroupProps) {
  return (
    <ListBox.Section
      className={cx("model-selector__group", className)}
      data-slot="model-selector-group"
      {...props}
    >
      {title == null ? null : <Header className="model-selector__group-title">{title}</Header>}
      {children}
    </ListBox.Section>
  );
}
ModelSelectorGroup.displayName = "ModelSelector.Group";

/** The part of a model that only its card shows, in words. */
function describe(
  {badge, contextWindow, description, intelligence, speed}: ModelSelectorModel,
  labels: ModelSelectorLabels,
  locale: string,
) {
  const tokens =
    contextWindow &&
    new Intl.NumberFormat(locale, {compactDisplay: "long", notation: "compact"}).format(
      contextWindow,
    );

  return [
    badge,
    description?.replace(/\.$/, ""),
    intelligence && `${labels.intelligence} ${labels.rating(intelligence, 5)}`,
    speed && `${labels.speed} ${labels.rating(speed, 5)}`,
    tokens && `${tokens} ${labels.contextWindow}`,
  ]
    .filter(Boolean)
    .join(". ");
}

export interface ModelSelectorItemProps extends Omit<ListBoxItemProps, "children" | "id"> {
  model: ModelSelectorModel;
  /** Shows after the name, such as a price. */
  children?: ReactNode;
}

export function ModelSelectorItem({
  children,
  className,
  model,
  ...props
}: ModelSelectorItemProps) {
  const {labels} = useModelSelector();
  const {locale} = useLocale();

  return (
    <ListBox.Item
      className={cx("model-selector__item", className)}
      data-slot="model-selector-item"
      id={model.id}
      isDisabled={model.isDisabled}
      // The search reads this text, so the provider belongs to it.
      textValue={[model.name, model.provider].filter(Boolean).join(" ")}
      {...props}
    >
      {({isFocused, isFocusVisible, isHovered}) => (
        <>
          <ShowDetail id={model.id} isActive={isHovered || (isFocused && isFocusVisible)} />
          {model.icon ? (
            <span aria-hidden="true" className="model-selector__item-icon">
              {model.icon}
            </span>
          ) : null}
          <Text className="model-selector__item-name" slot="label">
            {model.name}
          </Text>
          {model.badge ? (
            <Chip aria-hidden="true" size="sm" variant="soft">
              {model.badge}
            </Chip>
          ) : null}
          <Text className="model-selector__item-details" slot="description">
            <span className="model-selector__item-description">
              {describe(model, labels, locale)}
            </span>
            {children ? <span className="model-selector__item-meta">{children}</span> : null}
          </Text>
          <ListBox.ItemIndicator />
        </>
      )}
    </ListBox.Item>
  );
}
ModelSelectorItem.displayName = "ModelSelector.Item";

/** Tells the detail card which row the pointer or the keyboard is on. */
function ShowDetail({id, isActive}: {id: string; isActive: boolean}) {
  const {hide, show} = useContext(PopoverContext);
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const element = ref.current?.closest("[role='option']");

    if (!isActive || !element) return;
    show({element, id});

    return () => hide(id);
  }, [hide, id, isActive, show]);

  return <span ref={ref} hidden />;
}
