export const CATEGORY_TYPES = ["Income", "Expense", "Transfer"] as const
export type CategoryType = (typeof CATEGORY_TYPES)[number]

export const CATEGORY_STATUSES = ["Active", "Inactive", "Review"] as const
export type CategoryStatus = (typeof CATEGORY_STATUSES)[number]

export type CategoryGroupOption = {
  id: number
  name: string
}

export type Category = {
  id: number
  name: string
  type: CategoryType
  color?: string
  icon?: string
  transactions?: number
  monthly?: string
  status: CategoryStatus
  groupId?: number
}

export type CategoryFormValues = {
  name: string
  type: CategoryType
  color: string
  icon: string
  description: string
  groupId?: number
}

export type CategoryUpsertValues = {
  name: string
  type: CategoryType
  color: string
  icon: string
  status: CategoryStatus
  groupId?: number
}

export type CategoryGroup = {
  id: number
  name: string
  description?: string | null
  color?: string | null
  iconName?: string | null
  active: boolean
  sortOrder?: number | null
  createdAt?: string
  updatedAt?: string
}

export type CategoryGroupRequest = {
  name: string
  description?: string
  color?: string
  iconName?: string
  sortOrder?: number
}

export type CategoryGroupFormValues = {
  name: string
  description: string
  color: string
  iconName: string
  sortOrder?: number
}