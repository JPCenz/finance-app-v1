"use client"

import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"
import * as z from "zod"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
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
  CATEGORY_TYPES,
  type CategoryFormValues,
  type CategoryGroupOption,
} from "@/lib/types/finance"

const defaultValues: CategoryFormValues = {
  name: "",
  type: "Expense",
  color: "",
  icon: "",
  description: "",
}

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
  description: z.string().trim(),
  groupId: z.number().optional(),
})

type FormValues = z.infer<typeof formSchema>

export function CategoryForm({
  className,
  title = "Category details",
  description = "Create or update a reusable label for your financial transactions.",
  submitLabel = "Save category",
  cancelLabel = "Reset",
  initialValues,
  loading = false,
  groups,
  onSubmit,
  onCancel,
  ...props
}: Omit<React.ComponentProps<"div">, "onSubmit"> & {
  title?: string
  description?: string
  submitLabel?: string
  cancelLabel?: string
  initialValues?: Partial<CategoryFormValues>
  loading?: boolean
  groups?: CategoryGroupOption[]
  onSubmit: (values: CategoryFormValues) => void | Promise<void>
  onCancel?: () => void
}) {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      ...defaultValues,
      ...initialValues,
    },
  })

  React.useEffect(() => {
    form.reset({
      ...defaultValues,
      ...initialValues,
    })
  }, [form, initialValues])

  const disabled = loading || form.formState.isSubmitting

  async function handleSubmit(data: FormValues) {
    await onSubmit(data)
  }

  function handleReset() {
    form.reset({
    ...defaultValues,
    ...initialValues,
    })
    onCancel?.()
  }

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent>
          <form id="category-form" className="space-y-5" onSubmit={form.handleSubmit(handleSubmit)}>
            <FieldGroup>
              <Controller
                name="name"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldContent>
                      <FieldLabel htmlFor="category-name">Name</FieldLabel>
                      <FieldDescription>
                        Use a short and clear label used in transaction lists.
                      </FieldDescription>
                      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </FieldContent>
                    <Input
                      id="category-name"
                      placeholder="Groceries"
                      {...field}
                      disabled={disabled}
                      aria-invalid={fieldState.invalid}
                    />
                  </Field>
                )}
              />

              <Controller
                name="type"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field orientation="responsive" data-invalid={fieldState.invalid}>
                    <FieldContent>
                      <FieldLabel htmlFor="category-type">Type</FieldLabel>
                      <FieldDescription>
                        Classify the category as Income, Expense, or Transfer.
                      </FieldDescription>
                      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </FieldContent>
                    <Select value={field.value} onValueChange={field.onChange} name={field.name}>
                      <SelectTrigger id="category-type" className="min-w-[120px]" aria-invalid={fieldState.invalid}>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent position="item-aligned">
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
                name="groupId"
                control={form.control}
                render={({ field }) => (
                  <Field>
                    <FieldLabel htmlFor="category-group">Group</FieldLabel>
                    <FieldDescription>Optionally assign this category to a group.</FieldDescription>
                    <Select
                      value={field.value ? String(field.value) : ""}
                      onValueChange={(value) =>
                        field.onChange(value === "none" ? undefined : Number(value))
                      }
                      name={field.name}
                    >
                      <SelectTrigger id="category-group" className="min-w-[120px]">
                        <SelectValue placeholder="No group" />
                      </SelectTrigger>
                      <SelectContent position="item-aligned">
                        <SelectItem value="none">No group</SelectItem>
                        {groups?.map((group) => (
                          <SelectItem key={group.id} value={String(group.id)}>
                            {group.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>
                )}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <Controller
                  name="color"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="category-color">Color</FieldLabel>
                      <Input
                        id="category-color"
                        placeholder="#f97316"
                        {...field}
                        disabled={disabled}
                        aria-invalid={fieldState.invalid}
                      />
                      <FieldDescription>
                        Optional hex color used in chips and charts.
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
                      <FieldLabel htmlFor="category-icon">Icon</FieldLabel>
                      <Input
                        id="category-icon"
                        placeholder="Shopping bag"
                        {...field}
                        disabled={disabled}
                      />
                      <FieldDescription>
                        A readable name for the icon you will map later.
                      </FieldDescription>
                    </Field>
                  )}
                />
              </div>

              <Controller
                name="description"
                control={form.control}
                render={({ field }) => (
                  <Field>
                    <FieldLabel htmlFor="category-description">Description</FieldLabel>
                    <Input
                      id="category-description"
                      placeholder="Used for everyday purchases"
                      {...field}
                      disabled={disabled}
                    />
                    <FieldDescription>
                      Add a short note to help identify the category.
                    </FieldDescription>
                  </Field>
                )}
              />
            </FieldGroup>
          </form>
        </CardContent>
        <CardFooter>
          <Field orientation="horizontal">
            <Button
              type="button"
              variant="outline"
              onClick={handleReset}
              disabled={disabled}
            >
              {cancelLabel}
            </Button>
            <Button type="submit" form="category-form" disabled={disabled}>
              {disabled ? "Saving..." : submitLabel}
            </Button>
          </Field>
        </CardFooter>
      </Card>
    </div>
  )
}
