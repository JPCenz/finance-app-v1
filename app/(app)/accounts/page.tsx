import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import Link from "next/link"
import {
  CirclePlusIcon,
  CreditCardIcon,
  SearchIcon,
  PiggyBankIcon,
  TrendingUpIcon,
  WalletIcon,
} from "lucide-react"
import { AccountsSection } from "@/features/accounts"
import type { Account } from "@/features/accounts"

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080"

const initialAccounts: Account[] = [
  {
    id: 1,
    name: "Personal Checking",
    description: "Daily expenses and debit payments",
    type: "PERSONAL",
    balance: 2450.5,
    currency: "USD",
    accountNumber: "ACC-001",
    accountHolder: "Juan Perez",
    active: true,
    createdAt: "2026-05-01T10:00:00Z",
    updatedAt: "2026-05-01T10:00:00Z",
  },
  {
    id: 2,
    name: "Family Savings",
    description: "Emergency fund and family goals",
    type: "FAMILY",
    balance: 6800,
    currency: "USD",
    accountNumber: "ACC-002",
    accountHolder: "Family Perez",
    active: true,
    createdAt: "2026-05-01T10:00:00Z",
    updatedAt: "2026-05-01T10:00:00Z",
  },
  {
    id: 3,
    name: "Investment Portfolio",
    description: "Long-term investments",
    type: "INVESTMENT",
    balance: 13200,
    currency: "USD",
    accountNumber: "ACC-003",
    accountHolder: "Juan Perez",
    active: true,
    createdAt: "2026-05-01T10:00:00Z",
    updatedAt: "2026-05-01T10:00:00Z",
  },
  {
    id: 4,
    name: "Joint Expenses",
    description: "Shared household payments",
    type: "JOINT",
    balance: 1840.25,
    currency: "USD",
    accountNumber: "ACC-004",
    accountHolder: "Juan & Maria Perez",
    active: false,
    createdAt: "2026-05-01T10:00:00Z",
    updatedAt: "2026-05-01T10:00:00Z",
  },
]

const accountStats = [
  {
    title: "Total accounts",
    value: "4",
    description: "Active accounts you're tracking",
    icon: WalletIcon,
  },
  {
    title: "Total balance",
    value: "$24,290.75",
    description: "Combined balance across all accounts",
    icon: PiggyBankIcon,
  },
  {
    title: "Investment accounts",
    value: "1",
    description: "Dedicated investment portfolio",
    icon: TrendingUpIcon,
  },
  {
    title: "Joint accounts",
    value: "1",
    description: "Shared family account",
    icon: CreditCardIcon,
  },
]

async function getAccounts(): Promise<Account[]> {
  try {
    const res = await fetch(`${API_URL}/api/accounts`, {
      cache: "no-store",
      headers: {
        Accept: "application/json",
      },
    })

    if (!res.ok) {
      console.error("Failed to fetch accounts:", res.status, res.statusText)
      return initialAccounts
    }

    const payload = await res.json()

    if (Array.isArray(payload)) {
      return payload
    }

    if (Array.isArray(payload?.data)) {
      return payload.data
    }

    if (Array.isArray(payload?.items)) {
      return payload.items
    }

    if (Array.isArray(payload?.content)) {
      return payload.content
    }

    return initialAccounts
  } catch (error) {
    console.error("Error fetching accounts:", error)
    return initialAccounts
  }
}

export default async function AccountsPage() {
  const accounts = await getAccounts()

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
      <section className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="space-y-2">
          <Badge variant="secondary" className="w-fit">
            Accounts
          </Badge>
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">
              Account management
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground md:text-base">
              Organize your financial accounts, keep balances visible, and prepare
              the structure for future budgeting and transaction flows.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline">
            <SearchIcon className="mr-2 size-4" />
            Search accounts
          </Button>
          <Button asChild>
            <Link href="/accounts/new">
              <CirclePlusIcon className="mr-2 size-4" />
              New account
            </Link>
          </Button>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {accountStats.map((stat) => {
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
                <p className="text-sm text-muted-foreground">{stat.description}</p>
              </CardContent>
            </Card>
          )
        })}
      </section>

      <AccountsSection accounts={accounts} />
    </div>
  )
}
