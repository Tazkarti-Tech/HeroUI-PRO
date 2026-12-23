import type {Demo} from "../demo.ts";
import type {ChatAttachmentStatusValue} from "@tazkarti-tech/ui";

import {Button} from "@heroui/react";
import {
  ChatAttachment,
  ChatAttachmentGroup,
  ChatAttachmentInput,
  ChatMessage,
  formatChatAttachmentSize,
} from "@tazkarti-tech/ui";
import {useEffect, useRef, useState} from "react";

/** A drawn picture, so that the page needs no files. */
const picture = (from: string, to: string, shape: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="240" height="240" fill="url(#g)"/>${shape}</svg>`,
  )}`;

const PITCH = picture(
  "#15803d",
  "#4ade80",
  '<g fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="4"><path d="M30 30h180v180H30zM30 120h180"/><circle cx="120" cy="120" r="32"/></g>',
);
const NIGHT = picture(
  "#1e1b4b",
  "#7c3aed",
  '<circle cx="180" cy="60" r="22" fill="#fde68a"/><path d="M0 190q60-50 120-20t120-20v90H0z" fill="#0f172a"/>',
);
const STAND = picture(
  "#b91c1c",
  "#fb923c",
  '<g fill="#fff" fill-opacity=".8"><circle cx="60" cy="150" r="14"/><circle cx="100" cy="140" r="14"/><circle cx="140" cy="150" r="14"/><circle cx="180" cy="142" r="14"/></g><path d="M20 175h200v40H20z" fill="#7f1d1d"/>',
);
const GATE = picture(
  "#0369a1",
  "#7dd3fc",
  '<path d="M60 220V90a60 60 0 0 1 120 0v130z" fill="#fff" fill-opacity=".85"/><path d="M118 70h4v150h-4z" fill="#0369a1"/>',
);

function Plain() {
  return (
    <ChatAttachmentGroup>
      <ChatAttachment mimeType="image/svg+xml" name="pitch.svg" size={2140} src={PITCH} />
      <ChatAttachment mimeType="image/svg+xml" name="night.svg" size={1980} src={NIGHT} />
      <ChatAttachment name="order-4821.pdf" size={184320} />
      <ChatAttachment name="seats.xlsx" size={48220} />
      <ChatAttachment name="gate-plan.zip" size={3984588} />
    </ChatAttachmentGroup>
  );
}

const FILES = [
  {name: "sales-week-32.pdf", size: 248832},
  {name: "orders.xlsx", size: 92160},
  {name: "summary.md", size: 7168},
];

function Generated() {
  return (
    <ChatMessage.Assistant className="w-full max-w-md">
      <ChatMessage.Avatar alt="Assistant" fallback="AI" />
      <ChatMessage.Body>
        <ChatMessage.Content>Done. A report, the orders behind it and a short summary.</ChatMessage.Content>
        <ChatAttachmentGroup>
          {FILES.map(({name, size}) => (
            <ChatAttachment key={name} name={name} size={size} surface="message">
              <ChatAttachment.Preview />
              <ChatAttachment.Info>
                <ChatAttachment.Name />
                <ChatAttachment.Type />
                <ChatAttachment.Size />
              </ChatAttachment.Info>
              <ChatAttachment.Download href={`data:text/plain,${name}`} />
            </ChatAttachment>
          ))}
        </ChatAttachmentGroup>
      </ChatMessage.Body>
    </ChatMessage.Assistant>
  );
}

function Stack() {
  return (
    <ChatMessage.User className="w-full max-w-xl">
      <div className="flex w-full flex-col items-end gap-2">
        <ChatAttachmentGroup>
          {[...FILES, {name: "refunds.csv", size: 12800}, {name: "terms.docx", size: 45056}].map(
            ({name, size}) => (
              <ChatAttachment key={name} name={name} size={size} />
            ),
          )}
          <ChatAttachmentGroup.Toggle />
        </ChatAttachmentGroup>
        <ChatMessage.Bubble>
          <ChatMessage.Content>What do these say about the refunds?</ChatMessage.Content>
        </ChatMessage.Bubble>
      </div>
    </ChatMessage.User>
  );
}

function Images() {
  return (
    <ChatMessage.User className="w-full max-w-xl">
      <div className="flex w-full flex-col items-end gap-2">
        <ChatAttachmentGroup kind="images">
          {[NIGHT, STAND, GATE, PITCH].map((src, index) => (
            <ChatAttachment key={src} name={`photo-${index + 1}.svg`} src={src}>
              <ChatAttachment.Preview />
              <ChatAttachment.Download href={src} />
            </ChatAttachment>
          ))}
          <ChatAttachmentGroup.Toggle />
        </ChatAttachmentGroup>
        <ChatMessage.Bubble>
          <ChatMessage.Content>Which of these fits the poster?</ChatMessage.Content>
        </ChatMessage.Bubble>
      </div>
    </ChatMessage.User>
  );
}

function Single() {
  return (
    <ChatMessage.User className="w-full max-w-xl">
      <div className="flex w-full flex-col items-end gap-2">
        <ChatAttachment name="gate.svg" src={GATE} surface="message">
          <ChatAttachment.Preview />
          <ChatAttachment.Download href={GATE} />
        </ChatAttachment>
        <ChatMessage.Bubble>
          <ChatMessage.Content>Is this gate 4?</ChatMessage.Content>
        </ChatMessage.Bubble>
      </div>
    </ChatMessage.User>
  );
}

interface Upload {
  id: number;
  name: string;
  progress: number;
  size: number;
  status?: ChatAttachmentStatusValue;
  url?: string;
}

/** Pretends to upload: every second file fails once. */
function useUploads() {
  const [uploads, setUploads] = useState<Upload[]>([
    {id: 1, name: "seat-plan.pdf", progress: 100, size: 824120},
    {id: 2, name: "names.csv", progress: 40, size: 9216, status: "failed"},
  ]);
  const nextId = useRef(3);
  const urls = useRef(new Set<string>());
  const isUploading = uploads.some(({status}) => status === "uploading");

  useEffect(() => {
    const created = urls.current;

    return () => created.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  useEffect(() => {
    if (!isUploading) return;
    const timer = setInterval(
      () =>
        setUploads((current) =>
          current.map((upload) => {
            if (upload.status !== "uploading") return upload;
            const progress = Math.min(100, upload.progress + 9);

            return {...upload, progress, status: progress < 100 ? "uploading" : undefined};
          }),
        ),
      160,
    );

    return () => clearInterval(timer);
  }, [isUploading]);

  return {
    add: (files: {name: string; size: number; type?: string}[]) =>
      setUploads((current) => [
        ...current,
        ...files.map((file) => {
          const url =
            file instanceof File && file.type.startsWith("image/")
              ? URL.createObjectURL(file)
              : undefined;

          if (url) urls.current.add(url);

          return {
            id: nextId.current++,
            name: file.name,
            progress: 0,
            size: file.size,
            status: "uploading" as const,
            url,
          };
        }),
      ]),
    remove: (id: number) => setUploads((current) => current.filter((upload) => upload.id !== id)),
    retry: (id: number) =>
      setUploads((current) =>
        current.map((upload) =>
          upload.id === id ? {...upload, progress: 0, status: "uploading"} : upload,
        ),
      ),
    uploads,
  };
}

function Composer() {
  const {add, remove, retry, uploads} = useUploads();

  return (
    <ChatAttachmentInput onFilesSelected={add}>
      <ChatAttachmentInput.Dropzone className="flex min-h-56 w-full max-w-xl flex-col items-start justify-between gap-4 rounded-3xl bg-surface p-4 shadow-surface outline-2 -outline-offset-2 outline-transparent data-dragging:outline-accent data-dragging:outline-dotted">
        <ChatAttachmentGroup>
          {uploads.map(({id, name, progress, size, status, url}) => (
            <ChatAttachment
              key={id}
              name={name}
              size={size}
              src={url}
              status={status}
              surface="composer"
            >
              <ChatAttachment.Preview />
              <ChatAttachment.Info>
                <ChatAttachment.Name />
                <ChatAttachment.Type />
                <ChatAttachment.Size />
                <ChatAttachment.Status>
                  {({defaultLabel}) =>
                    status === "uploading"
                      ? `${formatChatAttachmentSize((size * progress) / 100)} of ${formatChatAttachmentSize(size)}`
                      : defaultLabel
                  }
                </ChatAttachment.Status>
              </ChatAttachment.Info>
              <ChatAttachment.Progress value={progress} />
              <ChatAttachment.Retry onPress={() => retry(id)} />
              <ChatAttachment.Remove onPress={() => remove(id)} />
            </ChatAttachment>
          ))}
        </ChatAttachmentGroup>
        <div className="flex items-center gap-2">
          <ChatAttachmentInput.Trigger />
          <Button
            size="sm"
            variant="tertiary"
            onPress={() => add([{name: `ticket-${uploads.length + 1}.pdf`, size: 128000}])}
          >
            Add an example file
          </Button>
          <span className="text-sm text-muted max-sm:hidden">or drop files here</span>
        </div>
      </ChatAttachmentInput.Dropzone>
    </ChatAttachmentInput>
  );
}

export const demos: Demo[] = [
  {component: Plain, id: "plain", title: "Plain"},
  {component: Composer, id: "composer", title: "Uploading"},
  {component: Generated, id: "generated", title: "Generated files"},
  {component: Stack, id: "stack", title: "Stack"},
  {component: Images, id: "images", title: "Images"},
  {component: Single, id: "single", title: "One picture"},
];
