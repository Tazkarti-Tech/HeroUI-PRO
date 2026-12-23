import type {Demo} from "../demo.ts";
import type {DropZoneFileStatus} from "@tazkarti-tech/ui";
import type {ReactNode} from "react";

import {ArrowUpFromLine, CircleCheckFill, CircleXmarkFill, Paperclip, Picture} from "@gravity-ui/icons";
import {DropZone, formatFileSize, getDroppedFiles, isAcceptedFile} from "@tazkarti-tech/ui";
import {useEffect, useState} from "react";

interface Upload {
  id: string;
  name: string;
  progress: number;
  size: number;
  status: DropZoneFileStatus;
}

const COLORS: Record<string, string> = {
  docx: "blue",
  jpg: "green",
  mp4: "purple",
  pdf: "red",
  png: "green",
  svg: "orange",
};
const ACCEPT = "image/*,.pdf,.docx,.mp4";
const MAX_SIZE = 10_000_000;
const INITIAL: Upload[] = [
  {id: "a", name: "Seating plan.pdf", progress: 100, size: 2_200_000, status: "complete"},
  {id: "b", name: "Main stage.png", progress: 40, size: 480_000, status: "uploading"},
  {id: "c", name: "Opening show.mp4", progress: 65, size: 8_000_000, status: "failed"},
];

const formatOf = (name: string) => name.split(".").pop()!.toLowerCase();

function FileIcon({name}: {name: string}) {
  const format = formatOf(name);

  return <DropZone.FileFormatIcon color={COLORS[format]} format={format} />;
}

const STATUS: Record<DropZoneFileStatus, ReactNode> = {
  complete: (
    <>
      <CircleCheckFill className="size-3 text-success" /> Complete
    </>
  ),
  failed: (
    <span className="flex items-center gap-1 text-danger">
      <CircleXmarkFill className="size-3" /> Failed
    </span>
  ),
  uploading: "Uploading…",
};

/** Pretends to upload: replace the timer with the progress of a real request. */
function Uploads() {
  const [uploads, setUploads] = useState(INITIAL);
  const [rejected, setRejected] = useState(0);
  const isBusy = uploads.some(({status}) => status === "uploading");

  useEffect(() => {
    if (!isBusy) return;
    const timer = setInterval(() => {
      setUploads((list) =>
        list.map((upload) => {
          if (upload.status !== "uploading") return upload;
          const progress = Math.min(100, upload.progress + 6);

          return {...upload, progress, status: progress === 100 ? "complete" : "uploading"};
        }),
      );
    }, 250);

    return () => clearInterval(timer);
  }, [isBusy]);

  const add = (files: File[]) => {
    const accepted = files.filter((file) => isAcceptedFile(file, ACCEPT) && file.size <= MAX_SIZE);

    setRejected(files.length - accepted.length);
    setUploads((list) => [
      ...list,
      ...accepted.map(({name, size}) => ({
        id: crypto.randomUUID(),
        name,
        progress: 0,
        size,
        status: "uploading" as const,
      })),
    ]);
  };

  return (
    <DropZone className="max-w-md">
      <DropZone.Area onDrop={async (event) => add(await getDroppedFiles(event))}>
        <DropZone.Icon />
        <DropZone.Label>Drag files here or click to browse</DropZone.Label>
        <DropZone.Description>Images, PDF, DOCX or MP4, up to 10 MB each.</DropZone.Description>
        <DropZone.Trigger />
      </DropZone.Area>
      <DropZone.Input multiple accept={ACCEPT} onSelect={(files) => add([...files])} />
      <p className="text-xs text-danger empty:hidden" role="status">
        {rejected ? `${rejected} file(s) skipped: wrong type or over 10 MB.` : null}
      </p>
      <DropZone.FileList>
        {uploads.map(({id, name, progress, size, status}) => (
          <DropZone.FileItem key={id} status={status}>
            <FileIcon name={name} />
            <DropZone.FileInfo>
              <DropZone.FileName>{name}</DropZone.FileName>
              <DropZone.FileMeta>
                <bdi>{formatFileSize(size, "en")}</bdi> · {STATUS[status]}
              </DropZone.FileMeta>
            </DropZone.FileInfo>
            <DropZone.FileProgress value={progress}>
              <DropZone.FileProgressTrack>
                <DropZone.FileProgressFill />
              </DropZone.FileProgressTrack>
            </DropZone.FileProgress>
            {status === "failed" ? (
              <DropZone.FileRetryTrigger
                onPress={() =>
                  setUploads((list) =>
                    list.map((upload) =>
                      upload.id === id ? {...upload, progress: 0, status: "uploading"} : upload,
                    ),
                  )
                }
              />
            ) : null}
            <DropZone.FileRemoveTrigger
              onPress={() => setUploads((list) => list.filter((upload) => upload.id !== id))}
            />
          </DropZone.FileItem>
        ))}
      </DropZone.FileList>
    </DropZone>
  );
}

export const demos: Demo[] = [
  {component: Uploads, id: "uploads", title: "Uploads with a file list"},
  {
    component: () => (
      <DropZone className="max-w-md">
        <DropZone.FileList>
          <DropZone.FileItem status="complete">
            <FileIcon name="Logo.svg" />
            <DropZone.FileInfo>
              <DropZone.FileName>Logo.svg</DropZone.FileName>
              <DropZone.FileMeta><bdi>24 kB</bdi> · {STATUS.complete}</DropZone.FileMeta>
            </DropZone.FileInfo>
            <DropZone.FileRemoveTrigger />
          </DropZone.FileItem>
          <DropZone.FileItem status="failed">
            <FileIcon name="Interview.mp4" />
            <DropZone.FileInfo>
              <DropZone.FileName>
                Interview with the head coach before the final match of the season.mp4
              </DropZone.FileName>
              <DropZone.FileMeta><bdi>5 MB</bdi> · The connection was lost</DropZone.FileMeta>
            </DropZone.FileInfo>
            <DropZone.FileRetryTrigger>Try again</DropZone.FileRetryTrigger>
            <DropZone.FileRemoveTrigger />
          </DropZone.FileItem>
        </DropZone.FileList>
      </DropZone>
    ),
    id: "compact",
    title: "Compact list",
  },
  {
    component: () => (
      <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
        <DropZone>
          <DropZone.Area>
            <DropZone.Icon>
              <Picture />
            </DropZone.Icon>
            <DropZone.Label>Set your profile photo</DropZone.Label>
            <DropZone.Description>PNG or JPG under 2 MB.</DropZone.Description>
            <DropZone.Trigger variant="primary">
              <ArrowUpFromLine /> Upload photo
            </DropZone.Trigger>
          </DropZone.Area>
          <DropZone.Input accept="image/png,image/jpeg" />
        </DropZone>
        <DropZone>
          <DropZone.Area>
            <DropZone.Icon>
              <Paperclip />
            </DropZone.Icon>
            <DropZone.Label>Attach documents</DropZone.Label>
            <DropZone.Description>Any format, up to 10 MB.</DropZone.Description>
            <DropZone.Trigger variant="ghost">Browse your device</DropZone.Trigger>
          </DropZone.Area>
          <DropZone.Input multiple />
        </DropZone>
        <DropZone className="sm:col-span-2">
          <DropZone.Area isDisabled>
            <DropZone.Icon />
            <DropZone.Label>Uploads are closed</DropZone.Label>
            <DropZone.Description>They open again on match day.</DropZone.Description>
            <DropZone.Trigger />
          </DropZone.Area>
          <DropZone.Input />
        </DropZone>
      </div>
    ),
    id: "custom",
    title: "Custom icons and triggers, disabled",
  },
];
