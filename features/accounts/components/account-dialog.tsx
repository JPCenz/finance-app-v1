"use client"

import * as React from "react"
import { Drawer } from "@/components/ui/drawer"
import { AccountCreateForm } from "./account-create-form"
import { AccountEditForm } from "./account-edit-form"
import type { Account, AccountFormValues } from "@/features/accounts/types"

type AccountDialogProps = {
  open: boolean
  editingAccount: Account | null
  loading: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (values: AccountFormValues) => void | Promise<void>
}

export default function AccountDialog({
  open,
  editingAccount,
  loading,
  onOpenChange,
  onSubmit,
}: AccountDialogProps) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      {editingAccount ? (
        <AccountEditForm
          account={editingAccount}
          loading={loading}
          onSubmit={onSubmit}
          onCancel={() => onOpenChange(false)}
        />
      ) : (
        <AccountCreateForm loading={loading} onSubmit={onSubmit} onCancel={() => onOpenChange(false)} />
      )}
    </Drawer>
  )
}
