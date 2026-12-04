import { z } from "zod";

export const MAX_IMAGE_UPLOAD_SIZE = 10 * 1024 * 1024; // 10 MB
export const MAX_VIDEO_UPLOAD_SIZE = 5 * 1024 * 1024 * 1024; // 5 GB

export const s3PresignedImageSchema = z.object({
  fileName: z.string().min(1, "File name is required"),
  contentType: z.string().min(1, "Content type is required"),
  size: z
    .number()
    .max(MAX_IMAGE_UPLOAD_SIZE, "File size exceeds the 10 MB limit"),
});

export const s3PresignedVideoSchema = z.object({
  fileName: z.string().min(1, "File name is required"),
  contentType: z.string().min(1, "Content type is required"),
  size: z
    .number()
    .max(MAX_VIDEO_UPLOAD_SIZE, "File size exceeds the 5 GB limit"),
});

export const s3MultipartInitSchema = z.object({
  fileName: z.string().min(1, "File name is required"),
  contentType: z.string().min(1, "Content type is required"),
  size: z
    .number()
    .positive()
    .max(MAX_VIDEO_UPLOAD_SIZE, "File size exceeds the 5 GB limit"),
});

export const s3MultipartPartsSchema = z.object({
  fileKey: z.string().min(1, "File key is required"),
  uploadId: z.string().min(1, "Upload ID is required"),
  partNumbers: z
    .array(z.number().int().min(1).max(10000))
    .min(1)
    .max(500, "Maximum 500 parts per request"),
});

export const s3MultipartCompleteSchema = z.object({
  fileKey: z.string().min(1, "File key is required"),
  uploadId: z.string().min(1, "Upload ID is required"),
  parts: z
    .array(
      z.object({
        PartNumber: z.number().int().min(1),
        ETag: z.string().min(1),
      }),
    )
    .min(1, "At least one part is required"),
});

export const s3MultipartAbortSchema = z.object({
  fileKey: z.string().min(1, "File key is required"),
  uploadId: z.string().min(1, "Upload ID is required"),
});

export const s3DeleteRequestSchema = z.object({
  key: z.string().min(1, "File key is required"),
});
