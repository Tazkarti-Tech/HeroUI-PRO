import type {ComponentPropsWithRef, ReactNode} from "react";

export type IconProps = ComponentPropsWithRef<"svg">;

export const createIcon = (displayName: string, drawing: ReactNode) => {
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

export const ChevronDownIcon = createIcon("ChevronDownIcon", <path d="m4 6.25 4 4 4-4" />);
export const ChevronUpIcon = createIcon("ChevronUpIcon", <path d="m4 9.75 4-4 4 4" />);
export const ChevronRightIcon = createIcon("ChevronRightIcon", <path d="m6.25 4 4 4-4 4" />);
export const ChevronLeftIcon = createIcon("ChevronLeftIcon", <path d="m9.75 4-4 4 4 4" />);
export const ChevronsUpDownIcon = createIcon(
  "ChevronsUpDownIcon",
  <path d="m5 6 3-3 3 3M5 10l3 3 3-3" />,
);
export const ArrowUpIcon = createIcon("ArrowUpIcon", <path d="M8 13V3.25M4.25 7 8 3.25 11.75 7" />);
export const ArrowDownIcon = createIcon("ArrowDownIcon", <path d="M8 3v9.75M4.25 9 8 12.75 11.75 9" />);
export const CheckIcon = createIcon("CheckIcon", <path d="m3.5 8.5 3 3 6-7" />);
export const CloseIcon = createIcon("CloseIcon", <path d="m4 4 8 8M12 4l-8 8" />);
export const MinusIcon = createIcon("MinusIcon", <path d="M3.5 8h9" />);
export const PlusIcon = createIcon("PlusIcon", <path d="M8 3.5v9M3.5 8h9" />);
export const PauseIcon = createIcon("PauseIcon", <path d="M6 4.5v7M10 4.5v7" />);
export const MenuIcon = createIcon("MenuIcon", <path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11" />);
export const DotsVerticalIcon = createIcon(
  "DotsVerticalIcon",
  <g fill="currentColor" stroke="none">
    <circle cx="8" cy="3" r="1.4" />
    <circle cx="8" cy="8" r="1.4" />
    <circle cx="8" cy="13" r="1.4" />
  </g>,
);
export const GripIcon = createIcon(
  "GripIcon",
  <g fill="currentColor" stroke="none">
    {[3.5, 8, 12.5].map((y) => [5.5, 10.5].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.2" />))}
  </g>,
);
export const PanelStartIcon = createIcon(
  "PanelStartIcon",
  <>
    <rect height="11" rx="2.5" width="13" x="1.5" y="2.5" />
    <path d="M6 2.5v11" />
  </>,
);
export const PanelEndIcon = createIcon(
  "PanelEndIcon",
  <>
    <rect height="11" rx="2.5" width="13" x="1.5" y="2.5" />
    <path d="M10 2.5v11" />
  </>,
);
export const LocateIcon = createIcon(
  "LocateIcon",
  <>
    <circle cx="8" cy="8" r="4.5" />
    <circle cx="8" cy="8" fill="currentColor" r="1.25" stroke="none" />
    <path d="M8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2" />
  </>,
);
export const ExpandIcon = createIcon(
  "ExpandIcon",
  <path d="M9.75 2.5h3.75v3.75M13.5 2.5 9.5 6.5M6.25 13.5H2.5V9.75M2.5 13.5l4-4" />,
);
export const ShrinkIcon = createIcon(
  "ShrinkIcon",
  <path d="M13.25 6.5H9.5V2.75M9.5 6.5l4-4M2.75 9.5H6.5v3.75M6.5 9.5l-4 4" />,
);
export const CloudUploadIcon = createIcon(
  "CloudUploadIcon",
  <path d="M5 11.75h-.75a2.75 2.75 0 0 1-.4-5.47 4.25 4.25 0 0 1 8.3 0 2.75 2.75 0 0 1-.4 5.47H11M8 14V8M6 9.75 8 7.75l2 2" />,
);
export const RetryIcon = createIcon(
  "RetryIcon",
  <path d="M13 8a5 5 0 1 1-1.5-3.57L13 5.75M13 2.75v3h-3" />,
);
export const TrashIcon = createIcon(
  "TrashIcon",
  <path d="M2.75 4.25h10.5M6 4.25v-1.5h4v1.5M4 4.25l.5 9h7l.5-9M6.75 7v3.5M9.25 7v3.5" />,
);
export const StarIcon = createIcon(
  "StarIcon",
  <path
    d="M8.00 2.40L9.73 6.11L13.80 6.61L10.81 9.41L11.59 13.44L8.00 11.45L4.41 13.44L5.19 9.41L2.20 6.61L6.27 6.11Z"
    fill="currentColor"
  />,
);
export const DotsHorizontalIcon = createIcon(
  "DotsHorizontalIcon",
  <g fill="currentColor" stroke="none">
    <circle cx="3" cy="8" r="1.4" />
    <circle cx="8" cy="8" r="1.4" />
    <circle cx="13" cy="8" r="1.4" />
  </g>,
);
export const CopyIcon = createIcon(
  "CopyIcon",
  <>
    <rect height="8" rx="2" width="8" x="5.75" y="2.25" />
    <path d="M10.25 10.5v1.25a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2H5.5" />
  </>,
);
export const ThumbUpIcon = createIcon(
  "ThumbUpIcon",
  <path d="M5 13.25V7.1l2.6-4.35c.9 0 1.6.75 1.6 1.65v1.85h3a1.4 1.4 0 0 1 1.36 1.72l-1.03 4.2a1.4 1.4 0 0 1-1.36 1.08zM2.25 7.25v6" />,
);
export const ThumbDownIcon = createIcon(
  "ThumbDownIcon",
  <path d="M11 2.75V8.9l-2.6 4.35c-.9 0-1.6-.75-1.6-1.65V9.75h-3a1.4 1.4 0 0 1-1.36-1.72l1.03-4.2a1.4 1.4 0 0 1 1.36-1.08zM13.75 8.75v-6" />,
);
export const ShareIcon = createIcon(
  "ShareIcon",
  <path d="M8 9.75V2.5M5.25 5 8 2.25 10.75 5M3 9v3a1.5 1.5 0 0 0 1.5 1.5h7A1.5 1.5 0 0 0 13 12V9" />,
);
export const WrenchIcon = createIcon(
  "WrenchIcon",
  <path d="M13.5 5.2A3.6 3.6 0 0 1 8.7 8.6l-4 4a1.35 1.35 0 0 1-1.9-1.9l4-4a3.6 3.6 0 0 1 4.6-4.5L9.2 4.4l.3 1.8 1.8.3z" />,
);
export const CircleCheckIcon = createIcon(
  "CircleCheckIcon",
  <>
    <circle cx="8" cy="8" r="5.75" />
    <path d="m5.5 8.25 1.75 1.75 3.25-3.75" />
  </>,
);
export const CircleCrossIcon = createIcon(
  "CircleCrossIcon",
  <>
    <circle cx="8" cy="8" r="5.75" />
    <path d="m6 6 4 4M10 6l-4 4" />
  </>,
);
export const CircleAlertIcon = createIcon(
  "CircleAlertIcon",
  <>
    <circle cx="8" cy="8" r="5.75" />
    <path d="M8 5v3.25M8 10.9v.1" />
  </>,
);
export const InfoIcon = createIcon(
  "InfoIcon",
  <>
    <circle cx="8" cy="8" r="5.75" />
    <path d="M8 7.75V11M8 5.1V5" />
  </>,
);
export const FileIcon = createIcon(
  "FileIcon",
  <path d="M9 2.25H5a1.75 1.75 0 0 0-1.75 1.75v8A1.75 1.75 0 0 0 5 13.75h6A1.75 1.75 0 0 0 12.75 12V6zM9 2.25V6h3.75M5.75 8.5h4.5M5.75 11h3" />,
);
export const DownloadIcon = createIcon(
  "DownloadIcon",
  <path d="M8 2.5v7.25M5.25 7.25 8 10l2.75-2.75M2.75 13.25h10.5" />,
);
export const StopIcon = createIcon(
  "StopIcon",
  <rect fill="currentColor" height="8" rx="1.5" stroke="none" width="8" x="4" y="4" />,
);
export const PaperclipIcon = createIcon(
  "PaperclipIcon",
  <path d="m13.25 7.25-5.4 5.4a3.2 3.2 0 0 1-4.5-4.5l5.6-5.6a2.1 2.1 0 0 1 3 3L6.4 11.1a1 1 0 0 1-1.45-1.45l4.8-4.8" />,
);
export const SteerIcon = createIcon(
  "SteerIcon",
  <path d="M3 3v3.75A2.25 2.25 0 0 0 5.25 9h7.5M10 6l3 3-3 3" />,
);
