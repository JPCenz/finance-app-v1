"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import CategoryGroupsManager, { type CategoryGroupsManagerRef } from "./category-groups-manager"
import type { CategoryGroup } from "@/lib/types/finance"
import { CirclePlusIcon } from "lucide-react"

type CategoryGroupsSectionProps = {
  initialGroups: CategoryGroup[]
}

export function CategoryGroupsSection({ initialGroups }: CategoryGroupsSectionProps) {
  const managerRef = React.useRef<CategoryGroupsManagerRef>(null)

  const handleOpenCreate = () => {
    managerRef.current?.openCreateDialog()
  }

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle>Category groups</CardTitle>
          <Button size="sm" onClick={handleOpenCreate}>
            <CirclePlusIcon className="mr-2 size-4" />
            New group
          </Button>
        </CardHeader>
      </Card>

      <CategoryGroupsManager ref={managerRef} initialGroups={initialGroups} />
    </>
  )
}
