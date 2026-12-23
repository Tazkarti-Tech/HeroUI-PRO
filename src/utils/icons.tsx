import type {ComponentPropsWithRef, ReactNode} from "react";

export type IconProps = ComponentPropsWithRef<"svg">;

const icon = (displayName: string, drawing: ReactNode) => {
  const Icon = (props: IconProps) => (
    <svg
      aria-hidden="true"
      fill="none"
      height="16"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.5"
      viewBox="0 0 16 16"
      width="16"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      {drawing}
    </svg>
  );

  Icon.displayName = displayName;

  return Icon;
};

export const ChevronDownIcon = icon("ChevronDownIcon", <path d="m4 6.25 4 4 4-4" />);
export const ChevronUpIcon = icon("ChevronUpIcon", <path d="m4 9.75 4-4 4 4" />);
export const ChevronRightIcon = icon("ChevronRightIcon", <path d="m6.25 4 4 4-4 4" />);
export const ChevronLeftIcon = icon("ChevronLeftIcon", <path d="m9.75 4-4 4 4 4" />);
export const ChevronsUpDownIcon = icon(
  "ChevronsUpDownIcon",
  <path d="m5 6 3-3 3 3M5 10l3 3 3-3" />,
);
export const ArrowUpIcon = icon("ArrowUpIcon", <path d="M8 13V3.25M4.25 7 8 3.25 11.75 7" />);
export const ArrowDownIcon = icon("ArrowDownIcon", <path d="M8 3v9.75M4.25 9 8 12.75 11.75 9" />);
export const CheckIcon = icon("CheckIcon", <path d="m3.5 8.5 3 3 6-7" />);
export const CloseIcon = icon("CloseIcon", <path d="m4 4 8 8M12 4l-8 8" />);
export const MinusIcon = icon("MinusIcon", <path d="M3.5 8h9" />);
export const PlusIcon = icon("PlusIcon", <path d="M8 3.5v9M3.5 8h9" />);
export const PauseIcon = icon("PauseIcon", <path d="M6 4.5v7M10 4.5v7" />);
export const MenuIcon = icon("MenuIcon", <path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11" />);
export const DotsVerticalIcon = icon(
  "DotsVerticalIcon",
  <g fill="currentColor" stroke="none">
    <circle cx="8" cy="3" r="1.4" />
    <circle cx="8" cy="8" r="1.4" />
    <circle cx="8" cy="13" r="1.4" />
  </g>,
);
export const GripIcon = icon(
  "GripIcon",
  <g fill="currentColor" stroke="none">
    {[3.5, 8, 12.5].map((y) => [5.5, 10.5].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.2" />))}
  </g>,
);
export const PanelStartIcon = icon(
  "PanelStartIcon",
  <>
    <rect height="11" rx="2.5" width="13" x="1.5" y="2.5" />
    <path d="M6 2.5v11" />
  </>,
);
export const PanelEndIcon = icon(
  "PanelEndIcon",
  <>
    <rect height="11" rx="2.5" width="13" x="1.5" y="2.5" />
    <path d="M10 2.5v11" />
  </>,
);
export const LocateIcon = icon(
  "LocateIcon",
  <>
    <circle cx="8" cy="8" r="4.5" />
    <circle cx="8" cy="8" fill="currentColor" r="1.25" stroke="none" />
    <path d="M8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2" />
  </>,
);
export const ExpandIcon = icon(
  "ExpandIcon",
  <path d="M9.75 2.5h3.75v3.75M13.5 2.5 9.5 6.5M6.25 13.5H2.5V9.75M2.5 13.5l4-4" />,
);
export const ShrinkIcon = icon(
  "ShrinkIcon",
  <path d="M13.25 6.5H9.5V2.75M9.5 6.5l4-4M2.75 9.5H6.5v3.75M6.5 9.5l-4 4" />,
);
export const CloudUploadIcon = icon(
  "CloudUploadIcon",
  <path d="M5 11.75h-.75a2.75 2.75 0 0 1-.4-5.47 4.25 4.25 0 0 1 8.3 0 2.75 2.75 0 0 1-.4 5.47H11M8 14V8M6 9.75 8 7.75l2 2" />,
);
export const RetryIcon = icon(
  "RetryIcon",
  <path d="M13 8a5 5 0 1 1-1.5-3.57L13 5.75M13 2.75v3h-3" />,
);
export const TrashIcon = icon(
  "TrashIcon",
  <path d="M2.75 4.25h10.5M6 4.25v-1.5h4v1.5M4 4.25l.5 9h7l.5-9M6.75 7v3.5M9.25 7v3.5" />,
);
export const StarIcon = icon(
  "StarIcon",
  <path
    d="M8.00 2.40L9.73 6.11L13.80 6.61L10.81 9.41L11.59 13.44L8.00 11.45L4.41 13.44L5.19 9.41L2.20 6.61L6.27 6.11Z"
    fill="currentColor"
  />,
);
