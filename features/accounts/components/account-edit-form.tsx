"use client"

import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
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
import { ACCOUNT_TYPES, type Account, type AccountFormValues } from "@/features/accounts/types"

const formSchema = z.object({
  name: z.string().trim().min(3, "Account name must be at least 3 characters."),
  description: z.string().trim(),
  type: z.enum(ACCOUNT_TYPES, {
    error: "Account type is required.",
  }),
  currency: z.string().trim().regex(/^[A-Z]{3}$/, "Use a valid 3-letter currency code."),
  balance: z.string().regex(/^\d+(\.\d{1,2})?$/, "Use a valid amount."),
  accountNumber: z.string().trim(),
  accountHolder: z.string().trim(),
})

type FormValues = z.infer<typeof formSchema>

export function AccountEditForm({
  className,
  account,
  loading = false,
  onSubmit,
  onCancel,
  ...props
}: Omit<React.ComponentProps<"div">, "onSubmit"> & {
  account: Account
  loading?: boolean
  onSubmit: (values: AccountFormValues) => void | Promise<void>
  onCancel?: () => void
}) {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: account.name,
      description: account.description ?? "",
      type: account.type,
      currency: account.currency,
      balance: account.balance.toString(),
      accountNumber: account.accountNumber ?? "",
      accountHolder: account.accountHolder ?? "",
    },
  })

  React.useEffect(() => {
    form.reset({
      name: account.name,
      description: account.description ?? "",
      type: account.type,
      currency: account.currency,
      balance: account.balance.toString(),
      accountNumber: account.accountNumber ?? "",
      accountHolder: account.accountHolder ?? "",
    })
  }, [form, account])

  async function handleSubmit(values: FormValues) {
    try {
      await onSubmit({
        ...values,
      })
    } catch (error) {
      console.error(error)
    }
  }

  return (
    <div className={cn("", className)} {...props}>
      <Card>
        <CardHeader>
          <CardTitle>Edit account</CardTitle>
          <CardDescription>Update your account details and settings.</CardDescription>
        </CardHeader>
        <CardContent>
          <form id="account-edit-form" onSubmit={form.handleSubmit(handleSubmit)}>
            <div className="grid gap-4">
              <Field>
                <FieldLabel htmlFor="edit-account-name">Name</FieldLabel>
                <FieldContent>
                  <Input
                    id="edit-account-name"
                    placeholder="e.g., Personal Checking"
                    {...form.register("name")}
                  />
                  <FieldError>{form.formState.errors.name?.message}</FieldError>
                </FieldContent>
              </Field>

              <Field>
                <FieldLabel htmlFor="edit-account-description">Description</FieldLabel>
                <FieldContent>
                  <Input
                    id="edit-account-description"
                    placeholder="e.g., For daily expenses"
                    {...form.register("description")}
                  />
                  <FieldError>{form.formState.errors.description?.message}</FieldError>
                </FieldContent>
              </Field>

              <div className="grid grid-cols-2 gap-4">
                <Field>
                  <FieldLabel htmlFor="edit-account-type">Type</FieldLabel>
                  <FieldContent>
                    <Select value={form.watch("type")} onValueChange={(val) => form.setValue("type", val as any)}>
                      <SelectTrigger id="edit-account-type">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {ACCOUNT_TYPES.map((type) => (
                          <SelectItem key={type} value={type}>
                            {type}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FieldError>{form.formState.errors.type?.message}</FieldError>
                  </FieldContent>
                </Field>

                <Field>
                  <FieldLabel htmlFor="edit-account-currency">Currency</FieldLabel>
                  <FieldContent>
                    <Input
                      id="edit-account-currency"
                      placeholder="USD"
                      maxLength={3}
                      {...form.register("currency")}
                    />
                    <FieldError>{form.formState.errors.currency?.message}</FieldError>
                  </FieldContent>
                </Field>
              </div>

              <Field>
                <FieldLabel htmlFor="edit-account-balance">Balance</FieldLabel>
                <FieldContent>
                  <Input
                    id="edit-account-balance"
                    type="number"
                    placeholder="0.00"
                    step="0.01"
                    min="0"
                    {...form.register("balance")}
                  />
                  <FieldError>{form.formState.errors.balance?.message}</FieldError>
                </FieldContent>
              </Field>

              <Field>
                <FieldLabel htmlFor="edit-account-number">Account Number</FieldLabel>
                <FieldContent>
                  <Input
                    id="edit-account-number"
                    placeholder="e.g., ACC-001"
                    {...form.register("accountNumber")}
                  />
                  <FieldError>{form.formState.errors.accountNumber?.message}</FieldError>
                </FieldContent>
              </Field>

              <Field>
                <FieldLabel htmlFor="edit-account-holder">Account Holder</FieldLabel>
                <FieldContent>
                  <Input
                    id="edit-account-holder"
                    placeholder="e.g., John Doe"
                    {...form.register("accountHolder")}
                  />
                  <FieldError>{form.formState.errors.accountHolder?.message}</FieldError>
                </FieldContent>
              </Field>
            </div>
          </form>
        </CardContent>
        <CardFooter className="justify-between">
          <Button variant="outline" onClick={onCancel} disabled={loading}>
            Cancel
          </Button>
          <Button form="account-edit-form" type="submit" disabled={loading}>
            {loading ? "Saving..." : "Save changes"}
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
