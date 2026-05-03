"use client"

import * as React from "react"
import { toast } from "sonner"
import { CategoryForm, CategoryFormValues } from "./category-form"

export default function CategoryFormClient() {
  const [loading, setLoading] = React.useState(false)

  async function handleSubmit(values: CategoryFormValues) {
    setLoading(true)
    try {
      console.log("Create category:", values)
      // TODO: call backend API
      toast.success("Category saved")
    } catch (err) {
      console.error(err)
      toast.error("Failed to save category")
    } finally {
      setLoading(false)
    }
  }

  return (
    <CategoryForm
      initialValues={{ name: "", type: "Expense" }}
      onSubmit={handleSubmit}
      onCancel={() => console.log("category form cancelled")}
      loading={loading}
    />
  )
}
