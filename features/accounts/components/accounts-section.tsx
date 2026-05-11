"use client"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import AccountsManager from "./accounts-manager"
import type { Account } from "@/features/accounts/types"

type AccountsSectionProps = {
  accounts: Account[]
}

export function AccountsSection({ accounts }: AccountsSectionProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Accounts</CardTitle>
        <CardDescription>Manage your financial accounts and balances.</CardDescription>
      </CardHeader>
      <CardContent>
        <AccountsManager initialAccounts={accounts} />
      </CardContent>
    </Card>
  )
}
