import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table"
import {
	CirclePlusIcon,
	FolderKanbanIcon,
	LayoutGridIcon,
	PiggyBankIcon,
	SearchIcon,
	TagsIcon,
} from "lucide-react"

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

const categories = [
	{
		name: "Salary",
		type: "Income",
		color: "#22c55e",
		icon: "Piggy bank",
		transactions: 18,
		monthly: "$4,200.00",
		status: "Active",
	},
	{
		name: "Groceries",
		type: "Expense",
		color: "#f97316",
		icon: "Shopping bag",
		transactions: 42,
		monthly: "$680.00",
		status: "Active",
	},
	{
		name: "Transport",
		type: "Expense",
		color: "#3b82f6",
		icon: "Car",
		transactions: 16,
		monthly: "$210.00",
		status: "Active",
	},
	{
		name: "Investments",
		type: "Income",
		color: "#8b5cf6",
		icon: "Chart up",
		transactions: 9,
		monthly: "$1,100.00",
		status: "Active",
	},
	{
		name: "Subscriptions",
		type: "Expense",
		color: "#ef4444",
		icon: "Credit card",
		transactions: 7,
		monthly: "$96.00",
		status: "Review",
	},
]

export default function CategoriesPage() {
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
				<Card>
					<CardHeader>
						<CardTitle>Quick add category</CardTitle>
						<CardDescription>
							Create a reusable label before connecting the backend.
						</CardDescription>
					</CardHeader>
					<CardContent>
						<form className="space-y-4">
							<div className="space-y-2">
								<label
									htmlFor="category-name"
									className="text-sm font-medium"
								>
									Name
								</label>
								<Input id="category-name" placeholder="Groceries" />
							</div>

							<div className="grid gap-4 sm:grid-cols-2">
								<div className="space-y-2">
									<label
										htmlFor="category-type"
										className="text-sm font-medium"
									>
										Type
									</label>
									<Input id="category-type" placeholder="Expense" />
								</div>

								<div className="space-y-2">
									<label
										htmlFor="category-color"
										className="text-sm font-medium"
									>
										Color
									</label>
									<Input id="category-color" placeholder="#f97316" />
								</div>
							</div>

							<div className="space-y-2">
								<label
									htmlFor="category-icon"
									className="text-sm font-medium"
								>
									Icon
								</label>
								<Input id="category-icon" placeholder="Shopping bag" />
							</div>

							<div className="space-y-2">
								<label
									htmlFor="category-description"
									className="text-sm font-medium"
								>
									Description
								</label>
								<Input
									id="category-description"
									placeholder="Used for everyday purchases"
								/>
							</div>

							<div className="flex gap-2 pt-2">
								<Button type="button" variant="outline" className="flex-1">
									Reset
								</Button>
								<Button type="button" className="flex-1">
									Save category
								</Button>
							</div>
						</form>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>Categories overview</CardTitle>
						<CardDescription>
							Track usage, status, and monthly activity in one place.
						</CardDescription>
					</CardHeader>
					<CardContent>
						<div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
							<div className="relative w-full sm:max-w-sm">
								<SearchIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
								<Input className="pl-9" placeholder="Search categories" />
							</div>
							<div className="flex items-center gap-2 text-sm text-muted-foreground">
								<span>Sorted by</span>
								<Badge variant="outline">Most used</Badge>
							</div>
						</div>

						<div className="overflow-hidden rounded-lg border">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Name</TableHead>
										<TableHead>Type</TableHead>
										<TableHead>Color</TableHead>
										<TableHead>Icon</TableHead>
										<TableHead>Transactions</TableHead>
										<TableHead>Monthly total</TableHead>
										<TableHead>Status</TableHead>
										<TableHead className="text-right">Actions</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{categories.map((category) => (
										<TableRow key={category.name}>
											<TableCell className="font-medium">
												{category.name}
											</TableCell>
											<TableCell>
												<Badge
													variant={
														category.type === "Income"
															? "secondary"
															: "outline"
													}
												>
													{category.type}
												</Badge>
											</TableCell>
											<TableCell>
												<div className="flex items-center gap-2">
													<span
														className="size-3 rounded-full ring-2 ring-border"
														style={{ backgroundColor: category.color }}
													/>
													<span className="text-sm text-muted-foreground">
														{category.color}
													</span>
												</div>
											</TableCell>
											<TableCell>{category.icon}</TableCell>
											<TableCell>{category.transactions}</TableCell>
											<TableCell>{category.monthly}</TableCell>
											<TableCell>
												<Badge
													variant={
														category.status === "Active"
															? "default"
															: "destructive"
													}
												>
													{category.status}
												</Badge>
											</TableCell>
											<TableCell className="text-right">
												<div className="flex justify-end gap-2">
													<Button variant="ghost" size="sm">
														Edit
													</Button>
													<Button variant="ghost" size="sm">
														View
													</Button>
												</div>
											</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						</div>
					</CardContent>
				</Card>
			</section>
		</div>
	)
}
