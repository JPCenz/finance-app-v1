"use client"

import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, Controller } from "react-hook-form"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { DrawerClose, DrawerFooter } from "@/components/ui/drawer"
import { type Transaction, type TransactionFormValues } from "@/features/transactions/types"
import { transactionFormSchema, type TransactionFormSchemaValues } from "./transaction-form-schema"
import { Field, FieldContent, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { PAYMENT_METHODS, TRANSACTION_TYPES } from "@/features/transactions/types"

type TransactionEditFormProps = {
  transaction: Transaction
  loading?: boolean
  onSubmit: (values: TransactionFormValues) => void | Promise<void>
}

export function TransactionEditForm({
  transaction,
  loading = false,
  onSubmit,
}: TransactionEditFormProps) {
  const form = useForm<TransactionFormSchemaValues>({
    resolver: zodResolver(transactionFormSchema),
    defaultValues: {
      accountId: transaction.accountId,
      categoryId: transaction.categoryId,
      description: transaction.description,
      amount: transaction.amount,
      transactionType: transaction.transactionType,
      paymentMethod: transaction.paymentMethod,
      transactionDate: transaction.transactionDate,
      notes: transaction.notes ?? "",
      receiptUrl: transaction.receiptUrl ?? "",
      cardLastFourDigits: transaction.cardLastFourDigits ?? "",
      tags: transaction.tags ?? "",
    },
  })

  React.useEffect(() => {
    form.reset({
      accountId: transaction.accountId,
      categoryId: transaction.categoryId,
      description: transaction.description,
      amount: transaction.amount,
      transactionType: transaction.transactionType,
      paymentMethod: transaction.paymentMethod,
      transactionDate: transaction.transactionDate,
      notes: transaction.notes ?? "",
      receiptUrl: transaction.receiptUrl ?? "",
      cardLastFourDigits: transaction.cardLastFourDigits ?? "",
      tags: transaction.tags ?? "",
    })
  }, [form, transaction])

  async function handleSubmit(values: TransactionFormSchemaValues) {
    try {
      await onSubmit(values)
    } catch (error) {
      console.error(error)
    }
  }

  return (
    <div className="flex min-h-0 flex-col">
      <div className="no-scrollbar flex-1 min-h-0 overflow-y-auto">
        <Card className="border-0 shadow-none">
          <CardHeader>
            <CardTitle>Edit transaction</CardTitle>
            <CardDescription>Update the selected transaction and save the changes.</CardDescription>
          </CardHeader>
          <CardContent>
            <form id="transaction-edit-form" onSubmit={form.handleSubmit(handleSubmit)}>
              <input type="hidden" defaultValue={transaction.accountId} {...form.register("accountId", { valueAsNumber: true })} />

            <div className="grid grid-cols-2 gap-4">
              <Field>
                <FieldLabel htmlFor="transaction-category-id">Category ID</FieldLabel>
                <FieldContent>
                  <Input id="transaction-category-id" type="number" min="1" placeholder="1" {...form.register("categoryId", { valueAsNumber: true })} />
                  <FieldError>{form.formState.errors.categoryId?.message}</FieldError>
                </FieldContent>
              </Field>

              <Field>
                <FieldLabel htmlFor="transaction-date">Date</FieldLabel>
                <FieldContent>
                  <Controller
                    control={form.control}
                    name="transactionDate"
                    render={({ field }) => (
                      <Input id="transaction-date" type="date" {...field} />
                    )}
                  />
                  <FieldError>{form.formState.errors.transactionDate?.message}</FieldError>
                </FieldContent>
              </Field>
            </div>

            <Field>
              <FieldLabel htmlFor="transaction-description">Description</FieldLabel>
              <FieldContent>
                <Input id="transaction-description" placeholder="e.g., Supermarket purchase" {...form.register("description")} />
                <FieldError>{form.formState.errors.description?.message}</FieldError>
              </FieldContent>
            </Field>

            <div className="grid grid-cols-2 gap-4">
              <Field>
                <FieldLabel htmlFor="transaction-amount">Amount</FieldLabel>
                <FieldContent>
                  <Controller
                    control={form.control}
                    name="amount"
                    render={({ field }) => (
                      <Input id="transaction-amount" type="number" min="0.01" step="0.01" placeholder="0.00" value={field.value as any} onChange={(e) => field.onChange(e.target.value === "" ? "" : parseFloat(e.target.value))} />
                    )}
                  />
                  <FieldError>{form.formState.errors.amount?.message}</FieldError>
                </FieldContent>
              </Field>

              <Field>
                <FieldLabel htmlFor="transaction-type">Type</FieldLabel>
                <FieldContent>
                  <Controller
                    control={form.control}
                    name="transactionType"
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={(val) => field.onChange(val)}>
                        <SelectTrigger id="transaction-type">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {TRANSACTION_TYPES.map((type) => (
                            <SelectItem key={type} value={type}>
                              {type}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  <FieldError>{form.formState.errors.transactionType?.message}</FieldError>
                </FieldContent>
              </Field>
            </div>

            <Field>
              <FieldLabel htmlFor="transaction-payment-method">Payment method</FieldLabel>
              <FieldContent>
                <Controller
                  control={form.control}
                  name="paymentMethod"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={(val) => field.onChange(val)}>
                      <SelectTrigger id="transaction-payment-method">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {PAYMENT_METHODS.map((method) => (
                          <SelectItem key={method} value={method}>
                            {method}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldError>{form.formState.errors.paymentMethod?.message}</FieldError>
              </FieldContent>
            </Field>

            <Field>
              <FieldLabel htmlFor="transaction-notes">Notes</FieldLabel>
              <FieldContent>
                <Input id="transaction-notes" placeholder="Optional notes" {...form.register("notes")} />
                <FieldError>{form.formState.errors.notes?.message}</FieldError>
              </FieldContent>
            </Field>

            <Field>
              <FieldLabel htmlFor="transaction-receipt-url">Receipt URL</FieldLabel>
              <FieldContent>
                <Input id="transaction-receipt-url" placeholder="https://..." {...form.register("receiptUrl")} />
                <FieldError>{form.formState.errors.receiptUrl?.message}</FieldError>
              </FieldContent>
            </Field>

            <div className="grid grid-cols-2 gap-4">
              <Field>
                <FieldLabel htmlFor="transaction-card-last-four">Card last 4 digits</FieldLabel>
                <FieldContent>
                  <Input id="transaction-card-last-four" placeholder="1234" maxLength={4} {...form.register("cardLastFourDigits")} />
                  <FieldError>{form.formState.errors.cardLastFourDigits?.message}</FieldError>
                </FieldContent>
              </Field>

              <Field>
                <FieldLabel htmlFor="transaction-tags">Tags</FieldLabel>
                <FieldContent>
                  <Input id="transaction-tags" placeholder="groceries, food" {...form.register("tags")} />
                  <FieldError>{form.formState.errors.tags?.message}</FieldError>
                </FieldContent>
              </Field>
            </div>
            </form>
          </CardContent>
        </Card>
      </div>
      <DrawerFooter className="shrink-0 justify-between border-t bg-popover">
        <DrawerClose asChild>
          <Button type="button" variant="outline" disabled={loading}>
            Cancel
          </Button>
        </DrawerClose>
        <Button form="transaction-edit-form" type="submit" disabled={loading}>
          {loading ? "Saving..." : "Save changes"}
        </Button>
      </DrawerFooter>
    </div>
  )
}