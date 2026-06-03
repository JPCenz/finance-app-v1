import Link from "next/link"
import { notFound } from "next/navigation"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import {
  ArrowLeftIcon,
  CalendarIcon,
  CreditCardIcon,
  PlusIcon,
  WalletIcon,
} from "lucide-react"
import type { Account } from "@/features/accounts"
import type { Transaction } from "@/features/transactions"
import {
  AccountTransactionsSection,
  type TransactionRangeOption,
} from "@/features/accounts/components/account-transactions-section"

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080"

const accountTypeLabel: Record<Account["type"], string> = {
  PERSONAL: "Personal",
  FAMILY: "Family",
  JOINT: "Joint",
  SAVINGS: "Savings",
  INVESTMENT: "Investment",
}

const accountTypeTone: Record<Account["type"], string> = {
  PERSONAL: "bg-blue-500/10 text-blue-700",
  FAMILY: "bg-emerald-500/10 text-emerald-700",
  JOINT: "bg-amber-500/10 text-amber-700",
  SAVINGS: "bg-orange-500/10 text-orange-700",
  INVESTMENT: "bg-violet-500/10 text-violet-700",
}

const mockAccount1: Account = {
  id: 1,
  name: "Personal Checking",
  description: "Daily expenses and debit payments",
  type: "PERSONAL",
  balance: 2450.5,
  currency: "USD",
  accountNumber: "ACC-001",
  accountHolder: "Juan Perez",
  active: true,
  createdAt: "2026-05-01T10:00:00Z",
  updatedAt: "2026-05-01T10:00:00Z",
}

const mockTransactionsForAccount1: Transaction[] = [
  {
    id: 1001,
    accountId: 1,
    categoryId: 11,
    description: "Supermarket purchase",
    amount: 54.2,
    transactionType: "EXPENSE",
    paymentMethod: "DEBIT_CARD",
    transactionDate: "2026-05-04",
    notes: "Weekly groceries",
    receiptUrl: "",
    cardLastFourDigits: "1234",
    tags: "groceries,home",
  },
  {
    id: 1002,
    accountId: 1,
    categoryId: 3,
    description: "Salary payment",
    amount: 1850,
    transactionType: "INCOME",
    paymentMethod: "BANK_TRANSFER",
    transactionDate: "2026-05-01",
    notes: "Monthly payroll",
    receiptUrl: "",
    cardLastFourDigits: "",
    tags: "salary,income",
  },
  {
    id: 1003,
    accountId: 1,
    categoryId: 8,
    description: "Internet bill",
    amount: 42,
    transactionType: "EXPENSE",
    paymentMethod: "CREDIT_CARD",
    transactionDate: "2026-05-08",
    notes: "Monthly service payment",
    receiptUrl: "",
    cardLastFourDigits: "5678",
    tags: "services,home",
  },
]

async function getAccount(id: number): Promise<Account | null> {
  try {
    const res = await fetch(`${API_URL}/api/accounts/${id}`, {
      cache: "no-store",
      headers: {
        Accept: "application/json",
      },
    })

    if (!res.ok) {
      return null
    }

    return res.json()
  } catch (error) {
    console.error("Error fetching account:", error)
    return null
  }
}

async function getTransactions(startDate: string, endDate: string): Promise<Transaction[]> {
  try {
    const res = await fetch(`${API_URL}/api/transactions?startDate=${startDate}&endDate=${endDate}`, {
      cache: "no-store",
      headers: {
        Accept: "application/json",
      },
    })

    if (!res.ok) {
      return []
    }

    const payload = await res.json()

    if (Array.isArray(payload)) {
      return payload
    }

    if (Array.isArray(payload?.data)) {
      return payload.data
    }

    if (Array.isArray(payload?.items)) {
      return payload.items
    }

    return []
  } catch (error) {
    console.error("Error fetching transactions:", error)
    return []
  }
}

function formatCurrency(amount: number, currency: string) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(amount)
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
  }).format(new Date(value))
}

function getCurrentMonthRange() {
  const today = new Date()
  const startDate = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1))
  const endDate = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + 1, 0))

  return {
    key: `${startDate.getUTCFullYear()}-${String(startDate.getUTCMonth() + 1).padStart(2, "0")}`,
    label: new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(startDate),
    startDate: startDate.toISOString().slice(0, 10),
    endDate: endDate.toISOString().slice(0, 10),
  }
}

function getMonthRange(monthKey: string) {
  const baseDate = new Date(`${monthKey}-01T00:00:00Z`)
  const startDate = new Date(Date.UTC(baseDate.getUTCFullYear(), baseDate.getUTCMonth(), 1))
  const endDate = new Date(Date.UTC(baseDate.getUTCFullYear(), baseDate.getUTCMonth() + 1, 0))

  return {
    key: monthKey,
    label: new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(startDate),
    startDate: startDate.toISOString().slice(0, 10),
    endDate: endDate.toISOString().slice(0, 10),
  }
}

function buildRangeOptions(count: number) {
  const options: TransactionRangeOption[] = []
  const today = new Date()

  for (let offset = 0; offset < count; offset += 1) {
    const date = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - offset, 1))
    const startDate = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1))
    const endDate = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0))

    options.push({
      key: `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`,
      label: new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric" }).format(date),
      startDate: startDate.toISOString().slice(0, 10),
      endDate: endDate.toISOString().slice(0, 10),
    })
  }

  return options
}

export default async function AccountDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams?: Promise<{ startDate?: string; endDate?: string; month?: string }>
}) {
  const { id: idParam } = await params
  const resolvedSearchParams = searchParams ? await searchParams : undefined
  const accountId = Number(idParam)

  if (!Number.isFinite(accountId)) {
    notFound()
  }

  const account = await getAccount(accountId)
  const resolvedAccount = account ?? (accountId === 1 ? mockAccount1 : null)
  const usedMockAccount = !account && accountId === 1

  if (!resolvedAccount) {
    notFound()
  }

  const currentMonth = getCurrentMonthRange()
  const requestedRange = resolvedSearchParams?.month
    ? getMonthRange(resolvedSearchParams.month)
    : {
        key: resolvedSearchParams?.startDate && resolvedSearchParams?.endDate ? "custom" : currentMonth.key,
        label:
          resolvedSearchParams?.startDate && resolvedSearchParams?.endDate
            ? `${resolvedSearchParams.startDate} to ${resolvedSearchParams.endDate}`
            : currentMonth.label,
        startDate: resolvedSearchParams?.startDate ?? currentMonth.startDate,
        endDate: resolvedSearchParams?.endDate ?? currentMonth.endDate,
      }

  const accountTransactions = await getTransactions(requestedRange.startDate, requestedRange.endDate)
  const filteredTransactions =
    accountTransactions.length > 0
      ? accountTransactions.filter((transaction) => transaction.accountId === resolvedAccount.id)
      : accountId === 1
        ? mockTransactionsForAccount1
        : []
  const usedMockTransactions = accountId === 1 && accountTransactions.length === 0

  const rangeOptions = buildRangeOptions(6)

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
      <section className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="space-y-2">
          <Button asChild variant="ghost" className="w-fit px-0 text-muted-foreground">
            <Link href="/accounts">
              <ArrowLeftIcon className="mr-2 size-4" />
              Back to accounts
            </Link>
          </Button>
          <div className="space-y-2">
            <Badge variant="secondary" className="w-fit">
              Account detail
            </Badge>
            <div>
              <h1 className="text-3xl font-semibold tracking-tight">{resolvedAccount.name}</h1>
              <p className="mt-2 max-w-2xl text-sm text-muted-foreground md:text-base">
                Review account information and use this screen as the contextual entry point for new transactions.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" asChild>
            <Link href={`/transactions?accountId=${resolvedAccount.id}`}>
              <PlusIcon className="mr-2 size-4" />
              New transaction
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href={`/accounts/${resolvedAccount.id}/edit`}>Edit account</Link>
          </Button>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
            <div className="space-y-1">
              <CardDescription>Balance</CardDescription>
              <CardTitle className="text-2xl">{formatCurrency(resolvedAccount.balance, resolvedAccount.currency)}</CardTitle>
            </div>
            <div className="flex size-9 items-center justify-center rounded-lg bg-muted">
              <WalletIcon className="size-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Available balance in the account currency.</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
            <div className="space-y-1">
              <CardDescription>Type</CardDescription>
              <CardTitle className="text-2xl">{accountTypeLabel[resolvedAccount.type]}</CardTitle>
            </div>
            <div className="flex size-9 items-center justify-center rounded-lg bg-muted">
              <CreditCardIcon className="size-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <Badge className={accountTypeTone[resolvedAccount.type]} variant="secondary">
              {resolvedAccount.type}
            </Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
            <div className="space-y-1">
              <CardDescription>Created at</CardDescription>
              <CardTitle className="text-2xl">{formatDate(resolvedAccount.createdAt)}</CardTitle>
            </div>
            <div className="flex size-9 items-center justify-center rounded-lg bg-muted">
              <CalendarIcon className="size-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Last updated {formatDate(resolvedAccount.updatedAt)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
            <div className="space-y-1">
              <CardDescription>Status</CardDescription>
              <CardTitle className="text-2xl">{resolvedAccount.active ? "Active" : "Inactive"}</CardTitle>
            </div>
            <div className="flex size-9 items-center justify-center rounded-lg bg-muted">
              <WalletIcon className="size-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              {resolvedAccount.active ? "Available for new transactions" : "Disabled for future movements"}
            </p>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <Card>
          <CardHeader>
            <CardTitle>Account information</CardTitle>
            <CardDescription>Core fields returned by the backend contract.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 text-sm md:grid-cols-2">
            <div>
              <p className="text-muted-foreground">Description</p>
              <p className="font-medium">{resolvedAccount.description || "No description"}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Currency</p>
              <p className="font-medium">{resolvedAccount.currency}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Account number</p>
              <p className="font-medium">{resolvedAccount.accountNumber || "Not defined"}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Account holder</p>
              <p className="font-medium">{resolvedAccount.accountHolder || "Not defined"}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Account ID</p>
              <p className="font-medium">{resolvedAccount.id}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Type</p>
              <p className="font-medium">{resolvedAccount.type}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Contextual actions</CardTitle>
            <CardDescription>Entry point for the account-aware transaction flow.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button className="w-full" asChild>
              <Link href={`/transactions?accountId=${resolvedAccount.id}`}>
                <PlusIcon className="mr-2 size-4" />
                Register transaction for this account
              </Link>
            </Button>
            <Separator />
            <p className="text-sm text-muted-foreground">
              This page is the base for the contextual flow. The transaction form should reuse the same feature, only changing the source of `accountId`.
            </p>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <AccountTransactionsSection
          accountId={resolvedAccount.id}
          currency={resolvedAccount.currency}
          transactions={filteredTransactions}
          startDate={requestedRange.startDate}
          endDate={requestedRange.endDate}
          currentRangeKey={requestedRange.key}
          currentRangeLabel={requestedRange.label}
          rangeOptions={rangeOptions}
          isMocked={usedMockAccount || usedMockTransactions}
        />

        <Card>
          <CardHeader>
            <CardTitle>Monthly summary</CardTitle>
            <CardDescription>Quick navigation for the account-aware transaction flow.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Current range</span>
              <span className="font-medium">{requestedRange.label}</span>
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Transactions</span>
              <span className="font-medium">{filteredTransactions.length}</span>
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Context</span>
              <span className="font-medium">Account #{resolvedAccount.id}</span>
            </div>
            <Separator />
            <Button className="w-full" asChild>
              <Link href={`/transactions?accountId=${resolvedAccount.id}&startDate=${requestedRange.startDate}&endDate=${requestedRange.endDate}`}>
                <PlusIcon className="mr-2 size-4" />
                Open global transactions
              </Link>
            </Button>
          </CardContent>
        </Card>
      </section>
    </div>
  )
}