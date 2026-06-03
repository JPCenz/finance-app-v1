import Link from "next/link"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { PlusIcon } from "lucide-react"
import type { Transaction } from "@/features/transactions"

import { getTransactions } from "./transactions-data"

type TransactionsPageProps = {
  searchParams?: Promise<{
    accountId?: string
    startDate?: string
    endDate?: string
  }>
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount)
}

function filterTransactions(transactions: Transaction[], accountId?: string) {
  if (!accountId) {
    return transactions
  }

  const parsedAccountId = Number(accountId)

  if (Number.isNaN(parsedAccountId)) {
    return transactions
  }

  return transactions.filter((transaction) => transaction.accountId === parsedAccountId)
}

export default async function TransactionsPage({ searchParams }: TransactionsPageProps) {
  const resolvedSearchParams = (await searchParams) ?? {}
  const transactions = await getTransactions(resolvedSearchParams.startDate, resolvedSearchParams.endDate)
  const visibleTransactions = filterTransactions(transactions, resolvedSearchParams.accountId)

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
      <section className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="space-y-2">
          <Badge variant="secondary" className="w-fit">
            Transactions
          </Badge>
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Transaction ledger</h1>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground md:text-base">
              Review the transactions returned by the backend contract, with a local fallback when the API is not available.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button asChild>
            <Link href="/accounts">
              <PlusIcon className="mr-2 size-4" />
              Create transaction from account
            </Link>
          </Button>
        </div>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Transactions</CardTitle>
          <CardDescription>
            Showing {visibleTransactions.length} transaction{visibleTransactions.length === 1 ? "" : "s"}.
          </CardDescription>
        </CardHeader>
        <CardContent>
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
                    <TableCell>
                      <div className="space-y-1">
                        <p className="font-medium">{transaction.description}</p>
                        <p className="text-xs text-muted-foreground">Account #{transaction.accountId}</p>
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
                    <TableCell className="text-right font-medium">{formatCurrency(transaction.amount)}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" asChild>
                        <Link href={`/transactions/${transaction.id}`}>View</Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="rounded-lg border border-dashed p-6 text-sm text-muted-foreground">
              No transactions found.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
