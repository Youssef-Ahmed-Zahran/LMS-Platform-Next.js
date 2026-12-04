"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChapterSchema, type ChapterSchemaType } from "@/schemas";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Pencil } from "lucide-react";
import { toast } from "sonner";
import { updateChapter } from "@/app/admin/courses/[courseId]/action";

interface EditChapterDialogProps {
  chapterId: string;
  courseId: string;
  currentTitle: string;
  onUpdated: (title: string) => void;
}

export function EditChapterDialog({
  chapterId,
  courseId,
  currentTitle,
  onUpdated,
}: EditChapterDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<ChapterSchemaType>({
    resolver: zodResolver(ChapterSchema),
    defaultValues: { title: currentTitle },
  });

  const onSubmit = (data: ChapterSchemaType) => {
    const trimmedTitle = data.title.trim();
    if (!trimmedTitle) {
      setError("title", { message: "Chapter title is required" });
      return;
    }

    if (trimmedTitle === currentTitle) {
      setIsOpen(false);
      return;
    }

    startTransition(async () => {
      const res = await updateChapter(courseId, chapterId, trimmedTitle);
      if (res.status === "success") {
        toast.success(res.message);
        onUpdated(res.data.title);
        setIsOpen(false);
      } else {
        toast.error(res.message);
      }
    });
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        setIsOpen(open);
        reset({ title: currentTitle });
      }}
    >
      <DialogTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-7 text-muted-foreground hover:text-primary"
            aria-label={`Edit chapter "${currentTitle}"`}
          >
            <Pencil className="size-3.5" />
          </Button>
        }
      />
      <DialogContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Edit Chapter Name</DialogTitle>
            <DialogDescription>
              Update the title for chapter &quot;{currentTitle}&quot;.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            <Label htmlFor={`edit-chapter-title-${chapterId}`}>
              Chapter Title
            </Label>
            <Input
              id={`edit-chapter-title-${chapterId}`}
              placeholder="e.g. Introduction & Setup"
              disabled={isPending}
              autoFocus
              {...register("title")}
            />
            {errors.title && (
              <p className="text-xs text-destructive">{errors.title.message}</p>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => {
                setIsOpen(false);
                reset({ title: currentTitle });
              }}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin mr-2" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
