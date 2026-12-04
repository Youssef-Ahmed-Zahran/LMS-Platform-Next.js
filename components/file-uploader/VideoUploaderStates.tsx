"use client";

import React from "react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { CustomVideoPlayer } from "@/components/video/CustomVideoPlayer";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { formatBytes, formatRemainingDuration } from "./video-upload-helpers";

interface UploadingStateProps {
  fileName: string | null;
  progress: number;
  uploadedBytes: number;
  totalBytes: number;
  speedBps: number;
  onCancel: () => void;
  className?: string;
}

export function VideoUploadingState({
  fileName,
  progress,
  uploadedBytes,
  totalBytes,
  speedBps,
  onCancel,
  className,
}: UploadingStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center w-full min-h-[180px] rounded-lg border-2 border-dashed border-input bg-card p-6 text-center gap-3",
        className,
      )}
    >
      <Loader2 className="size-10 text-primary animate-spin" />
      <div className="space-y-1.5 w-full max-w-sm">
        <p className="text-sm font-medium text-foreground truncate">
          Uploading {fileName ? `"${fileName}"` : "video"}...
        </p>
        <Progress value={progress} className="h-2 w-full" />
        <p className="text-xs text-muted-foreground">
          {progress}% &bull; {formatBytes(uploadedBytes)} /{" "}
          {formatBytes(totalBytes)}
          {speedBps > 0 && (
            <>
              {" "}
              &bull; {formatBytes(speedBps)}/s
              {totalBytes > uploadedBytes &&
                ` (${formatRemainingDuration((totalBytes - uploadedBytes) / speedBps)})`}
            </>
          )}
        </p>
      </div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onCancel}
        className="mt-1"
      >
        <X className="size-3.5 mr-1.5" />
        Cancel Upload
      </Button>
    </div>
  );
}

interface ErrorStateProps {
  inputId: string;
  error: string;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  className?: string;
}

export function VideoErrorState({
  inputId,
  error,
  onFileChange,
  className,
}: ErrorStateProps) {
  return (
    <label
      htmlFor={inputId}
      className={cn(
        "flex flex-col items-center justify-center w-full min-h-[160px] rounded-lg border-2 border-dashed border-destructive/60 bg-destructive/5 hover:bg-destructive/10 cursor-pointer p-6 text-center gap-2 transition-colors",
        className,
      )}
    >
      <input
        id={inputId}
        type="file"
        accept="video/*"
        className="sr-only"
        onChange={onFileChange}
      />
      <div className="p-3 bg-destructive/10 text-destructive rounded-full">
        <AlertCircle className="size-7" />
      </div>
      <p className="text-sm font-semibold text-destructive">{error}</p>
      <p className="text-xs text-muted-foreground">
        Click or drag and drop a video to try again
      </p>
    </label>
  );
}

interface UploadedStateProps {
  inputId: string;
  videoUrl: string | null;
  displayName: string;
  isDeleting: boolean;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemove: (e: React.MouseEvent) => void;
  className?: string;
}

export function VideoUploadedState({
  inputId,
  videoUrl,
  displayName,
  isDeleting,
  onFileChange,
  onRemove,
  className,
}: UploadedStateProps) {
  return (
    <div className={cn("flex flex-col w-full gap-3", className)}>
      <div className="relative w-full rounded-lg overflow-hidden border bg-black aspect-video">
        {videoUrl ? <CustomVideoPlayer key={videoUrl} src={videoUrl} /> : null}
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <CheckCircle2 className="size-4 text-green-500 shrink-0" />
          <p className="text-sm text-foreground truncate">{displayName}</p>
        </div>

        <label
          htmlFor={inputId}
          className="inline-flex items-center gap-1.5 cursor-pointer rounded-md border border-input bg-background px-3 py-1.5 text-sm font-medium hover:bg-muted transition-colors shrink-0"
        >
          <UploadCloud className="size-3.5" />
          Replace
          <input
            id={inputId}
            type="file"
            accept="video/*"
            className="sr-only"
            onChange={onFileChange}
          />
        </label>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isDeleting}
          onClick={onRemove}
          className="shrink-0 text-destructive border-destructive/30 hover:bg-destructive/10"
          aria-label="Remove video"
        >
          {isDeleting ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <>
              <Trash2 className="size-4 mr-1.5" />
              Remove
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
