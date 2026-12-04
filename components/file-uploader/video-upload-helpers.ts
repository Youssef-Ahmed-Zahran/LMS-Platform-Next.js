export const MAX_VIDEO_SIZE = 5 * 1024 * 1024 * 1024; // 5 GB
const CONCURRENCY = 8;
const MAX_RETRIES = 3;

export const ALLOWED_VIDEO_TYPES = [
  "video/mp4",
  "video/webm",
  "video/ogg",
  "video/quicktime",
  "video/x-msvideo",
  "video/x-matroska",
];

export function getChunkSize(fileSize: number): number {
  if (fileSize <= 500 * 1024 * 1024) return 5 * 1024 * 1024;
  if (fileSize <= 2 * 1024 * 1024 * 1024) return 10 * 1024 * 1024;
  return 16 * 1024 * 1024;
}

export function formatRemainingDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return "";
  if (seconds < 60) return `${Math.ceil(seconds)}s left`;
  const mins = Math.floor(seconds / 60);
  const secs = Math.ceil(seconds % 60);
  return `${mins}m ${secs}s left`;
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const i = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1,
  );
  const value = bytes / Math.pow(1024, i);
  return `${value.toFixed(i >= 2 ? 2 : 0)} ${units[i]}`;
}

async function uploadPartWithRetry(
  chunk: Blob,
  presignedUrl: string,
  partNumber: number,
  onPartProgress: (loaded: number) => void,
  isCancelled: () => boolean,
  activeXhrs: Set<XMLHttpRequest>,
): Promise<string> {
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    if (isCancelled()) throw new Error("Upload cancelled");

    try {
      return await new Promise<string>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        activeXhrs.add(xhr);
        xhr.open("PUT", presignedUrl, true);

        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) onPartProgress(event.loaded);
        };

        xhr.onload = () => {
          activeXhrs.delete(xhr);
          if (xhr.status >= 200 && xhr.status < 300) {
            const rawEtag = xhr.getResponseHeader("ETag");
            if (!rawEtag) {
              reject(
                new Error(
                  'Missing ETag header in S3 response. Ensure bucket CORS ExposeHeaders includes "ETag".',
                ),
              );
              return;
            }
            resolve(rawEtag);
          } else {
            reject(
              new Error(`Part ${partNumber} failed with status ${xhr.status}`),
            );
          }
        };

        xhr.onerror = () => {
          activeXhrs.delete(xhr);
          reject(new Error(`Network error uploading part ${partNumber}`));
        };

        xhr.onabort = () => {
          activeXhrs.delete(xhr);
          reject(new Error("Upload cancelled"));
        };

        xhr.send(chunk);
      });
    } catch (err) {
      if (isCancelled()) throw err;
      lastError = err instanceof Error ? err : new Error("Part upload failed");
      onPartProgress(0);
      if (attempt < MAX_RETRIES) {
        await new Promise((r) => setTimeout(r, 1000 * attempt));
      }
    }
  }

  throw (
    lastError ??
    new Error(`Part ${partNumber} failed after ${MAX_RETRIES} attempts`)
  );
}

export interface MultipartUploadCallbacks {
  onInit: (upload: { uploadId: string; fileKey: string }) => void;
  onProgress: (stats: {
    loaded: number;
    progress: number;
    speedBps: number;
  }) => void;
  isCancelled: () => boolean;
  activeXhrs: Set<XMLHttpRequest>;
}

export async function uploadMultipartVideo(
  file: File,
  callbacks: MultipartUploadCallbacks,
): Promise<{ fileKey: string; url?: string }> {
  const { onInit, onProgress, isCancelled, activeXhrs } = callbacks;
  const uploadStart = Date.now();

  const initRes = await fetch("/api/s3/multipart/init", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fileName: file.name,
      contentType: file.type || "video/mp4",
      size: file.size,
    }),
  });

  const initData = (await initRes.json()) as {
    uploadId?: string;
    fileKey?: string;
    error?: string;
  };
  if (!initRes.ok || !initData.uploadId || !initData.fileKey) {
    throw new Error(initData.error || "Failed to initialize video upload");
  }

  const { uploadId, fileKey } = initData;
  onInit({ uploadId, fileKey });

  const chunkSize = getChunkSize(file.size);
  const totalParts = Math.max(1, Math.ceil(file.size / chunkSize));
  const allPartNumbers = Array.from({ length: totalParts }, (_, i) => i + 1);
  const presignedParts: { partNumber: number; presignedUrl: string }[] = [];

  for (let i = 0; i < allPartNumbers.length; i += 500) {
    if (isCancelled()) throw new Error("Upload cancelled");
    const batch = allPartNumbers.slice(i, i + 500);
    const partsRes = await fetch("/api/s3/multipart/parts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fileKey, uploadId, partNumbers: batch }),
    });
    const partsData = (await partsRes.json()) as {
      parts?: { partNumber: number; presignedUrl: string }[];
      error?: string;
    };
    if (!partsRes.ok || !partsData.parts) {
      throw new Error(partsData.error || "Failed to get part upload URLs");
    }
    presignedParts.push(...partsData.parts);
  }

  const partProgress = new Array<number>(totalParts).fill(0);
  const completedParts: { PartNumber: number; ETag: string }[] = [];
  let nextIndex = 0;

  const emitProgress = () => {
    const loaded = partProgress.reduce((sum, bytes) => sum + bytes, 0);
    const elapsedSec = Math.max(0.2, (Date.now() - uploadStart) / 1000);
    onProgress({
      loaded,
      speedBps: loaded / elapsedSec,
      progress: Math.min(99, Math.round((loaded / file.size) * 100)),
    });
  };

  const runWorker = async () => {
    while (nextIndex < presignedParts.length) {
      if (isCancelled()) return;
      const current = presignedParts[nextIndex++];
      const start = (current.partNumber - 1) * chunkSize;
      const end = Math.min(start + chunkSize, file.size);
      const chunk = file.slice(start, end);

      const eTag = await uploadPartWithRetry(
        chunk,
        current.presignedUrl,
        current.partNumber,
        (loaded) => {
          partProgress[current.partNumber - 1] = loaded;
          emitProgress();
        },
        isCancelled,
        activeXhrs,
      );

      partProgress[current.partNumber - 1] = chunk.size;
      emitProgress();
      completedParts.push({ PartNumber: current.partNumber, ETag: eTag });
    }
  };

  await Promise.all(
    Array.from({ length: Math.min(CONCURRENCY, presignedParts.length) }, () =>
      runWorker(),
    ),
  );

  if (isCancelled()) throw new Error("Upload cancelled");

  const completeRes = await fetch("/api/s3/multipart/complete", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fileKey, uploadId, parts: completedParts }),
  });

  const completeData = (await completeRes.json()) as {
    fileKey?: string;
    url?: string;
    error?: string;
  };
  if (!completeRes.ok || !completeData.fileKey) {
    throw new Error(completeData.error || "Failed to finalize video upload");
  }

  return { fileKey: completeData.fileKey, url: completeData.url };
}
