"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { SearchIcon, PencilIcon, PowerIcon, Trash2Icon } from "lucide-react"
import * as React from "react"

import type { CategoryGroup } from "@/lib/types/finance"

type CategoryGroupsTableProps = {
  groups: CategoryGroup[]
  onEdit: (group: CategoryGroup) => void
  onDelete: (id: number) => Promise<void>
  onToggleActive: (group: CategoryGroup) => Promise<void>
  loading?: boolean
}

export default function CategoryGroupsTable({
  groups,
  onEdit,
  onDelete,
  onToggleActive,
  loading = false,
}: CategoryGroupsTableProps) {
  const [searchTerm, setSearchTerm] = React.useState("")
  const [deletingId, setDeletingId] = React.useState<number | null>(null)
  const [togglingId, setTogglingId] = React.useState<number | null>(null)

  const filteredGroups = groups.filter((group) =>
    group.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  async function handleDelete(id: number) {
    if (!confirm("Are you sure you want to delete this group?")) return

    setDeletingId(id)
    try {
      await onDelete(id)
    } finally {
      setDeletingId(null)
    }
  }

  async function handleToggleActive(group: CategoryGroup) {
    setTogglingId(group.id)
    try {
      await onToggleActive(group)
    } finally {
      setTogglingId(null)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Category groups</CardTitle>
        <CardDescription>
          Organize categories into groups and keep them active or inactive.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Search groups"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>
          <div className="text-sm text-muted-foreground">
            {filteredGroups.length} of {groups.length}
          </div>
        </div>

        <div className="overflow-hidden rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Color</TableHead>
                <TableHead>Icon</TableHead>
                <TableHead>Sort order</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredGroups.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="py-8 text-center text-muted-foreground"
                  >
                    No groups found
                  </TableCell>
                </TableRow>
              ) : (
                filteredGroups.map((group) => (
                  <TableRow key={group.id}>
                    <TableCell className="font-medium">{group.name}</TableCell>
                    <TableCell className="max-w-[240px] truncate text-muted-foreground">
                      {group.description || "—"}
                    </TableCell>
                    <TableCell>
                      {group.color ? (
                        <div className="flex items-center gap-2">
                          <span
                            className="size-3 rounded-full ring-2 ring-border"
                            style={{ backgroundColor: group.color }}
                          />
                          <span className="text-sm text-muted-foreground">
                            {group.color}
                          </span>
                        </div>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {group.iconName || "—"}
                    </TableCell>
                    <TableCell>{group.sortOrder ?? "—"}</TableCell>
                    <TableCell>
                      <Badge variant={group.active ? "default" : "secondary"}>
                        {group.active ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onEdit(group)}
                          disabled={loading || deletingId === group.id || togglingId === group.id}
                        >
                          <PencilIcon className="size-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleToggleActive(group)}
                          disabled={loading || deletingId === group.id || togglingId === group.id}
                        >
                          <PowerIcon className="size-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(group.id)}
                          disabled={loading || deletingId === group.id || togglingId === group.id}
                        >
                          <Trash2Icon className="size-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
