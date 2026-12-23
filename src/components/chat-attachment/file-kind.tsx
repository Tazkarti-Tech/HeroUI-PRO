import type {ReactNode} from "react";

import {createIcon} from "../../utils/icons.tsx";

export type ChatAttachmentFileKind =
  | "archive"
  | "audio"
  | "code"
  | "document"
  | "image"
  | "pdf"
  | "presentation"
  | "spreadsheet"
  | "text"
  | "unknown"
  | "video";

export type ChatAttachmentMediaType = "audio" | "document" | "image" | "unknown" | "video";

const EXTENSIONS: Partial<Record<ChatAttachmentFileKind, string>> = {
  archive: "7z bz2 gz rar tar tgz xz zip",
  audio: "aac aif aiff flac m4a mid midi mp3 oga ogg opus wav weba wma",
  code: "bash bat c cc cjs cpp cs css dart go graphql h hpp html java js json jsx kt less lua mjs php pl ps1 py r rb rs sass scala scss sh sql svelte swift toml ts tsx vue xml yaml yml zig",
  document: "doc docm docx dot dotx epub odt pages rtf",
  image: "avif bmp gif heic heif ico jpeg jpg png svg tif tiff webp",
  pdf: "pdf",
  presentation: "key odp pot potx pps ppsx ppt pptx",
  spreadsheet: "csv numbers ods tsv xls xlsb xlsm xlsx",
  text: "log markdown md mdx text txt",
  video: "3gp avi m4v mkv mov mp4 mpeg mpg ogv webm wmv",
};

/** The first pattern that fits a MIME type decides, so the more special ones come first. */
const MIME_TYPES: [RegExp, ChatAttachmentFileKind][] = [
  [/^image\//, "image"],
  [/^video\//, "video"],
  [/^audio\//, "audio"],
  [/pdf/, "pdf"],
  [/csv|excel|numbers|spreadsheet|tab-separated/, "spreadsheet"],
  [/keynote|powerpoint|presentation/, "presentation"],
  [/epub|msword|opendocument\.text|rtf|wordprocessing/, "document"],
  [/7z|bzip|gzip|rar|\btar\b|x-tar|zip/, "archive"],
  [/css|graphql|html|javascript|json|sql|toml|typescript|x-(?:c|java|python|sh)|xml|yaml/, "code"],
  [/^text\//, "text"],
];

export function inferChatAttachmentFileKind(
  mimeType?: string,
  name?: string,
): ChatAttachmentFileKind {
  const type = mimeType?.toLowerCase().split(";")[0]!.trim();

  if (type) {
    const match = MIME_TYPES.find(([pattern]) => pattern.test(type));

    // Browsers call many source files plain text, so their extension says more.
    if (match && match[1] !== "text") return match[1];
  }
  const extension = name?.toLowerCase().match(/\.([a-z0-9]+)$/)?.[1];

  for (const [kind, list] of Object.entries(EXTENSIONS)) {
    if (extension && list.split(" ").includes(extension)) return kind as ChatAttachmentFileKind;
  }

  return type?.startsWith("text/") ? "text" : "unknown";
}

/** `824120` → `804.8 KB` */
export function formatChatAttachmentSize(bytes?: number): string {
  if (bytes == null || !Number.isFinite(bytes) || bytes < 0) return "";
  const units = ["B", "KB", "MB", "GB"];
  let size = bytes;
  let unit = 0;

  // Rounded first, so that 1,048,575 bytes are 1 MB and not 1024 KB.
  while (unit < units.length - 1 && Math.round(size * 10) / 10 >= 1024) {
    size /= 1024;
    unit++;
  }

  return `${unit === 0 ? Math.round(size) : Math.round(size * 10) / 10} ${units[unit]}`;
}

export const FILE_KIND_LABELS: Record<ChatAttachmentFileKind, string> = {
  archive: "Archive",
  audio: "Audio",
  code: "Code file",
  document: "Document",
  image: "Image",
  pdf: "PDF document",
  presentation: "Presentation",
  spreadsheet: "Spreadsheet",
  text: "Text document",
  unknown: "File",
  video: "Video",
};

const PAGE = "M9 1.75H4.75A1.75 1.75 0 0 0 3 3.5v9a1.75 1.75 0 0 0 1.75 1.75h6.5A1.75 1.75 0 0 0 13 12.5V5.75zM9 1.75v4h4";

const page = (name: string, drawing?: ReactNode) =>
  createIcon(
    name,
    <>
      <path d={PAGE} />
      {drawing}
    </>,
  );

export const FILE_KIND_ICONS = {
  archive: page("ArchiveIcon", <path d="M6 2v1.25M6 5.25v1.5M6 8.5v1M5 11.5h2" />),
  audio: createIcon(
    "AudioIcon",
    <path d="M6 12V3.75l7-1.5v8.25M6 12a1.9 1.9 0 1 1-3.75 0A1.9 1.9 0 0 1 6 12zm7-1.5a1.9 1.9 0 1 1-3.75 0 1.9 1.9 0 0 1 3.75 0z" />,
  ),
  code: createIcon("CodeIcon", <path d="M5 4.5 1.75 8 5 11.5M11 4.5 14.25 8 11 11.5M9.25 3l-2.5 10" />),
  document: page("DocumentIcon", <path d="M5.75 8.25h4.5M5.75 11.25h2.75" />),
  image: createIcon(
    "ImageIcon",
    <path d="M4 2.5h8A1.75 1.75 0 0 1 13.75 4.25v7.5A1.75 1.75 0 0 1 12 13.5H4a1.75 1.75 0 0 1-1.75-1.75v-7.5A1.75 1.75 0 0 1 4 2.5zM2.5 11l3-3 2.75 2.75 1.75-1.5 3.5 3M10 5.75h.01" />,
  ),
  pdf: page("PdfIcon", <path d="M6.75 12V8h1.6a1.3 1.3 0 0 1 0 2.6h-1.6" />),
  presentation: createIcon(
    "PresentationIcon",
    <path d="M1.75 2.75h12.5M2.75 2.75v7A1.25 1.25 0 0 0 4 11h8a1.25 1.25 0 0 0 1.25-1.25v-7M8 11v1.25M5.75 14 8 12l2.25 2M5.75 8.25v-1.5M8 8.25v-3M10.25 8.25V6" />,
  ),
  spreadsheet: createIcon(
    "SpreadsheetIcon",
    <path d="M4 2.5h8A1.75 1.75 0 0 1 13.75 4.25v7.5A1.75 1.75 0 0 1 12 13.5H4a1.75 1.75 0 0 1-1.75-1.75v-7.5A1.75 1.75 0 0 1 4 2.5zM2.25 6h11.5M2.25 9.75h11.5M6.5 6v7.5" />,
  ),
  text: createIcon("TextIcon", <path d="M2.75 3.75h10.5M2.75 6.6h10.5M2.75 9.4h10.5M2.75 12.25h6" />),
  unknown: page("UnknownFileIcon"),
  video: createIcon(
    "VideoIcon",
    <path d="M4 2.75h8A1.75 1.75 0 0 1 13.75 4.5v7A1.75 1.75 0 0 1 12 13.25H4a1.75 1.75 0 0 1-1.75-1.75v-7A1.75 1.75 0 0 1 4 2.75zM6.75 5.75v4.5L10.25 8z" />,
  ),
};
