"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { CalendarIcon, FilterIcon, PlusIcon } from "lucide-react"
import { TransactionDialog } from "@/features/transactions"
import type { Transaction, TransactionFormValues } from "@/features/transactions"

export type TransactionRangeOption = {
  key: string
  label: string
  startDate: string
  endDate: string
}

type AccountTransactionsSectionProps = {
  accountId: number
  currency: string
  transactions: Transaction[]
  startDate: string
  endDate: string
  currentRangeKey: string
  currentRangeLabel: string
  rangeOptions: TransactionRangeOption[]
  isMocked?: boolean
}

function formatCurrency(amount: number, currency: string) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(amount)
}

export function AccountTransactionsSection({
  accountId,
  currency,
  transactions,
  startDate,
  endDate,
  currentRangeKey,
  currentRangeLabel,
  rangeOptions,
  isMocked = false,
}: AccountTransactionsSectionProps) {
  const router = useRouter()
  const [open, setOpen] = React.useState(false)
  const [loading, setLoading] = React.useState(false)
  const [editingTransaction, setEditingTransaction] = React.useState<Transaction | null>(null)
  const [visibleTransactions, setVisibleTransactions] = React.useState<Transaction[]>(transactions)

  React.useEffect(() => {
    setVisibleTransactions(transactions)
  }, [transactions])

  function openCreateDialog() {
    setEditingTransaction(null)
    setOpen(true)
  }

  function openEditDialog(transaction: Transaction) {
    setEditingTransaction(transaction)
    setOpen(true)
  }

  function handleFilterSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const formData = new FormData(event.currentTarget)
    const accountIdValue = formData.get("accountId")
    const startDateValue = formData.get("startDate")
    const endDateValue = formData.get("endDate")

    const searchParams = new URLSearchParams()

    if (typeof accountIdValue === "string" && accountIdValue) {
      searchParams.set("accountId", accountIdValue)
    }

    if (typeof startDateValue === "string" && startDateValue) {
      searchParams.set("startDate", startDateValue)
    }

    if (typeof endDateValue === "string" && endDateValue) {
      searchParams.set("endDate", endDateValue)
    }

    router.replace(`/accounts/${accountId}?${searchParams.toString()}`, { scroll: false })
  }

  async function handleSubmit(values: TransactionFormValues) {
    setLoading(true)

    const now = new Date().toISOString()

    if (editingTransaction) {
      setVisibleTransactions((current) =>
        current.map((transaction) =>
          transaction.id === editingTransaction.id
            ? { ...transaction, ...values, updatedAt: now }
            : transaction,
        ),
      )
    } else {
      const nextId = visibleTransactions.reduce((maxId, transaction) => Math.max(maxId, transaction.id), 0) + 1

      setVisibleTransactions((current) => [
        {
          ...values,
          id: nextId,
          createdById: 1,
          createdAt: now,
          updatedAt: now,
        },
        ...current,
      ])
    }

    setLoading(false)
    setOpen(false)
    setEditingTransaction(null)
  }

  return (
    <Card>
      <CardHeader className="space-y-4">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <CardTitle>Transactions</CardTitle>
            <CardDescription>
              Transactions for this account filtered by the selected date range.
            </CardDescription>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={openCreateDialog}>
              <PlusIcon className="mr-2 size-4" />
              Add transaction
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary" className="w-fit">
            <CalendarIcon className="mr-2 size-3.5" />
            {currentRangeLabel}
          </Badge>
          {isMocked ? (
            <Badge variant="outline" className="w-fit">
              Mock data
            </Badge>
          ) : null}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <form className="grid gap-4 rounded-lg border p-4 md:grid-cols-[1fr_1fr_auto]" onSubmit={handleFilterSubmit}>
          <input type="hidden" name="accountId" value={accountId} />
          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="startDate">
              Start date
            </label>
            <Input id="startDate" name="startDate" type="date" defaultValue={startDate} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="endDate">
              End date
            </label>
            <Input id="endDate" name="endDate" type="date" defaultValue={endDate} />
          </div>
          <div className="flex items-end">
            <Button type="submit" variant="outline" className="w-full md:w-auto">
              <FilterIcon className="mr-2 size-4" />
              Apply
            </Button>
          </div>
        </form>

        <div className="flex flex-wrap gap-2">
          {rangeOptions.map((option) => (
            <Button
              key={option.key}
              type="button"
              size="sm"
              variant={option.key === currentRangeKey ? "default" : "outline"}
              onClick={() => {
                const searchParams = new URLSearchParams()
                searchParams.set("startDate", option.startDate)
                searchParams.set("endDate", option.endDate)

                router.replace(`/accounts/${accountId}?${searchParams.toString()}`, { scroll: false })
              }}
            >
              {option.label}
            </Button>
          ))}
        </div>

        <Separator />

        {visibleTransactions.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Method</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleTransactions.map((transaction) => (
                <TableRow key={transaction.id}>
                  <TableCell>{transaction.transactionDate}</TableCell>
                  <TableCell className="max-w-[280px]">
                    <div className="space-y-1">
                      <p className="truncate font-medium">{transaction.description}</p>
                      <p className="text-xs text-muted-foreground">Category #{transaction.categoryId}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="secondary"
                      className={
                        transaction.transactionType === "INCOME"
                          ? "bg-emerald-500/10 text-emerald-700"
                          : "bg-red-500/10 text-red-700"
                      }
                    >
                      {transaction.transactionType}
                    </Badge>
                  </TableCell>
                  <TableCell>{transaction.paymentMethod}</TableCell>
                  <TableCell className="text-right font-medium">
                    <span
                      className={
                        transaction.transactionType === "INCOME"
                          ? "text-emerald-600"
                          : "text-red-600"
                      }
                    >
                      {transaction.transactionType === "INCOME" ? "+" : "-"}
                      {formatCurrency(transaction.amount, currency)}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button type="button" variant="ghost" size="sm" onClick={() => openEditDialog(transaction)}>
                        Edit
                      </Button>
                      <Button variant="ghost" size="sm" asChild>
                        <Link href={`/transactions/${transaction.id}`}>View</Link>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <div className="rounded-lg border border-dashed p-6 text-sm text-muted-foreground">
            No transactions found for this period.
          </div>
        )}
      </CardContent>

      <TransactionDialog
        open={open}
        accountId={accountId}
        editingTransaction={editingTransaction}
        loading={loading}
        onOpenChange={setOpen}
        onSubmit={handleSubmit}
      />
    </Card>
  )
}