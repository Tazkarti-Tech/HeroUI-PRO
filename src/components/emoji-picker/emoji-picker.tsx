"use client";

import type {ComponentPropsWithRef, ReactNode, Ref} from "react";
import type {
  ButtonProps,
  GridLayoutOptions,
  Key,
  ListBoxItemProps,
  ListBoxProps,
  PopoverProps,
  SearchFieldProps,
  SelectProps,
  SelectValueProps,
  ToggleButtonProps,
} from "react-aria-components";
import type {EmojiSkinToneItem} from "./skin-tones.ts";

import {SearchField} from "@heroui/react";
import {createContext, useContext, useState} from "react";
import {
  Autocomplete,
  Button,
  ButtonContext,
  Dialog,
  DialogTrigger,
  GridLayout,
  ListBox,
  ListBoxItem,
  Popover,
  Select,
  SelectValue,
  Size,
  ToggleButton,
  ToggleButtonGroup,
  Virtualizer,
  useFilter,
} from "react-aria-components";
import {useIsSSR} from "react-aria/SSRProvider";

import {flattenChildren, isElementOf, textOf} from "../../utils/children.ts";
import {composeClass, cx} from "../../utils/cx.ts";
import {useControllable} from "../../utils/use-controllable.ts";
import {EMOJI_SKIN_TONES} from "./skin-tones.ts";

type EmojiPickerSize = "sm" | "md" | "lg";

const EmojiPickerContext = createContext<{size: EmojiPickerSize}>({size: "md"});

export interface EmojiPickerRootProps<T extends object = object> extends SelectProps<T> {
  ref?: Ref<HTMLDivElement>;
  /** @default "md" */
  size?: EmojiPickerSize;
}

export function EmojiPickerRoot<T extends object>({
  className,
  size = "md",
  ...props
}: EmojiPickerRootProps<T>) {
  return (
    <EmojiPickerContext value={{size}}>
      <Select<T>
        aria-label={props["aria-labelledby"] ? undefined : "Emoji"}
        className={composeClass(className, "emoji-picker", `emoji-picker--${size}`)}
        data-slot="emoji-picker"
        {...props}
      />
    </EmojiPickerContext>
  );
}
EmojiPickerRoot.displayName = "EmojiPicker";

export interface EmojiPickerTriggerProps extends ButtonProps {
  ref?: Ref<HTMLButtonElement>;
}

export function EmojiPickerTrigger({className, ...props}: EmojiPickerTriggerProps) {
  const {size} = useContext(EmojiPickerContext);

  return (
    <Button
      className={composeClass(
        className,
        "emoji-picker__trigger",
        `emoji-picker__trigger--${size}`,
      )}
      data-slot="emoji-picker-trigger"
      {...props}
    />
  );
}
EmojiPickerTrigger.displayName = "EmojiPicker.Trigger";

export interface EmojiPickerValueProps<T extends object = object> extends SelectValueProps<T> {
  ref?: Ref<HTMLSpanElement>;
}

export function EmojiPickerValue<T extends object>({
  children,
  className,
  ...props
}: EmojiPickerValueProps<T>) {
  return (
    <SelectValue<T>
      className={composeClass(className, "emoji-picker__value")}
      data-slot="emoji-picker-value"
      {...props}
    >
      {(values) => {
        const key = values.state.value as Key | null;

        return typeof children === "function" ? (
          children({...values, isPlaceholder: values.isPlaceholder && key == null})
        ) : (
          (children ?? (
            <ChosenEmoji isInList={!values.isPlaceholder} value={key}>
              {values.defaultChildren}
            </ChosenEmoji>
          ))
        );
      }}
    </SelectValue>
  );
}
EmojiPickerValue.displayName = "EmojiPicker.Value";

interface ChosenEmojiProps {
  children: ReactNode;
  isInList: boolean;
  value: Key | null;
}

/** Keeps showing the chosen emoji while the grid holds another category. */
function ChosenEmoji({children, isInList, value}: ChosenEmojiProps) {
  const [last, setLast] = useState<{text: string; value: Key} | null>(null);
  const text = textOf(children);

  if (isInList && value !== null && (last?.value !== value || last.text !== text)) {
    setLast({text, value});
  }
  if (isInList || value === null) return children;

  return last?.value === value ? last.text : String(value);
}

export interface EmojiPickerPopoverProps extends PopoverProps {
  ref?: Ref<HTMLElement>;
}

export function EmojiPickerPopover({
  className,
  offset = 4,
  placement = "bottom",
  ...props
}: EmojiPickerPopoverProps) {
  const {size} = useContext(EmojiPickerContext);

  return (
    <Popover
      className={composeClass(
        className,
        "emoji-picker__popover",
        `emoji-picker__popover--${size}`,
      )}
      data-slot="emoji-picker-popover"
      offset={offset}
      placement={placement}
      {...props}
    />
  );
}
EmojiPickerPopover.displayName = "EmojiPicker.Popover";

export interface EmojiPickerContentProps extends ComponentPropsWithRef<"div"> {
  /** Whether an emoji matches the search. Ignores case and accents when left out. */
  filter?: (textValue: string, inputValue: string) => boolean;
}

/** Holds the search field, which it adds by itself, and the grid. */
export function EmojiPickerContent({
  children,
  className,
  filter,
  ...props
}: EmojiPickerContentProps) {
  const {contains} = useFilter({sensitivity: "base"});
  const parts = flattenChildren(children);
  const search = parts.find((part) => isElementOf(part, EmojiPickerSearch));
  const tones = parts.find((part) => isElementOf(part, EmojiPickerSkinTonePicker));

  return (
    <Autocomplete filter={filter ?? contains}>
      {/* Buttons in here are not the trigger of the picker. */}
      <ButtonContext value={{}}>
        <div
          className={cx("emoji-picker__content", className)}
          data-slot="emoji-picker-content"
          {...props}
        >
          <div className="emoji-picker__header" data-slot="emoji-picker-header">
            {search ?? <EmojiPickerSearch />}
            {tones}
          </div>
          {parts.filter((part) => part !== search && part !== tones)}
        </div>
      </ButtonContext>
    </Autocomplete>
  );
}
EmojiPickerContent.displayName = "EmojiPicker.Content";

export interface EmojiPickerSearchProps extends Omit<SearchFieldProps, "children"> {
  ref?: Ref<HTMLDivElement>;
  /** @default "Search emoji..." */
  placeholder?: string;
}

/** Only needed to change the search field. */
export function EmojiPickerSearch({
  autoFocus = true,
  className,
  placeholder = "Search emoji...",
  ...props
}: EmojiPickerSearchProps) {
  return (
    <SearchField
      fullWidth
      aria-label={props["aria-labelledby"] ? undefined : "Search emoji"}
      // The picker opens on demand, and searching is the fastest way to an emoji.
      autoFocus={autoFocus}
      className={composeClass(className, "emoji-picker__search")}
      data-slot="emoji-picker-search"
      variant="secondary"
      {...props}
    >
      <SearchField.Group>
        <SearchField.SearchIcon />
        <SearchField.Input placeholder={placeholder} />
        <SearchField.ClearButton />
      </SearchField.Group>
    </SearchField>
  );
}
EmojiPickerSearch.displayName = "EmojiPicker.Search";

export interface EmojiPickerGridProps<T> extends Omit<ListBoxProps<T>, "layout"> {
  ref?: Ref<HTMLDivElement>;
  /** The size of the cells and the space between them. */
  layoutOptions?: GridLayoutOptions;
}

const CELL_SIZES: Record<EmojiPickerSize, Size> = {
  lg: new Size(42, 42),
  md: new Size(36, 36),
  sm: new Size(32, 32),
};

export function EmojiPickerGrid<T extends object>({
  className,
  layoutOptions,
  renderEmptyState,
  ...props
}: EmojiPickerGridProps<T>) {
  const {size} = useContext(EmojiPickerContext);
  // Otherwise the HTML of a server has all of the emoji, also the ones out of view.
  const isWaiting = useIsSSR();

  return (
    <Virtualizer
      layout={GridLayout}
      layoutOptions={{
        maxItemSize: CELL_SIZES[size],
        minItemSize: CELL_SIZES[size],
        minSpace: new Size(2, 2),
        // Square cells, so that no row has to be measured.
        preserveAspectRatio: true,
        ...layoutOptions,
      }}
    >
      <ListBox<T>
        aria-label={props["aria-labelledby"] ? undefined : "Emoji"}
        className={composeClass(className, "emoji-picker__grid")}
        data-slot="emoji-picker-grid"
        layout="grid"
        renderEmptyState={(state) =>
          isWaiting ? null : (
            <div className="emoji-picker__empty" data-slot="emoji-picker-empty">
              {renderEmptyState?.(state) ?? "No emoji found"}
            </div>
          )
        }
        {...props}
        {...(isWaiting && {children: null, items: undefined})}
      />
    </Virtualizer>
  );
}
EmojiPickerGrid.displayName = "EmojiPicker.Grid";

export interface EmojiPickerItemProps<T = object> extends ListBoxItemProps<T> {
  ref?: Ref<HTMLDivElement>;
}

export function EmojiPickerItem<T extends object>({
  className,
  ...props
}: EmojiPickerItemProps<T>) {
  const {size} = useContext(EmojiPickerContext);

  return (
    <ListBoxItem<T>
      className={composeClass(className, "emoji-picker__item", `emoji-picker__item--${size}`)}
      data-slot="emoji-picker-item"
      {...props}
    />
  );
}
EmojiPickerItem.displayName = "EmojiPicker.Item";

export type EmojiPickerFooterProps = ComponentPropsWithRef<"div">;

export function EmojiPickerFooter({className, ...props}: EmojiPickerFooterProps) {
  return (
    <div
      className={cx("emoji-picker__footer", className)}
      data-slot="emoji-picker-footer"
      {...props}
    />
  );
}
EmojiPickerFooter.displayName = "EmojiPicker.Footer";

interface SkinToneContextValue {
  setValue: (value: string) => void;
  value: string;
}

const SkinToneContext = createContext<SkinToneContextValue | null>(null);

function useSkinTone() {
  const context = useContext(SkinToneContext);

  if (!context) throw new Error("Skin tone parts have to be inside an EmojiPicker.SkinTonePicker.");

  return context;
}

export interface EmojiPickerSkinTonePickerProps {
  children?: ReactNode;
  value?: string;
  /** @default "default" */
  defaultValue?: string;
  onChange?: (value: string) => void;
}

export function EmojiPickerSkinTonePicker({
  children,
  defaultValue = "default",
  onChange,
  value: valueProp,
}: EmojiPickerSkinTonePickerProps) {
  const [value, setValue] = useControllable(valueProp, defaultValue, onChange);

  return (
    <SkinToneContext value={{setValue, value}}>
      <DialogTrigger>{children}</DialogTrigger>
    </SkinToneContext>
  );
}
EmojiPickerSkinTonePicker.displayName = "EmojiPicker.SkinTonePicker";

export interface EmojiPickerSkinToneTriggerProps extends ButtonProps {
  ref?: Ref<HTMLButtonElement>;
  /** Where the emoji for the current tone is looked up. */
  tones?: EmojiSkinToneItem[];
}

export function EmojiPickerSkinToneTrigger({
  "aria-label": label = "Select skin tone",
  children,
  className,
  tones = EMOJI_SKIN_TONES,
  ...props
}: EmojiPickerSkinToneTriggerProps) {
  const {value} = useSkinTone();
  const tone = tones.find(({id}) => id === value);

  return (
    <Button
      aria-label={tone ? `${label}, ${tone.name}` : label}
      className={composeClass(className, "emoji-picker__skin-tone-picker")}
      data-slot="emoji-picker-skin-tone-trigger"
      {...props}
    >
      {children ?? tone?.emoji ?? tones[0]?.emoji}
    </Button>
  );
}
EmojiPickerSkinToneTrigger.displayName = "EmojiPicker.SkinToneTrigger";

export interface EmojiPickerSkinToneContentProps extends Omit<PopoverProps, "children"> {
  ref?: Ref<HTMLElement>;
  /** The options. All of `EMOJI_SKIN_TONES` when left out. */
  children?: ReactNode;
}

export function EmojiPickerSkinToneContent({
  children,
  className,
  offset = 4,
  placement = "bottom end",
  ...props
}: EmojiPickerSkinToneContentProps) {
  const {setValue, value} = useSkinTone();

  return (
    <Popover
      className={composeClass(className, "emoji-picker__skin-tone-popover")}
      data-slot="emoji-picker-skin-tone-content"
      offset={offset}
      placement={placement}
      {...props}
    >
      <Dialog aria-label="Skin tone" className="emoji-picker__skin-tone-dialog">
        {({close}) => (
          <ToggleButtonGroup
            disallowEmptySelection
            aria-label="Skin tone"
            className="emoji-picker__skin-tone-options"
            selectedKeys={[value]}
            selectionMode="single"
            onSelectionChange={(keys) => {
              const [tone] = keys;

              if (tone !== undefined) setValue(String(tone));
              close();
            }}
          >
            {children ??
              EMOJI_SKIN_TONES.map(({id}) => <EmojiPickerSkinToneOption key={id} id={id} />)}
          </ToggleButtonGroup>
        )}
      </Dialog>
    </Popover>
  );
}
EmojiPickerSkinToneContent.displayName = "EmojiPicker.SkinToneContent";

export interface EmojiPickerSkinToneOptionProps extends ToggleButtonProps {
  ref?: Ref<HTMLButtonElement>;
  id: string;
}

export function EmojiPickerSkinToneOption({
  children,
  className,
  id,
  ...props
}: EmojiPickerSkinToneOptionProps) {
  const tone = EMOJI_SKIN_TONES.find((item) => item.id === id);

  return (
    <ToggleButton
      aria-label={tone?.name ?? id}
      className={composeClass(className, "emoji-picker__skin-tone-option")}
      data-slot="emoji-picker-skin-tone-option"
      id={id}
      {...props}
    >
      {children ?? tone?.emoji}
    </ToggleButton>
  );
}
EmojiPickerSkinToneOption.displayName = "EmojiPicker.SkinToneOption";
