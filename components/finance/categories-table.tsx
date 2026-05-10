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
import { SearchIcon, Trash2Icon } from "lucide-react"
import { useState } from "react"
import type { Category } from "@/lib/types/finance"

type CategoriesTableProps = {
  categories: Category[]
  onEdit: (category: Category) => void
  onDelete: (id: number) => Promise<void>
  loading?: boolean
}

export default function CategoriesTable({
  categories,
  onEdit,
  onDelete,
  loading = false,
}: CategoriesTableProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [deleting, setDeleting] = useState<number | null>(null)

  const filtered = categories.filter((cat) =>
    cat.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  async function handleDelete(id: number) {
    if (!confirm("Are you sure you want to delete this category?")) return

    setDeleting(id)
    try {
      await onDelete(id)
    } finally {
      setDeleting(null)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Categories overview</CardTitle>
        <CardDescription>
          Track usage, status, and manage your categories.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Search categories"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="text-sm text-muted-foreground">
            {filtered.length} of {categories.length}
          </div>
        </div>

        <div className="overflow-hidden rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Color</TableHead>
                <TableHead>Icon</TableHead>
                <TableHead>Transactions</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="py-8 text-center text-muted-foreground">
                    No categories found
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((cat) => (
                  <TableRow key={cat.id}>
                    <TableCell className="font-medium">{cat.name}</TableCell>
                    <TableCell>
                      <Badge
                        variant={cat.type === "Income" ? "secondary" : "outline"}
                      >
                        {cat.type}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {cat.color && (
                        <div className="flex items-center gap-2">
                          <span
                            className="size-3 rounded-full ring-2 ring-border"
                            style={{ backgroundColor: cat.color }}
                          />
                          <span className="text-sm text-muted-foreground">
                            {cat.color}
                          </span>
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {cat.icon || "—"}
                    </TableCell>
                    <TableCell>{cat.transactions ?? "—"}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          cat.status === "Active" ? "default" : "destructive"
                        }
                      >
                        {cat.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onEdit(cat)}
                          disabled={loading || deleting === cat.id}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(cat.id)}
                          disabled={loading || deleting === cat.id}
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
