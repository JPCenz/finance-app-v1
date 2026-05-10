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
import type { CategoryGroupRequest } from "@/lib/types/finance"

const formSchema = z.object({
  name: z.string().trim().min(1, "Group name is required."),
  description: z.string().trim().default(""),
  color: z
    .string()
    .trim()
    .regex(/^$|^#([A-Fa-f0-9]{3}|[A-Fa-f0-9]{6})$/, "Use a valid hex color like #f97316.")
    .default(""),
  iconName: z.string().trim().default(""),
})

type FormInputValues = z.input<typeof formSchema>
type FormValues = z.output<typeof formSchema>

type CategoryGroupCreateFormProps = {
  onSubmit: (values: CategoryGroupRequest) => Promise<void>
  disabled?: boolean
}

export function CategoryGroupCreateForm({
  onSubmit,
  disabled = false,
}: CategoryGroupCreateFormProps) {
  const form = useForm<FormInputValues, unknown, FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      description: "",
      color: "",
      iconName: "",
    },
  })

  const isSubmitting = disabled || form.formState.isSubmitting

  const handleSubmit: SubmitHandler<FormValues> = async (data) => {
    await onSubmit({
      name: data.name,
      description: data.description.trim() || undefined,
      color: data.color.trim() || undefined,
      iconName: data.iconName.trim() || undefined,
    })
  }

  return (
    <form
      id="category-group-create-form"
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
                <FieldLabel htmlFor="category-group-create-name">Name</FieldLabel>
                <FieldDescription>Human-friendly label for the group.</FieldDescription>
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </FieldContent>
              <Input
                id="category-group-create-name"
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
              <FieldLabel htmlFor="category-group-create-description">Description</FieldLabel>
              <Input
                id="category-group-create-description"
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
                <FieldLabel htmlFor="category-group-create-color">Color</FieldLabel>
                <Input
                  id="category-group-create-color"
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
                <FieldLabel htmlFor="category-group-create-icon">Icon</FieldLabel>
                <Input
                  id="category-group-create-icon"
                  placeholder="home"
                  {...field}
                  disabled={isSubmitting}
                />
                <FieldDescription>Optional icon name used by the UI.</FieldDescription>
              </Field>
            )}
          />
        </div>
      </FieldGroup>
    </form>
  )
}
