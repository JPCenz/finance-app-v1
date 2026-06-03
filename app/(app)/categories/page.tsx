import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card"
import {
	CirclePlusIcon,
	FolderKanbanIcon,
	LayoutGridIcon,
	PiggyBankIcon,
	SearchIcon,
	TagsIcon,
} from "lucide-react"
import CategoryFormClient from "@/features/categories/components/category-form-client"
import CategoriesManager from "@/features/categories/components/categories-manager"
import { CategoryGroupsSection } from "@/features/categories/components/category-groups-section"
import type { Category, CategoryGroup, CategoryGroupOption } from "@/lib/types/finance"

const categoryStats = [
	{
		title: "Total categories",
		value: "24",
		description: "Active labels available for transactions",
		icon: TagsIcon,
	},
	{
		title: "Income categories",
		value: "9",
		description: "Salary, freelance, refunds and more",
		icon: PiggyBankIcon,
	},
	{
		title: "Expense categories",
		value: "13",
		description: "Housing, food, transport and subscriptions",
		icon: FolderKanbanIcon,
	},
	{
		title: "Unassigned",
		value: "2",
		description: "Transactions waiting for a category",
		icon: LayoutGridIcon,
	},
]

const initialCategories: Category[] = [
	{
		id: 1,
		name: "Salary",
		type: "Income",
		color: "#22c55e",
		icon: "Piggy bank",
		transactions: 18,
		status: "Active",
	},
	{
		id: 2,
		name: "Groceries",
		type: "Expense",
		color: "#f97316",
		icon: "Shopping bag",
		transactions: 42,
		status: "Active",
	},
	{
		id: 3,
		name: "Transport",
		type: "Expense",
		color: "#3b82f6",
		icon: "Car",
		transactions: 16,
		status: "Active",
	},
	{
		id: 4,
		name: "Investments",
		type: "Income",
		color: "#8b5cf6",
		icon: "Chart up",
		transactions: 9,
		status: "Active",
	},
	{
		id: 5,
		name: "Subscriptions",
		type: "Expense",
		color: "#ef4444",
		icon: "Credit card",
		transactions: 7,
		status: "Review",
	},
]

const initialGroups: CategoryGroup[] = [
	{
		id: 1,	
		name: "Housing",
		description: "Rent, mortgage, repairs and utilities",
		color: "#3b82f6",
		iconName: "Home",
		active: true,
		sortOrder: 1,	
	},
	{
		id: 2,	
		name: "Food & Dining",
		description: "Groceries, restaurants and coffee shops",
		color: "#f97316",
		iconName: "Coffee",
		active: true,
		sortOrder: 2,	
	},
]


async function getGroups(): Promise<CategoryGroup[]> {
// 	const res = await fetch("http://localhost:8080/api/category-groups", {
//     cache: "no-store",
//   })

//   if (!res.ok) {
// 	console.error("Failed to fetch groups:", res.status, res.statusText)
// 		//throw new Error("Failed to load groups")
// 		//temporal mock
// 		return initialGroups;
//   }

		return initialGroups;
	// const payload = await res.json()

	// if (Array.isArray(payload)) {
	// 	return payload
	// }

	// if (Array.isArray(payload?.data)) {
	// 	return payload.data
	// }

	// if (Array.isArray(payload?.items)) {
	// 	return payload.items
	// }

	// if (Array.isArray(payload?.content)) {
	// 	return payload.content
	//}

	return []
}

export default async function CategoriesPage() {
	const groups = await getGroups()
	const activeGroups: CategoryGroupOption[] = groups
		.filter((group) => group.active)
		.map((group) => ({ id: group.id, name: group.name }))

	return (
		<div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
			<section className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
				<div className="space-y-2">
					<Badge variant="secondary" className="w-fit">
						Categories
					</Badge>
					<div>
						<h1 className="text-3xl font-semibold tracking-tight">
							Category management
						</h1>
						<p className="mt-2 max-w-2xl text-sm text-muted-foreground md:text-base">
							Organize your finance labels, keep transactions consistent, and
							prepare the structure for future filtering and reporting.
						</p>
					</div>
				</div>

				<div className="flex flex-wrap gap-2">
					<Button variant="outline">
						<SearchIcon className="mr-2 size-4" />
						Search transactions
					</Button>
					<Button>
						<CirclePlusIcon className="mr-2 size-4" />
						New category
					</Button>
				</div>
			</section>

			<section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
				{categoryStats.map((stat) => {
					const Icon = stat.icon

					return (
						<Card key={stat.title}>
							<CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
								<div className="space-y-1">
									<CardDescription>{stat.title}</CardDescription>
									<CardTitle className="text-2xl">{stat.value}</CardTitle>
								</div>
								<div className="flex size-9 items-center justify-center rounded-lg bg-muted">
									<Icon className="size-4 text-muted-foreground" />
								</div>
							</CardHeader>
							<CardContent>
								<p className="text-sm text-muted-foreground">
									{stat.description}
								</p>
							</CardContent>
						</Card>
					)
				})}
			</section>

			<section className="grid gap-6 xl:grid-cols-[380px_minmax(0,1fr)]">
				<CategoryFormClient groups={activeGroups} />
				<CategoriesManager initialCategories={initialCategories} groups={groups} />
			</section>

			<section>
			<CategoryGroupsSection initialGroups={groups} />
			</section>
		</div>
	)
}
