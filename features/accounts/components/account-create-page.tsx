"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { AccountCreateForm } from "./account-create-form"
import { createAccount } from "@/features/accounts/api"
import type { AccountFormValues } from "@/features/accounts/types"

function toRequest(values: AccountFormValues) {
  return {
    name: values.name,
    description: values.description || null,
    type: values.type,
    currency: values.currency,
    balance: values.balance ? Number(values.balance) : 0,
    accountNumber: values.accountNumber || null,
    accountHolder: values.accountHolder || null,
  }
}

export function AccountCreatePage() {
  const router = useRouter()
  const [loading, setLoading] = React.useState(false)

  async function handleSubmit(values: AccountFormValues) {
    setLoading(true)

    try {
      await createAccount(toRequest(values))
      toast.success("Account created")
      router.push("/accounts")
    } catch (error) {
      console.error(error)
      toast.error("Failed to create account")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
      <section className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="space-y-2">
          <Badge variant="secondary" className="w-fit">
            Create Account
          </Badge>
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">New account</h1>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground md:text-base">
              Create a new financial account and keep it out of the main list view.
            </p>
          </div>
        </div>

        <Button variant="outline" onClick={() => router.push("/accounts") }>
          Back to accounts
        </Button>
      </section>

      <AccountCreateForm
        loading={loading}
        onSubmit={handleSubmit}
        onCancel={() => router.push("/accounts")}
      />
    </div>
  )
}