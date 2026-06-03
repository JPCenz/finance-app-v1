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

import { getTransactionById } from "../transactions-data"

type TransactionDetailPageProps = {
  params: Promise<{
    id: string
  }>
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount)
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium text-right">{value}</span>
    </div>
  )
}

export default async function TransactionDetailPage({ params }: TransactionDetailPageProps) {
  const resolvedParams = await params
  const id = Number(resolvedParams.id)

  if (Number.isNaN(id)) {
    notFound()
  }

  const transaction = await getTransactionById(id)

  if (!transaction) {
    notFound()
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
      <section className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="space-y-2">
          <Badge variant="secondary" className="w-fit">
            Transaction detail
          </Badge>
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Transaction #{transaction.id}</h1>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground md:text-base">
              Detail view for the selected transaction from the shared contract.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" asChild>
            <Link href="/transactions">Back to transactions</Link>
          </Button>
        </div>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>{transaction.description}</CardTitle>
          <CardDescription>
            {transaction.transactionDate} · Account #{transaction.accountId}
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="space-y-4">
            <DetailRow label="Amount" value={formatCurrency(transaction.amount)} />
            <Separator />
            <DetailRow label="Type" value={transaction.transactionType} />
            <Separator />
            <DetailRow label="Payment method" value={transaction.paymentMethod} />
            <Separator />
            <DetailRow label="Category" value={`#${transaction.categoryId}`} />
          </div>
          <div className="space-y-4">
            <DetailRow label="Notes" value={transaction.notes || "No notes"} />
            <Separator />
            <DetailRow label="Tags" value={transaction.tags || "No tags"} />
            <Separator />
            <DetailRow label="Receipt" value={transaction.receiptUrl || "Not provided"} />
            <Separator />
            <DetailRow label="Created by" value={String(transaction.createdById)} />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
