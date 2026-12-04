"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LessonSchema, type LessonSchemaType } from "@/schemas";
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
import { Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { createLesson } from "@/app/admin/courses/[courseId]/action";
import type { Lesson } from "./LessonItem";

interface AddLessonDialogProps {
  courseId: string;
  chapterId: string;
  chapterTitle: string;
  nextPosition: number;
  onCreated: (lesson: Lesson) => void;
}

export function AddLessonDialog({
  courseId,
  chapterId,
  chapterTitle,
  nextPosition,
  onCreated,
}: AddLessonDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<LessonSchemaType>({
    resolver: zodResolver(LessonSchema),
    defaultValues: { title: "" },
  });

  const handleCreateLesson = (data: LessonSchemaType) => {
    const trimmed = data.title.trim();
    startTransition(async () => {
      const res = await createLesson(courseId, chapterId, trimmed);
      if (res.status === "success") {
        toast.success(res.message);
        onCreated({
          id: res.data.id,
          title: trimmed,
          description: null,
          thumbnailKey: null,
          thumbnailUrl: null,
          videoKey: null,
          position: nextPosition,
        });
        reset();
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
        if (!open) reset();
      }}
    >
      <DialogTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-full border-dashed gap-1.5 text-xs h-8"
          >
            <Plus className="size-3.5" />
            Add Lesson
          </Button>
        }
      />
      <DialogContent>
        <form onSubmit={handleSubmit(handleCreateLesson)} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Add New Lesson</DialogTitle>
            <DialogDescription>
              Add a new lesson to chapter &quot;{chapterTitle}&quot;.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            <Label htmlFor={`lesson-title-${chapterId}`}>Lesson Title</Label>
            <Input
              id={`lesson-title-${chapterId}`}
              placeholder="e.g. Installing Dependencies"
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
                reset();
              }}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin mr-2" />
                  Creating...
                </>
              ) : (
                "Create Lesson"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
