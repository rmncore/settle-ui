"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId, useState, type ComponentPropsWithoutRef, type DragEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { dur, ease, exitDur, scale, spring } from "@/lib/motion/tokens";

export interface UploadItem {
  /** Stable id. */
  id: string;
  /** File name. */
  name: string;
  /** Size in bytes. */
  size: number;
  /** 0–1 while uploading. */
  progress: number;
  status: "uploading" | "done" | "error";
  /** Shown when `status` is `"error"`. */
  error?: string;
}

export interface FileUploadProps extends Omit<ComponentPropsWithoutRef<"div">, "onDrop" | "title"> {
  /** Files and their progress; you drive uploads and update this list. */
  items: UploadItem[];
  /** Called with files chosen or dropped. */
  onFilesAdded: (files: File[]) => void;
  /** Retry a failed file. Shows a Retry button when set. */
  onRetry?: (id: string) => void;
  /** Remove a file from the list. Shows a remove button when set. */
  onRemove?: (id: string) => void;
  /** `accept` for the file input, e.g. "image/*,.pdf". */
  accept?: string;
  /** Allow several files. Default `true`. */
  multiple?: boolean;
  /** Main line in the drop zone. */
  title?: ReactNode;
  /** Second line in the drop zone, e.g. limits. */
  hint?: ReactNode;
}

const sizeFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });
function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${sizeFormat.format(bytes / 1024)} KB`;
  return `${sizeFormat.format(bytes / 1024 ** 2)} MB`;
}

/**
 * A drop zone and a list of uploads. Rows arrive in place, their progress
 * bars ease toward each new value, a finished row draws a tick, and removed
 * rows fold away while the rest close the gap.
 */
export function FileUpload({
  items,
  onFilesAdded,
  onRetry,
  onRemove,
  accept,
  multiple = true,
  title = "Drop files here or browse",
  hint,
  className,
  ...rest
}: FileUploadProps) {
  const { reduced } = useMotionPreference();
  const [over, setOver] = useState(false);
  const inputId = useId();
  const hintId = useId();

  const onDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setOver(false);
    const files = Array.from(event.dataTransfer.files);
    if (files.length) onFilesAdded(multiple ? files : files.slice(0, 1));
  };

  const done = items.filter((i) => i.status === "done").length;

  return (
    <div className={cn("flex w-full max-w-md flex-col gap-3", className)} {...rest}>
      <label
        htmlFor={inputId}
        onDragEnter={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragOver={(e) => e.preventDefault()}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(false);
        }}
        onDrop={onDrop}
        data-over={over ? "" : undefined}
        className={cn(
          "group/drop relative flex cursor-pointer flex-col items-center gap-2 rounded-su-xl border border-dashed px-6 py-8 text-center",
          "transition-colors duration-(--su-dur-fast) ease-su-standard",
          over ? "border-su-accent bg-su-accent/6" : "border-[color-mix(in_oklch,var(--su-fg)_22%,transparent)] pointer-fine:hover:bg-su-border/40",
          "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-su-accent has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-su-bg",
        )}
      >
        <motion.svg
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden
          className={cn("size-6", over ? "text-su-accent" : "text-su-muted")}
          animate={{ y: over && !reduced ? -3 : 0 }}
          transition={reduced ? { duration: 0 } : spring.snappy}
        >
          <path d="M12 15V4m0 0-4 4m4-4 4 4M5 15v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </motion.svg>
        <span className="text-sm font-medium">{title}</span>
        {hint && (
          <span id={hintId} className="text-xs text-su-muted">
            {hint}
          </span>
        )}
        <input
          id={inputId}
          type="file"
          accept={accept}
          multiple={multiple}
          aria-describedby={hint ? hintId : undefined}
          className="sr-only"
          onChange={(event) => {
            const files = Array.from(event.target.files ?? []);
            if (files.length) onFilesAdded(files);
            event.target.value = "";
          }}
        />
      </label>

      <ul aria-label="Uploads" className="flex flex-col gap-2">
        <AnimatePresence initial={false} mode="popLayout">
          {items.map((item) => (
            <motion.li
              key={item.id}
              layout={reduced ? false : "position"}
              data-upload={item.status}
              className="relative flex items-center gap-3 overflow-hidden rounded-su-lg border border-su-border bg-su-surface px-3.5 py-3"
              initial={reduced ? { opacity: 0 } : { opacity: 0, scale: scale.enter }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: reduced ? 1 : scale.enter, transition: { duration: exitDur(dur.base), ease: ease.out } }}
              transition={reduced ? { duration: dur.fast } : { ...spring.layout, opacity: { duration: dur.base, ease: ease.out } }}
            >
              <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-su-sm bg-su-border text-[10px] font-semibold uppercase text-su-muted">
                {item.name.split(".").pop()?.slice(0, 4)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{item.name}</p>
                <p className="text-xs text-su-muted tabular-nums">
                  {item.status === "error"
                    ? (item.error ?? "Upload failed")
                    : item.status === "done"
                      ? formatSize(item.size)
                      : `${Math.round(item.progress * 100)}% · ${formatSize(item.size)}`}
                </p>
              </div>
              {item.status === "done" && (
                <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-4 shrink-0 text-su-accent">
                  <motion.path
                    d="m3.5 8.5 3 3 6-7"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={reduced ? { opacity: 0 } : { pathLength: 0 }}
                    animate={reduced ? { opacity: 1 } : { pathLength: 1 }}
                    transition={{ duration: reduced ? dur.fast : dur.base, ease: ease.out }}
                  />
                </svg>
              )}
              {item.status === "error" && onRetry && (
                <button
                  type="button"
                  aria-label={`Retry ${item.name}`}
                  onClick={() => onRetry(item.id)}
                  className="relative min-h-8 shrink-0 cursor-pointer rounded-full border border-su-border px-3 text-xs font-medium outline-none before:absolute before:-inset-1.5 before:content-[''] pointer-fine:hover:bg-su-border focus-visible:ring-2 focus-visible:ring-su-accent"
                >
                  Retry
                </button>
              )}
              {onRemove && (
                <button
                  type="button"
                  aria-label={`Remove ${item.name}`}
                  onClick={() => onRemove(item.id)}
                  className="relative grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-su-muted outline-none before:absolute before:-inset-1.5 before:content-[''] pointer-fine:hover:bg-su-border pointer-fine:hover:text-su-fg focus-visible:ring-2 focus-visible:ring-su-accent"
                >
                  <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-3.5">
                    <path d="m4 4 8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </button>
              )}
              {item.status === "uploading" && (
                <span aria-hidden className="absolute inset-x-0 bottom-0 h-0.5 bg-su-border">
                  <motion.span
                    data-upload-progress=""
                    className="absolute inset-0 origin-left bg-su-accent rtl:origin-right"
                    initial={false}
                    animate={{ scaleX: item.progress }}
                    transition={reduced ? { duration: 0 } : { duration: dur.base, ease: ease.out }}
                  />
                </span>
              )}
              {item.status === "uploading" && (
                <progress className="sr-only" value={item.progress} max={1} aria-label={`Uploading ${item.name}`} />
              )}
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      <p role="status" className="sr-only">
        {items.length > 0 ? `${done} of ${items.length} uploaded` : ""}
      </p>
    </div>
  );
}
