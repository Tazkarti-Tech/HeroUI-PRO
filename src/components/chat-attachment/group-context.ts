"use client";

import type {Ref} from "react";

import {createContext} from "react";

export interface AttachmentGroupContextValue {
  /** Says a message to screen readers. */
  announce: (message: string) => void;
  isExpanded: boolean;
  isStack: boolean;
}

export const AttachmentGroupContext = createContext<AttachmentGroupContextValue | null>(null);

/** Whether an attachment is on its way into or out of its group. */
export interface AttachmentPlace {
  isEntering: boolean;
  isExiting: boolean;
  ref: Ref<HTMLDivElement>;
}

export const AttachmentPlaceContext = createContext<AttachmentPlace | null>(null);
