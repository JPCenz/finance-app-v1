"use client"

import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from "@/components/ui/drawer"
import { type Transaction, type TransactionFormValues } from "@/features/transactions/types"
import { TransactionCreateForm } from "./transaction-create-form"
import { TransactionEditForm } from "./transaction-edit-form"

type TransactionDialogProps = {
  open: boolean
  accountId: number
  editingTransaction: Transaction | null
  loading: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (values: TransactionFormValues) => void | Promise<void>
}

export function TransactionDialog({
  open,
  accountId,
  editingTransaction,
  loading,
  onOpenChange,
  onSubmit,
}: TransactionDialogProps) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>{editingTransaction ? "Edit transaction" : "Create transaction"}</DrawerTitle>
          <DrawerDescription>
            {editingTransaction
              ? "Update the transaction details and save your changes."
              : "Register a new transaction for this account."}
          </DrawerDescription>
        </DrawerHeader>
        {editingTransaction ? (
          <TransactionEditForm
            transaction={editingTransaction}
            loading={loading}
            onSubmit={onSubmit}
            onCancel={() => onOpenChange(false)}
          />
        ) : (
          <TransactionCreateForm
            accountId={accountId}
            loading={loading}
            onSubmit={onSubmit}
            onCancel={() => onOpenChange(false)}
          />
        )}
      </DrawerContent>
    </Drawer>
  )
}