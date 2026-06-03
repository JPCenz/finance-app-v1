import type { Transaction } from "@/features/transactions"

export const mockTransactions: Transaction[] = [
  {
    id: 1,
    accountId: 1,
    categoryId: 2,
    description: "Weekly groceries",
    amount: 84.35,
    transactionType: "EXPENSE",
    paymentMethod: "DEBIT_CARD",
    transactionDate: "2026-05-12",
    notes: "Local market and basics",
    receiptUrl: "",
    cardLastFourDigits: "1234",
    tags: "groceries,home",
    createdById: 1,
    createdAt: "2026-05-12T12:00:00.000Z",
    updatedAt: "2026-05-12T12:00:00.000Z",
  },
  {
    id: 2,
    accountId: 1,
    categoryId: 1,
    description: "Salary deposit",
    amount: 2450,
    transactionType: "INCOME",
    paymentMethod: "BANK_TRANSFER",
    transactionDate: "2026-05-10",
    notes: "Monthly payroll",
    receiptUrl: "",
    cardLastFourDigits: "",
    tags: "salary,income",
    createdById: 1,
    createdAt: "2026-05-10T09:00:00.000Z",
    updatedAt: "2026-05-10T09:00:00.000Z",
  },
  {
    id: 3,
    accountId: 2,
    categoryId: 3,
    description: "Taxi to meeting",
    amount: 18.9,
    transactionType: "EXPENSE",
    paymentMethod: "CASH",
    transactionDate: "2026-05-08",
    notes: "Client visit",
    receiptUrl: "",
    cardLastFourDigits: "",
    tags: "transport,work",
    createdById: 2,
    createdAt: "2026-05-08T18:45:00.000Z",
    updatedAt: "2026-05-08T18:45:00.000Z",
  },
]

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080"

export async function getTransactions(startDate?: string, endDate?: string) {
  const searchParams = new URLSearchParams()

  if (startDate) {
    searchParams.set("startDate", startDate)
  }

  if (endDate) {
    searchParams.set("endDate", endDate)
  }

  const url = `${API_URL}/api/transactions${searchParams.toString() ? `?${searchParams.toString()}` : ""}`

  try {
    const res = await fetch(url, {
      cache: "no-store",
    })

    if (!res.ok) {
      return mockTransactions
    }

    const payload = await res.json()

    if (Array.isArray(payload)) {
      return payload as Transaction[]
    }

    if (Array.isArray(payload?.data)) {
      return payload.data as Transaction[]
    }

    if (Array.isArray(payload?.items)) {
      return payload.items as Transaction[]
    }

    return mockTransactions
  } catch {
    return mockTransactions
  }
}

export async function getTransactionById(id: number) {
  try {
    const res = await fetch(`${API_URL}/api/transactions/${id}`, {
      cache: "no-store",
    })

    if (!res.ok) {
      return mockTransactions.find((transaction) => transaction.id === id) ?? null
    }

    return (await res.json()) as Transaction
  } catch {
    return mockTransactions.find((transaction) => transaction.id === id) ?? null
  }
}
