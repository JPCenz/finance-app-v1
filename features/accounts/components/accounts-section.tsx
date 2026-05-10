"use client"

import * as React from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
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
  const managerRef = React.useRef<{ openCreateDialog: () => void }>(null)

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Accounts</CardTitle>
          <CardDescription>Manage your financial accounts and balances.</CardDescription>
        </div>
        <Button onClick={() => managerRef.current?.openCreateDialog()}>
          <Plus className="mr-2 h-4 w-4" />
          New account
        </Button>
      </CardHeader>
      <CardContent>
        <AccountsManager ref={managerRef} initialAccounts={accounts} />
      </CardContent>
    </Card>
  )
}
