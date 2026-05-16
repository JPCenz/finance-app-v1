export const TRANSACTION_TYPES = ["INCOME", "EXPENSE"] as const
export type TransactionType = (typeof TRANSACTION_TYPES)[number]

export const PAYMENT_METHODS = [
  "CASH",
  "CREDIT_CARD",
  "DEBIT_CARD",
  "BANK_TRANSFER",
  "CHECK",
  "DIGITAL_WALLET",
  "CRYPTOCURRENCY",
  "OTHER",
] as const
export type PaymentMethod = (typeof PAYMENT_METHODS)[number]

export type TransactionFormValues = {
  accountId: number
  categoryId: number
  description: string
  amount: number
  transactionType: TransactionType
  paymentMethod: PaymentMethod
  transactionDate: string
  notes: string
  receiptUrl: string
  cardLastFourDigits: string
  tags: string
}

export type Transaction = TransactionFormValues & {
  id: number
  createdById?: number
  createdAt?: string
  updatedAt?: string
}