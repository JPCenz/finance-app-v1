"use client"

import * as React from "react"
import { toast } from "sonner"

import CategoryGroupDialog from "./category-group-dialog"
import CategoryGroupsTable from "./category-groups-table"
import type {
  CategoryGroup,
  CategoryGroupFormValues,
  CategoryGroupRequest,
} from "@/lib/types/finance"

export type CategoryGroupsManagerRef = {
  openCreateDialog: () => void
}

type CategoryGroupsManagerProps = {
  initialGroups: CategoryGroup[]
}

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080"

const CategoryGroupsManager = React.forwardRef<CategoryGroupsManagerRef, CategoryGroupsManagerProps>(
  function CategoryGroupsManager({ initialGroups }, ref) {
  const [groups, setGroups] = React.useState<CategoryGroup[]>(initialGroups)
  const [editingGroup, setEditingGroup] = React.useState<CategoryGroup | null>(null)
  const [dialogOpen, setDialogOpen] = React.useState(false)
  const [loading, setLoading] = React.useState(false)

  React.useImperativeHandle(ref, () => ({
    openCreateDialog: () => {
      setEditingGroup(null)
      setDialogOpen(true)
    },
  }), [])

  function handleEdit(group: CategoryGroup) {
    setEditingGroup(group)
    setDialogOpen(true)
  }

  function handleCreateNew() {
    setEditingGroup(null)
    setDialogOpen(true)
  }

  async function handleDelete(id: number) {
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null
      const res = await fetch(`${API_URL}/api/category-groups/${id}`, {
        method: "DELETE",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      })

      if (!res.ok) throw new Error("Delete failed")

      setGroups((current) => current.filter((group) => group.id !== id))
      toast.success("Group deleted")
    } catch (error) {
      console.error(error)
      toast.error("Failed to delete group")
      throw error
    }
  }

  async function handleToggleActive(group: CategoryGroup) {
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null
      const res = await fetch(
        `${API_URL}/api/category-groups/${group.id}/toggle-active?active=${!group.active}`,
        {
          method: "PATCH",
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        }
      )

      if (!res.ok) throw new Error("Toggle failed")

      setGroups((current) =>
        current.map((item) =>
          item.id === group.id ? { ...item, active: !item.active } : item
        )
      )
      toast.success(group.active ? "Group deactivated" : "Group activated")
    } catch (error) {
      console.error(error)
      toast.error("Failed to update group status")
      throw error
    }
  }

  async function handleSave(values: CategoryGroupRequest) {
    setLoading(true)
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null
      const headers = {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
      }

      if (editingGroup) {
        const res = await fetch(`${API_URL}/api/category-groups/${editingGroup.id}`, {
          method: "PUT",
          headers,
          body: JSON.stringify(values),
        })

        if (!res.ok) throw new Error("Update failed")

        const updated = await res.json()
        setGroups((current) =>
          current.map((group) => (group.id === editingGroup.id ? updated : group))
        )
        toast.success("Group updated")
      } else {
        const res = await fetch(`${API_URL}/api/category-groups`, {
          method: "POST",
          headers,
          body: JSON.stringify(values),
        })

        if (!res.ok) throw new Error("Create failed")

        const created = await res.json()
        setGroups((current) => [...current, created])
        toast.success("Group created")
      }

      setEditingGroup(null)
      setDialogOpen(false)
    } catch (error) {
      console.error(error)
      toast.error(editingGroup ? "Failed to update group" : "Failed to create group")
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <CategoryGroupsTable
        groups={groups}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onToggleActive={handleToggleActive}
        loading={loading}
      />

      <CategoryGroupDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        initialValues={
          editingGroup
            ? {
                name: editingGroup.name,
                description: editingGroup.description ?? "",
                color: editingGroup.color ?? "",
                iconName: editingGroup.iconName ?? "",
                sortOrder: editingGroup.sortOrder ?? undefined,
              }
            : undefined
        }
        onSave={handleSave}
        loading={loading}
      />
    </>
  )
  }
)

CategoryGroupsManager.displayName = "CategoryGroupsManager"

export default CategoryGroupsManager
