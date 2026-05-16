import * as z from "zod"

import { PAYMENT_METHODS, TRANSACTION_TYPES } from "@/features/transactions/types"

export const transactionFormSchema = z.object({
  accountId: z.number().int().positive({ error: "Account is required." }),
  categoryId: z.number().int().positive({ error: "Category is required." }),
  description: z.string().trim().min(3, "Description must be at least 3 characters."),
  amount: z.number().positive({ error: "Amount must be greater than zero." }),
  transactionType: z.enum(TRANSACTION_TYPES, { error: "Transaction type is required." }),
  paymentMethod: z.enum(PAYMENT_METHODS, { error: "Payment method is required." }),
  transactionDate: z.string().min(1, "Transaction date is required."),
  notes: z.string().trim(),
  receiptUrl: z.string().trim(),
  cardLastFourDigits: z
    .string()
    .trim()
    .regex(/^$|^\d{4}$/, "Use exactly 4 digits."),
  tags: z.string().trim(),
})

export type TransactionFormSchemaValues = z.infer<typeof transactionFormSchema>