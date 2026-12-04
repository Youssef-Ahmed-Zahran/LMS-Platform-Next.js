"use client";

import { cn } from "cn";
import React, { useCallback, useRef, useState } from "react";
import { toast } from "sonner";
import { UploadCloud } from "lucide-react";
import { isExternalUrl, isYouTubeUrl } from "@/lib/video-utils";
import {
  ALLOWED_VIDEO_TYPES,
  MAX_VIDEO_SIZE,
  uploadMultipartVideo,
} from "./video-upload-helpers";
import {
  VideoErrorState,
  VideoUploadedState,
  VideoUploadingState,
} from "./VideoUploaderStates";

export interface VideoUploaderProps {
  value?: string | null;
  initialUrl?: string | null;
  onChange?: (fileKey: string) => void;
  onRemove?: () => void;
  className?: string;
}

export function VideoUploader({
  value,
  initialUrl,
  onChange,
  onRemove,
  className,
}: VideoUploaderProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploadedBytes, setUploadedBytes] = useState(0);
  const [totalBytes, setTotalBytes] = useState(0);
  const [speedBps, setSpeedBps] = useState(0);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const cancelledRef = useRef(false);
  const activeXhrsRef = useRef<Set<XMLHttpRequest>>(new Set());
  const activeUploadRef = useRef<{ uploadId: string; fileKey: string } | null>(
    null,
  );

  const uploadFile = useCallback(
    async (file: File) => {
      if (!ALLOWED_VIDEO_TYPES.includes(file.type)) {
        const msg =
          "Invalid file type. Please upload a video file (MP4, WebM, OGG, MOV, AVI, MKV).";
        setError(msg);
        toast.error(msg);
        return;
      }

      if (file.size > MAX_VIDEO_SIZE) {
        const msg = "File size exceeds the 5 GB limit.";
        setError(msg);
        toast.error(msg);
        return;
      }

      cancelledRef.current = false;
      activeXhrsRef.current.clear();
      activeUploadRef.current = null;

      setIsUploading(true);
      setProgress(0);
      setUploadedBytes(0);
      setTotalBytes(file.size);
      setSpeedBps(0);
      setError(null);
      setFileName(file.name);

      try {
        const result = await uploadMultipartVideo(file, {
          onInit: (upload) => {
            activeUploadRef.current = upload;
          },
          onProgress: ({ loaded, progress: pct, speedBps: speed }) => {
            setUploadedBytes(loaded);
            setProgress(pct);
            setSpeedBps(speed);
          },
          isCancelled: () => cancelledRef.current,
          activeXhrs: activeXhrsRef.current,
        });

        if (previewUrl?.startsWith("blob:")) {
          URL.revokeObjectURL(previewUrl);
        }
        setPreviewUrl(result.url ?? URL.createObjectURL(file));

        activeUploadRef.current = null;
        setIsUploading(false);
        setProgress(100);
        setUploadedBytes(file.size);
        onChange?.(result.fileKey);
        toast.success("Video uploaded successfully!");
      } catch (err: unknown) {
        const wasCancelled = cancelledRef.current;

        if (activeUploadRef.current) {
          const { uploadId, fileKey } = activeUploadRef.current;
          activeUploadRef.current = null;
          fetch("/api/s3/multipart/abort", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ fileKey, uploadId }),
          }).catch(() => {});
        }

        setIsUploading(false);
        setProgress(0);
        setUploadedBytes(0);
        setTotalBytes(0);
        setFileName(null);

        if (wasCancelled) {
          setError(null);
          toast.info("Video upload cancelled");
        } else {
          console.error("[VIDEO_UPLOAD_ERROR]", err);
          const errorMessage =
            err instanceof Error ? err.message : "Failed to upload video";
          setError(errorMessage);
          toast.error(errorMessage);
        }
      }
    },
    [onChange, previewUrl],
  );

  const handleCancelUpload = () => {
    cancelledRef.current = true;
    activeXhrsRef.current.forEach((xhr) => xhr.abort());
    activeXhrsRef.current.clear();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) void uploadFile(file);
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) void uploadFile(file);
  };

  const handleRemove = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const keyToDelete = value;

    if (previewUrl?.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    setFileName(null);
    setError(null);
    setProgress(0);
    onChange?.("");
    onRemove?.();

    if (!keyToDelete) {
      toast.info("Video removed");
      return;
    }

    if (isExternalUrl(keyToDelete)) {
      toast.success("Video link removed");
      return;
    }

    setIsDeleting(true);
    const toastId = toast.loading("Deleting video from storage...");

    try {
      const res = await fetch("/api/s3/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: keyToDelete }),
      });

      const data = (await res.json()) as { success?: boolean; error?: string };
      if (!res.ok) {
        throw new Error(data.error || "Failed to delete video from storage");
      }

      toast.success("Video deleted successfully!", { id: toastId });
    } catch (err: unknown) {
      console.error("[VIDEO_DELETE_ERROR]", err);
      toast.error(
        err instanceof Error ? err.message : "Failed to delete from storage",
        { id: toastId },
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const inputId = React.useId();

  if (isUploading) {
    return (
      <VideoUploadingState
        fileName={fileName}
        progress={progress}
        uploadedBytes={uploadedBytes}
        totalBytes={totalBytes}
        speedBps={speedBps}
        onCancel={handleCancelUpload}
        className={className}
      />
    );
  }

  if (error) {
    return (
      <VideoErrorState
        inputId={inputId}
        error={error}
        onFileChange={handleFileChange}
        className={className}
      />
    );
  }

  if (value) {
    const videoUrl =
      previewUrl || initialUrl || (value.startsWith("http") ? value : null);
    const displayName =
      fileName ||
      (isYouTubeUrl(value)
        ? "Lesson Video (Hosted Stream)"
        : value.split("/").pop()) ||
      "Uploaded video";

    return (
      <VideoUploadedState
        inputId={inputId}
        videoUrl={videoUrl}
        displayName={displayName}
        isDeleting={isDeleting}
        onFileChange={handleFileChange}
        onRemove={handleRemove}
        className={className}
      />
    );
  }

  return (
    <label
      htmlFor={inputId}
      className={cn(
        "relative flex flex-col items-center justify-center w-full min-h-[160px] rounded-lg border-2 border-dashed border-input bg-card transition-colors cursor-pointer hover:border-primary/50 hover:bg-muted/30 p-6 text-center",
        className,
      )}
      onDrop={handleDrop}
      onDragOver={(e) => e.preventDefault()}
    >
      <input
        id={inputId}
        type="file"
        accept="video/*"
        className="sr-only"
        onChange={handleFileChange}
      />
      <div className="p-3 bg-muted rounded-full mb-3 text-muted-foreground">
        <UploadCloud className="size-6" />
      </div>
      <p className="text-sm font-medium text-foreground">
        <span className="text-primary font-semibold">Click to upload</span> or
        drag and drop
      </p>
      <p className="text-xs text-muted-foreground mt-1">
        MP4, WebM, MOV, AVI or MKV (max. 5 GB &bull; fast parallel upload)
      </p>
    </label>
  );
}

export default VideoUploader;
