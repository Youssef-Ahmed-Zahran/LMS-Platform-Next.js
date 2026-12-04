"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { createCategory } from "@/app/admin/categories/actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface CategorySelectFieldProps {
  value: string;
  onChange: (value: string) => void;
  initialCategories: string[];
  error?: string;
}

/**
 * Shared Category `<Select>` with an inline "+ New" dialog so admins can
 * create a new course category without leaving the Create/Edit Course form.
 */
export function CategorySelectField({
  value,
  onChange,
  initialCategories,
  error,
}: CategorySelectFieldProps) {
  const router = useRouter();
  const [categories, setCategories] = useState<string[]>(() => {
    const set = new Set(initialCategories);
    if (value) set.add(value);
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleCreateCategory = () => {
    const trimmed = newCategoryName.trim();
    if (trimmed.length < 2) {
      toast.error("Category name must be at least 2 characters.");
      return;
    }

    startTransition(async () => {
      const res = await createCategory(trimmed);
      if (res.status === "success") {
        const createdName = res.data.name;
        setCategories((prev) =>
          Array.from(new Set([...prev, createdName])).sort((a, b) =>
            a.localeCompare(b)
          )
        );
        onChange(createdName);
        setNewCategoryName("");
        setDialogOpen(false);
        toast.success(res.message);
        router.refresh();
      } else {
        toast.error(res.message);
      }
    });
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor="category">Category</Label>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                size="xs"
                className="h-6 px-2 text-xs text-primary hover:text-primary"
              />
            }
          >
            <Plus className="size-3.5 mr-1" />
            New Category
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Category</DialogTitle>
              <DialogDescription>
                Create a new category that will be available across all courses
                and filters.
              </DialogDescription>
            </DialogHeader>
            <div className="flex flex-col gap-2">
              <Label htmlFor="new-category-name">Category Name</Label>
              <Input
                id="new-category-name"
                placeholder="e.g. Cloud & DevOps"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleCreateCategory();
                  }
                }}
                disabled={isPending}
                autoFocus
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                disabled={isPending}
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={handleCreateCategory}
                disabled={isPending || newCategoryName.trim().length < 2}
              >
                {isPending ? (
                  <>
                    <Loader2 className="size-4 mr-1.5 animate-spin" />
                    Adding...
                  </>
                ) : (
                  "Add Category"
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Select
        value={value || null}
        onValueChange={(val) => onChange(val ?? "")}
      >
        <SelectTrigger
          id="category"
          className="w-full"
          aria-invalid={!!error}
        >
          <SelectValue placeholder="Select category" />
        </SelectTrigger>
        <SelectContent>
          {categories.map((cat) => (
            <SelectItem key={cat} value={cat}>
              {cat}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
