export const ACCOUNT_TYPES = ["PERSONAL", "FAMILY", "JOINT", "SAVINGS", "INVESTMENT"] as const
export type AccountType = (typeof ACCOUNT_TYPES)[number]

export type Account = {
  id: number
  name: string
  description?: string | null
  type: AccountType
  balance: number
  currency: string
  accountNumber?: string | null
  accountHolder?: string | null
  active: boolean
  createdAt: string
  updatedAt: string
}

export type AccountFormValues = {
  name: string
  description: string
  type: AccountType
  currency: string
  balance: string
  accountNumber: string
  accountHolder: string
}

export type AccountRequest = {
  name: string
  description?: string | null
  type: AccountType
  currency: string
  balance?: number
  accountNumber?: string | null
  accountHolder?: string | null
}
