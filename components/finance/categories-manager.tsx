"use client"

import * as React from "react"
import { toast } from "sonner"
import CategoryDialog from "./category-dialog"
import CategoriesTable from "./categories-table"
import type {
  Category,
  CategoryGroupOption,
  CategoryUpsertValues,
} from "@/lib/types/finance"

type CategoriesManagerProps = {
  initialCategories: Category[]
  groups?: CategoryGroupOption[]
}

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080"

export default function CategoriesManager({
  initialCategories,
  groups = [],
}: CategoriesManagerProps) {
  const [categories, setCategories] = React.useState<Category[]>(initialCategories)
  const [editingCategory, setEditingCategory] = React.useState<Category | null>(null)
  const [dialogOpen, setDialogOpen] = React.useState(false)
  const [loading, setLoading] = React.useState(false)

  function handleEdit(category: Category) {
    setEditingCategory(category)
    setDialogOpen(true)
  }

  async function handleDelete(id: number) {
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null
      const res = await fetch(`${API_URL}/api/categories/${id}`, {
        method: "DELETE",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      })

      if (!res.ok) throw new Error("Delete failed")

      setCategories((prev) => prev.filter((c) => c.id !== id))
      toast.success("Category deleted")
    } catch (error) {
      console.error(error)
      toast.error("Failed to delete category")
      throw error
    }
  }

  async function handleSave(values: CategoryUpsertValues) {
    setLoading(true)
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null
      const headers = {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
      }

      if (editingCategory) {
        // UPDATE
        const res = await fetch(`${API_URL}/api/categories/${editingCategory.id}`, {
          method: "PUT",
          headers,
          body: JSON.stringify(values),
        })

        if (!res.ok) throw new Error("Update failed")

        const updated = await res.json()
        setCategories((prev) =>
          prev.map((c) => (c.id === editingCategory.id ? updated : c))
        )
        toast.success("Category updated")
      } else {
        // CREATE
        const res = await fetch(`${API_URL}/api/categories`, {
          method: "POST",
          headers,
          body: JSON.stringify(values),
        })

        if (!res.ok) throw new Error("Create failed")

        const created = await res.json()
        setCategories((prev) => [...prev, created])
        toast.success("Category created")
      }

      setEditingCategory(null)
      setDialogOpen(false)
    } catch (error) {
      console.error(error)
      toast.error(editingCategory ? "Failed to update category" : "Failed to create category")
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <CategoriesTable
        categories={categories}
        onEdit={handleEdit}
        onDelete={handleDelete}
        loading={loading}
      />
      <CategoryDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        initialValues={
          editingCategory
            ? {
                name: editingCategory.name,
                type: editingCategory.type,
                color: editingCategory.color ?? "",
                icon: editingCategory.icon ?? "",
                status: editingCategory.status,
                groupId: editingCategory.groupId,
              }
            : undefined
        }
        onSave={handleSave}
        groups={groups}
        loading={loading}
      />
    </>
  )
}
