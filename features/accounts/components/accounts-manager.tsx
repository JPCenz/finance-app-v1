"use client"

import * as React from "react"
import { toast } from "sonner"
import AccountDialog from "./account-dialog"
import AccountsTable from "./accounts-table"
import * as AccountAPI from "@/features/accounts/api"
import type { Account, AccountFormValues } from "@/features/accounts/types"

type AccountsManagerProps = {
  initialAccounts: Account[]
}

const AccountsManagerRef = React.forwardRef<
  { openCreateDialog: () => void },
  AccountsManagerProps
>(function AccountsManager({ initialAccounts }, ref) {
  const [accounts, setAccounts] = React.useState<Account[]>(initialAccounts)
  const [editingAccount, setEditingAccount] = React.useState<Account | null>(null)
  const [dialogOpen, setDialogOpen] = React.useState(false)
  const [loading, setLoading] = React.useState(false)

  React.useImperativeHandle(ref, () => ({
    openCreateDialog: () => {
      setEditingAccount(null)
      setDialogOpen(true)
    },
  }))

  function handleEdit(account: Account) {
    setEditingAccount(account)
    setDialogOpen(true)
  }

  async function handleDelete(id: number) {
    if (!confirm("Are you sure you want to delete this account?")) return

    try {
      await AccountAPI.deleteAccount(id)
      setAccounts((prev) => prev.filter((a) => a.id !== id))
      toast.success("Account deleted")
    } catch (error) {
      console.error(error)
      toast.error("Failed to delete account")
    }
  }

  async function handleSave(values: AccountFormValues) {
    setLoading(true)
    try {
      const payload = {
        name: values.name,
        description: values.description || null,
        type: values.type,
        currency: values.currency,
        balance: values.balance ? parseFloat(values.balance) : 0,
        accountNumber: values.accountNumber || null,
        accountHolder: values.accountHolder || null,
      }

      if (editingAccount) {
        // UPDATE
        const updated = await AccountAPI.updateAccount(editingAccount.id, payload)
        setAccounts((prev) => prev.map((a) => (a.id === editingAccount.id ? updated : a)))
        toast.success("Account updated")
      } else {
        // CREATE
        const created = await AccountAPI.createAccount(payload)
        setAccounts((prev) => [...prev, created])
        toast.success("Account created")
      }

      setEditingAccount(null)
      setDialogOpen(false)
    } catch (error) {
      console.error(error)
      toast.error(editingAccount ? "Failed to update account" : "Failed to create account")
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <AccountDialog
        open={dialogOpen}
        editingAccount={editingAccount}
        loading={loading}
        onOpenChange={setDialogOpen}
        onSubmit={handleSave}
      />
      <AccountsTable accounts={accounts} onEdit={handleEdit} onDelete={handleDelete} />
    </>
  )
})

export default AccountsManagerRef
