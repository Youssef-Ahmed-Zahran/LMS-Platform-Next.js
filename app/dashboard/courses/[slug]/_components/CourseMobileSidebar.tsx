"use client";

import { useState } from "react";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { CourseSidebar } from "./CourseSidebar";
import { useCourseWatch } from "./CourseWatchProvider";

export function CourseMobileSidebar() {
  const [open, setOpen] = useState(false);
  const { course } = useCourseWatch();

  return (
    <div className="flex items-center justify-between border-b bg-card/50 px-4 py-3 lg:hidden">
      <div className="min-w-0 pr-3">
        <p className="text-sm font-semibold truncate">{course.title}</p>
      </div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger
          render={
            <Button variant="outline" size="sm" className="shrink-0 gap-1.5" />
          }
        >
          <Menu className="size-4" />
          <span>Curriculum</span>
        </SheetTrigger>

        <SheetContent side="left" className="p-0 w-80 sm:max-w-80">
          <SheetTitle className="sr-only">{course.title} Curriculum</SheetTitle>
          <CourseSidebar onNavigate={() => setOpen(false)} />
        </SheetContent>
      </Sheet>
    </div>
  );
}
