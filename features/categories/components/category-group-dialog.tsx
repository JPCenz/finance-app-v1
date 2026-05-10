"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import { CategoryGroupCreateForm } from "./category-group-create-form"
import { CategoryGroupEditForm } from "./category-group-edit-form"
import type {
  CategoryGroupFormValues,
  CategoryGroupRequest,
} from "@/lib/types/finance"

type CategoryGroupDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialValues?: Partial<CategoryGroupFormValues> | null
  onSave: (values: CategoryGroupRequest) => Promise<void>
  loading?: boolean
}

export default function CategoryGroupDialog({
  open,
  onOpenChange,
  initialValues,
  onSave,
  loading = false,
}: CategoryGroupDialogProps) {
  const isEditMode = !!initialValues?.name

  const handleSubmit = async (values: CategoryGroupRequest) => {
    await onSave(values)
    onOpenChange(false)
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>
            {isEditMode ? "Edit category group" : "Create category group"}
          </DrawerTitle>
          <DrawerDescription>
            {isEditMode
              ? "Update the group details and save."
              : "Add a new group to organize your categories."}
          </DrawerDescription>
        </DrawerHeader>

        <div className="px-4">
          {isEditMode ? (
            <CategoryGroupEditForm
              initialValues={initialValues || {}}
              onSubmit={handleSubmit}
              disabled={loading}
            />
          ) : (
            <CategoryGroupCreateForm
              onSubmit={handleSubmit}
              disabled={loading}
            />
          )}
        </div>

        <DrawerFooter>
          <DrawerClose asChild>
            <Button type="button" variant="outline" disabled={loading}>
              Cancel
            </Button>
          </DrawerClose>
          <Button
            type="submit"
            form={isEditMode ? "category-group-edit-form" : "category-group-create-form"}
            disabled={loading}
          >
            {loading ? "Saving..." : isEditMode ? "Update" : "Create"}
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
