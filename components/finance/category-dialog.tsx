"use client"

import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm, type SubmitHandler } from "react-hook-form"
import * as z from "zod"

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
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  CATEGORY_STATUSES,
  CATEGORY_TYPES,
  type CategoryGroupOption,
  type CategoryUpsertValues,
} from "@/lib/types/finance"

const formSchema = z.object({
  name: z.string().trim().min(1, "Category name is required."),
  type: z.enum(CATEGORY_TYPES, {
    error: "Category type is required.",
  }),
  color: z
    .string()
    .trim()
    .regex(/^$|^#([A-Fa-f0-9]{3}|[A-Fa-f0-9]{6})$/, "Use a valid hex color like #f97316."),
  icon: z.string().trim(),
  status: z.enum(CATEGORY_STATUSES, {
    error: "Status is required.",
  }),
  groupId: z.number().optional(),
})

type FormValues = CategoryUpsertValues

type CategoryDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialValues?: Partial<CategoryUpsertValues> | null
  onSave: (values: CategoryUpsertValues) => Promise<void>
  groups?: CategoryGroupOption[]
  loading?: boolean
}

export default function CategoryDialog({
  open,
  onOpenChange,
  initialValues,
  onSave,
  groups = [],
  loading = false,
}: CategoryDialogProps) {
  const isEditMode = !!initialValues?.name
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      type: "Expense",
      color: "",
      icon: "",
      status: "Active",
      ...initialValues,
    },
  })

  React.useEffect(() => {
    if (open) {
      form.reset({
        name: "",
        type: "Expense",
        color: "",
        icon: "",
        status: "Active",
        ...initialValues,
      })
    }
  }, [open, initialValues, form])

  const disabled = loading || form.formState.isSubmitting

  const handleSubmit: SubmitHandler<FormValues> = async (data) => {
    await onSave(data)
    onOpenChange(false)
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>
            {isEditMode ? "Edit category" : "Create category"}
          </DrawerTitle>
          <DrawerDescription>
            {isEditMode
              ? "Update the category details and save."
              : "Add a new category to organize your transactions."}
          </DrawerDescription>
        </DrawerHeader>

        <form
          id="category-drawer-form"
          onSubmit={form.handleSubmit(handleSubmit)}
          className="space-y-5 px-4"
        >
          <FieldGroup>
            <Controller
              name="name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldContent>
                    <FieldLabel htmlFor="dialog-category-name">Name</FieldLabel>
                    <FieldDescription>
                      Short, clear label for transactions.
                    </FieldDescription>
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </FieldContent>
                  <Input
                    id="dialog-category-name"
                    placeholder="Groceries"
                    {...field}
                    disabled={disabled}
                    aria-invalid={fieldState.invalid}
                  />
                </Field>
              )}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <Controller
                name="type"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field orientation="responsive" data-invalid={fieldState.invalid}>
                    <FieldContent>
                      <FieldLabel htmlFor="dialog-category-type">Type</FieldLabel>
                      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </FieldContent>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger id="dialog-category-type" aria-invalid={fieldState.invalid}>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORY_TYPES.map((type) => (
                          <SelectItem key={type} value={type}>
                            {type}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>
                )}
              />

              <Controller
                name="status"
                control={form.control}
                render={({ field }) => (
                  <Field>
                    <FieldLabel htmlFor="dialog-category-status">Status</FieldLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger id="dialog-category-status">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Active">Active</SelectItem>
                        <SelectItem value="Inactive">Inactive</SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>
                )}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Controller
                name="color"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="dialog-category-color">Color</FieldLabel>
                    <Input
                      id="dialog-category-color"
                      placeholder="#f97316"
                      {...field}
                      disabled={disabled}
                      aria-invalid={fieldState.invalid}
                    />
                    <FieldDescription className="text-xs">
                      Optional hex color
                    </FieldDescription>
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

              <Controller
                name="icon"
                control={form.control}
                render={({ field }) => (
                  <Field>
                    <FieldLabel htmlFor="dialog-category-icon">Icon</FieldLabel>
                    <Input
                      id="dialog-category-icon"
                      placeholder="Shopping bag"
                      {...field}
                      disabled={disabled}
                    />
                    <FieldDescription className="text-xs">
                      Icon name (for reference)
                    </FieldDescription>
                  </Field>
                )}
              />
            </div>

            {groups.length > 0 && (
              <Controller
                name="groupId"
                control={form.control}
                render={({ field }) => (
                  <Field>
                    <FieldLabel htmlFor="dialog-category-group">Group</FieldLabel>
                    <Select
                      value={field.value ? String(field.value) : "none"}
                      onValueChange={(v) =>
                        field.onChange(v === "none" ? undefined : Number(v))
                      }
                    >
                      <SelectTrigger id="dialog-category-group">
                        <SelectValue placeholder="No group" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">No group</SelectItem>
                        {groups.map((g) => (
                          <SelectItem key={g.id} value={String(g.id)}>
                            {g.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FieldDescription className="text-xs">
                      Optionally assign to a group
                    </FieldDescription>
                  </Field>
                )}
              />
            )}
          </FieldGroup>
        </form>

        <DrawerFooter>
          <DrawerClose asChild>
            <Button
              type="button"
              variant="outline"
              disabled={disabled}
            >
              Cancel
            </Button>
          </DrawerClose>
          <Button type="submit" form="category-drawer-form" disabled={disabled}>
            {disabled ? "Saving..." : isEditMode ? "Update" : "Create"}
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
