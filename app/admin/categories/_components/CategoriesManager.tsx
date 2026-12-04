"use client";

import { useState, useTransition } from "react";
import { Loader2, Plus, Tag, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  createCategory,
  deleteCategory,
} from "@/app/admin/categories/actions";
import type { AdminCategoryItem } from "@/app/data/course/get-categories";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface CategoriesManagerProps {
  initialCategories: AdminCategoryItem[];
}

export function CategoriesManager({
  initialCategories,
}: CategoriesManagerProps) {
  const [categories, setCategories] =
    useState<AdminCategoryItem[]>(initialCategories);
  const [name, setName] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isCreating, startCreate] = useTransition();
  const [isDeleting, startDelete] = useTransition();

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      toast.error("Category name must be at least 2 characters.");
      return;
    }

    startCreate(async () => {
      const res = await createCategory(trimmed);
      if (res.status === "success") {
        setCategories((prev) =>
          [
            ...prev,
            {
              ...res.data,
              courseCount: 0,
              createdAt: new Date(),
            },
          ].sort((a, b) => a.name.localeCompare(b.name))
        );
        setName("");
        toast.success(res.message);
      } else {
        toast.error(res.message);
      }
    });
  };

  const handleDelete = (category: AdminCategoryItem) => {
    setDeletingId(category.id);
    startDelete(async () => {
      const res = await deleteCategory(category.id);
      if (res.status === "success") {
        setCategories((prev) => prev.filter((c) => c.id !== category.id));
        toast.success(res.message);
      } else {
        toast.error(res.message);
      }
      setDeletingId(null);
    });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[360px_1fr] items-start">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="size-4 text-primary" />
            Add Category
          </CardTitle>
          <CardDescription>
            Create a new category for organizing and filtering courses.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="category-name">Category Name</Label>
              <Input
                id="category-name"
                placeholder="e.g. Cloud & DevOps"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={isCreating}
              />
            </div>
            <Button
              type="submit"
              disabled={isCreating || name.trim().length < 2}
              className="w-full"
            >
              {isCreating ? (
                <>
                  <Loader2 className="size-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Plus className="size-4 mr-2" />
                  Create Category
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>All Categories ({categories.length})</CardTitle>
          <CardDescription>
            Categories currently available in course forms and public/student
            filters.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {categories.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center gap-2 text-muted-foreground">
              <Tag className="size-8 opacity-60" />
              <p className="text-sm">No categories yet. Add one to start.</p>
            </div>
          ) : (
            <div className="divide-y divide-border/70 rounded-xl border border-border/80">
              {categories.map((cat) => {
                const isRowDeleting = isDeleting && deletingId === cat.id;
                return (
                  <div
                    key={cat.id}
                    className="flex items-center justify-between gap-4 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-sm truncate">{cat.name}</p>
                      <p className="text-xs font-mono text-muted-foreground truncate">
                        /{cat.slug}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <Badge variant="secondary" className="font-mono text-xs">
                        {cat.courseCount}{" "}
                        {cat.courseCount === 1 ? "course" : "courses"}
                      </Badge>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        disabled={isRowDeleting || cat.courseCount > 0}
                        title={
                          cat.courseCount > 0
                            ? "Cannot delete a category with courses"
                            : `Delete ${cat.name}`
                        }
                        onClick={() => handleDelete(cat)}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        {isRowDeleting ? (
                          <Loader2 className="size-4 animate-spin" />
                        ) : (
                          <Trash2 className="size-4" />
                        )}
                        <span className="sr-only">Delete {cat.name}</span>
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
