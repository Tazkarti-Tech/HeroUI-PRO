"use client";

import type {CloseButtonProps} from "@heroui/react";
import type {ComponentPropsWithRef, ReactNode, Ref} from "react";
import type {
  DialogProps,
  InputProps,
  MenuItemProps,
  MenuProps,
  MenuSectionProps,
  ModalOverlayProps,
  SearchFieldProps,
  SeparatorProps,
} from "react-aria-components";

import {CloseButton} from "@heroui/react";
import {
  Autocomplete,
  Collection,
  Dialog,
  Header,
  Input,
  Menu,
  MenuItem,
  MenuSection,
  Modal,
  ModalOverlay,
  SearchField,
  Separator,
  useFilter,
} from "react-aria-components";

import {composeClass, cx} from "../../utils/cx.ts";

/** Groups the parts. The state is on `Command.Backdrop`, as with a HeroUI modal. */
export function CommandRoot({children}: {children?: ReactNode}) {
  return <>{children}</>;
}
CommandRoot.displayName = "Command";

export interface CommandBackdropProps extends ModalOverlayProps {
  ref?: Ref<HTMLDivElement>;
  /** @default "opaque" */
  variant?: "opaque" | "blur" | "transparent";
}

export function CommandBackdrop({
  className,
  isDismissable = true,
  variant = "opaque",
  ...props
}: CommandBackdropProps) {
  return (
    <ModalOverlay
      className={composeClass(
        className,
        "command__backdrop",
        `command__backdrop--${variant}`,
      )}
      data-slot="command-backdrop"
      isDismissable={isDismissable}
      {...props}
    />
  );
}
CommandBackdrop.displayName = "Command.Backdrop";

export interface CommandContainerProps extends Omit<ModalOverlayProps, "isDismissable" | "isOpen"> {
  ref?: Ref<HTMLDivElement>;
  /** @default "md" */
  size?: "sm" | "md" | "lg";
}

export function CommandContainer({className, size = "md", ...props}: CommandContainerProps) {
  return (
    <Modal
      className={composeClass(
        className,
        "command__container",
        `command__container--${size}`,
      )}
      data-size={size}
      data-slot="command-container"
      {...props}
    />
  );
}
CommandContainer.displayName = "Command.Container";

export interface CommandDialogProps extends DialogProps {
  ref?: Ref<HTMLElement>;
  inputValue?: string;
  defaultInputValue?: string;
  onInputChange?: (value: string) => void;
  /** Whether an item matches the search. Ignores case and accents when left out. */
  filter?: (textValue: string, inputValue: string) => boolean;
}

export function CommandDialog({
  children,
  className,
  defaultInputValue,
  filter,
  inputValue,
  onInputChange,
  ...props
}: CommandDialogProps) {
  const {contains} = useFilter({sensitivity: "base"});

  return (
    <Dialog
      aria-label={props["aria-labelledby"] ? undefined : "Commands"}
      className={cx("command__dialog", className)}
      data-slot="command-dialog"
      {...props}
    >
      {(values) => (
        <Autocomplete
          defaultInputValue={defaultInputValue}
          filter={filter ?? contains}
          inputValue={inputValue}
          onInputChange={onInputChange}
        >
          {typeof children === "function" ? children(values) : children}
        </Autocomplete>
      )}
    </Dialog>
  );
}
CommandDialog.displayName = "Command.Dialog";

export type CommandHeaderProps = ComponentPropsWithRef<"div">;

export function CommandHeader({className, ...props}: CommandHeaderProps) {
  return <div className={cx("command__header", className)} data-slot="command-header" {...props} />;
}
CommandHeader.displayName = "Command.Header";

export type CommandFooterProps = ComponentPropsWithRef<"div">;

export function CommandFooter({className, ...props}: CommandFooterProps) {
  return <div className={cx("command__footer", className)} data-slot="command-footer" {...props} />;
}
CommandFooter.displayName = "Command.Footer";

export interface CommandInputGroupProps extends SearchFieldProps {
  ref?: Ref<HTMLDivElement>;
}

export function CommandInputGroup({
  autoFocus = true,
  className,
  ...props
}: CommandInputGroupProps) {
  return (
    <SearchField
      aria-label={props["aria-labelledby"] ? undefined : "Search commands"}
      // The palette opens on demand and typing is what it is for.
      autoFocus={autoFocus}
      className={composeClass(className, "command__input-group")}
      data-slot="command-input-group"
      {...props}
    />
  );
}
CommandInputGroup.displayName = "Command.InputGroup";

export type CommandInputGroupPrefixProps = ComponentPropsWithRef<"div">;

export function CommandInputGroupPrefix({className, ...props}: CommandInputGroupPrefixProps) {
  return (
    <div
      className={cx("command__input-group-prefix", className)}
      data-slot="command-input-group-prefix"
      {...props}
    />
  );
}
CommandInputGroupPrefix.displayName = "Command.InputGroup.Prefix";

export interface CommandInputGroupInputProps extends InputProps {
  ref?: Ref<HTMLInputElement>;
}

export function CommandInputGroupInput({
  className,
  placeholder = "Search commands...",
  ...props
}: CommandInputGroupInputProps) {
  return (
    <Input
      className={composeClass(className, "command__input")}
      data-slot="command-input-group-input"
      placeholder={placeholder}
      {...props}
    />
  );
}
CommandInputGroupInput.displayName = "Command.InputGroup.Input";

export type CommandInputGroupSuffixProps = ComponentPropsWithRef<"div">;

export function CommandInputGroupSuffix({className, ...props}: CommandInputGroupSuffixProps) {
  return (
    <div
      className={cx("command__input-group-suffix", className)}
      data-slot="command-input-group-suffix"
      {...props}
    />
  );
}
CommandInputGroupSuffix.displayName = "Command.InputGroup.Suffix";

export type CommandInputGroupClearButtonProps = CloseButtonProps;

export function CommandInputGroupClearButton({
  className,
  ...props
}: CommandInputGroupClearButtonProps) {
  return (
    <CloseButton
      className={composeClass(className, "command__input-group-clear-button")}
      data-slot="command-input-group-clear-button"
      slot="clear"
      {...props}
    />
  );
}
CommandInputGroupClearButton.displayName = "Command.InputGroup.ClearButton";

export interface CommandListProps<T> extends MenuProps<T> {
  ref?: Ref<HTMLDivElement>;
}

export function CommandList<T extends object>({
  className,
  renderEmptyState,
  ...props
}: CommandListProps<T>) {
  return (
    <Menu<T>
      className={composeClass(className, "command__list")}
      data-slot="command-list"
      renderEmptyState={() => (
        <div className="command__empty" data-slot="command-empty">
          {renderEmptyState?.() ?? "No results"}
        </div>
      )}
      {...props}
    />
  );
}
CommandList.displayName = "Command.List";

export interface CommandItemProps<T = object> extends MenuItemProps<T> {
  ref?: Ref<HTMLDivElement>;
}

export function CommandItem<T extends object>({
  children,
  className,
  textValue,
  ...props
}: CommandItemProps<T>) {
  return (
    <MenuItem<T>
      className={composeClass(className, "command__item")}
      data-slot="command-item"
      textValue={textValue ?? (typeof children === "string" ? children : undefined)}
      {...props}
    >
      {children}
    </MenuItem>
  );
}
CommandItem.displayName = "Command.Item";

export interface CommandGroupProps<T> extends MenuSectionProps<T> {
  ref?: Ref<HTMLElement>;
  heading?: ReactNode;
}

export function CommandGroup<T extends object>({
  children,
  className,
  heading,
  items,
  ...props
}: CommandGroupProps<T>) {
  return (
    <MenuSection<T>
      className={cx("command__group", className)}
      data-slot="command-group"
      {...props}
    >
      {heading ? (
        <Header className="command__group-heading" data-slot="command-group-heading">
          {heading}
        </Header>
      ) : null}
      {typeof children === "function" ? <Collection items={items}>{children}</Collection> : children}
    </MenuSection>
  );
}
CommandGroup.displayName = "Command.Group";

export type CommandSeparatorProps = SeparatorProps;

export function CommandSeparator({className, ...props}: CommandSeparatorProps) {
  return (
    <Separator
      className={cx("command__separator", className)}
      data-slot="command-separator"
      {...props}
    />
  );
}
CommandSeparator.displayName = "Command.Separator";
