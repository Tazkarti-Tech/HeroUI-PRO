"use client";

import type {ButtonProps} from "@heroui/react";
import type {ReactNode, Ref} from "react";

import {Button, Tooltip} from "@heroui/react";

export interface TooltipButtonProps extends ButtonProps {
  ref?: Ref<HTMLButtonElement>;
  /** Shown on hover and focus. It does not name the button, so an icon needs an `aria-label` too. */
  tooltip?: ReactNode;
}

export function TooltipButton({tooltip, ...props}: TooltipButtonProps) {
  const button = <Button {...props} />;

  if (tooltip == null || tooltip === "") return button;

  return (
    <Tooltip>
      {button}
      <Tooltip.Content>{tooltip}</Tooltip.Content>
    </Tooltip>
  );
}
