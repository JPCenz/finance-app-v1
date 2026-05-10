"use client"

import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm, type SubmitHandler } from "react-hook-form"
import * as z from "zod"

import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import type { CategoryGroupFormValues, CategoryGroupRequest } from "@/lib/types/finance"

const formSchema = z.object({
  name: z.string().trim().min(1, "Group name is required."),
  description: z.string().trim().default(""),
  color: z
    .string()
    .trim()
    .regex(/^$|^#([A-Fa-f0-9]{3}|[A-Fa-f0-9]{6})$/, "Use a valid hex color like #f97316.")
    .default(""),
  iconName: z.string().trim().default(""),
  sortOrder: z.preprocess(
    (value) => {
      if (value === "" || value === undefined || value === null) {
        return undefined
      }

      return Number(value)
    },
    z.number().int().nonnegative().optional()
  ),
})

type FormInputValues = z.input<typeof formSchema>
type FormValues = z.output<typeof formSchema>

type CategoryGroupEditFormProps = {
  initialValues: Partial<CategoryGroupFormValues>
  onSubmit: (values: CategoryGroupRequest) => Promise<void>
  disabled?: boolean
}

export function CategoryGroupEditForm({
  initialValues,
  onSubmit,
  disabled = false,
}: CategoryGroupEditFormProps) {
  const form = useForm<FormInputValues, unknown, FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      description: "",
      color: "",
      iconName: "",
      sortOrder: undefined,
      ...initialValues,
    },
  })

  const isSubmitting = disabled || form.formState.isSubmitting

  const handleSubmit: SubmitHandler<FormValues> = async (data) => {
    await onSubmit({
      name: data.name,
      description: data.description.trim() || undefined,
      color: data.color.trim() || undefined,
      iconName: data.iconName.trim() || undefined,
      sortOrder: data.sortOrder,
    })
  }

  return (
    <form
      id="category-group-edit-form"
      onSubmit={form.handleSubmit(handleSubmit)}
      className="space-y-5"
    >
      <FieldGroup>
        <Controller
          name="name"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldContent>
                <FieldLabel htmlFor="category-group-edit-name">Name</FieldLabel>
                <FieldDescription>Human-friendly label for the group.</FieldDescription>
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </FieldContent>
              <Input
                id="category-group-edit-name"
                placeholder="Housing"
                {...field}
                disabled={isSubmitting}
                aria-invalid={fieldState.invalid}
              />
            </Field>
          )}
        />

        <Controller
          name="description"
          control={form.control}
          render={({ field }) => (
            <Field>
              <FieldLabel htmlFor="category-group-edit-description">Description</FieldLabel>
              <Input
                id="category-group-edit-description"
                placeholder="Expenses related to the home"
                {...field}
                disabled={isSubmitting}
              />
              <FieldDescription>Optional description for the group.</FieldDescription>
            </Field>
          )}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Controller
            name="color"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="category-group-edit-color">Color</FieldLabel>
                <Input
                  id="category-group-edit-color"
                  placeholder="#f97316"
                  {...field}
                  disabled={isSubmitting}
                  aria-invalid={fieldState.invalid}
                />
                <FieldDescription>Optional hex color for chips and charts.</FieldDescription>
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          <Controller
            name="iconName"
            control={form.control}
            render={({ field }) => (
              <Field>
                <FieldLabel htmlFor="category-group-edit-icon">Icon</FieldLabel>
                <Input
                  id="category-group-edit-icon"
                  placeholder="home"
                  {...field}
                  disabled={isSubmitting}
                />
                <FieldDescription>Optional icon name used by the UI.</FieldDescription>
              </Field>
            )}
          />
        </div>

        <Controller
          name="sortOrder"
          control={form.control}
          render={({ field }) => (
            <Field>
              <FieldLabel htmlFor="category-group-edit-sort-order">Sort order</FieldLabel>
              <Input
                id="category-group-edit-sort-order"
                type="number"
                min={0}
                placeholder="1"
                value={typeof field.value === "number" ? field.value : ""}
                onChange={(event) =>
                  field.onChange(event.target.value === "" ? undefined : Number(event.target.value))
                }
                disabled={isSubmitting}
              />
              <FieldDescription>Optional ordering value for lists.</FieldDescription>
            </Field>
          )}
        />
      </FieldGroup>
    </form>
  )
}
