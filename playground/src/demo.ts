import type {ComponentType} from "react";

export interface Demo {
  id: string;
  title: string;
  component: ComponentType;
  /** Fills the viewport instead of sitting in a padded preview. */
  isFullPage?: boolean;
  /** Is shown in a frame of its own, as it is placed against the viewport. */
  isFramed?: boolean;
}
