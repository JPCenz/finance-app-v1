"use client";

import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { AccountCreateForm } from "./account-create-form";
import { AccountEditForm } from "./account-edit-form";
import type { Account, AccountFormValues } from "@/features/accounts/types";

type AccountDialogProps = {
  open: boolean;
  editingAccount: Account | null;
  loading: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: AccountFormValues) => void | Promise<void>;
};

export default function AccountDialog({
  open,
  editingAccount,
  loading,
  onOpenChange,
  onSubmit,
}: AccountDialogProps) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>
            {editingAccount ? "Edit Account" : "Create Account"}
          </DrawerTitle>
          <DrawerDescription>
            {editingAccount
              ? "Update the account details and save."
              : "Fill in the details to create a new account."}
          </DrawerDescription>
        </DrawerHeader>
        {editingAccount ? (
          <AccountEditForm
            account={editingAccount}
            loading={loading}
            onSubmit={onSubmit}
            onCancel={() => onOpenChange(false)}
          />
        ) : (
          <AccountCreateForm
            loading={loading}
            onSubmit={onSubmit}
            onCancel={() => onOpenChange(false)}
          />
        )}
      </DrawerContent>
    </Drawer>
  );
}
