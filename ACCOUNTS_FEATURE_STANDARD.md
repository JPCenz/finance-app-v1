# Accounts Feature Standard

Este documento resume la estructura actual de la feature `accounts` y las piezas base que conviene reutilizar para mantener consistencia en el frontend.

## Objetivo

La feature `accounts` sigue un patrón feature-first:

- `app/(app)/accounts` define las páginas de la ruta.
- `features/accounts` concentra tipos, API y componentes del dominio.
- Los componentes de UI reutilizables viven dentro de la feature y se exportan por un barrel.

La idea es que cualquier nueva pantalla, modal o formulario de cuentas siga la misma forma sin duplicar lógica.

## Estructura actual

```txt
app/(app)/accounts/
├── page.tsx
└── new/
    └── page.tsx

features/accounts/
├── api.ts
├── types.ts
├── index.ts
└── components/
    ├── account-create-form.tsx
    ├── account-create-page.tsx
    ├── account-dialog.tsx
    ├── account-edit-form.tsx
    ├── accounts-manager.tsx
    ├── accounts-section.tsx
    └── accounts-table.tsx
```

## Responsabilidad de cada capa

### `app/(app)/accounts/page.tsx`

Esta página es la entrada SSR del listado de cuentas.

Responsabilidades:

- Hacer el fetch inicial de cuentas en servidor.
- Normalizar la respuesta del backend si cambia de forma.
- Renderizar el encabezado, métricas y la sección principal.
- Conectar el listado con la sección interactiva del feature.

Regla:

- La página decide qué datos mostrar.
- El feature decide cómo se editan, crean o eliminan.

### `app/(app)/accounts/new/page.tsx`

Esta ruta separa la creación de cuentas en una página dedicada.

Responsabilidades:

- Mostrar un layout simple de alta.
- Renderizar el formulario de creación.
- Redirigir al listado al guardar o cancelar.

### `features/accounts/types.ts`

Contiene los tipos del dominio.

Piezas esperadas:

- `AccountType`
- `Account`
- `AccountFormValues`
- `AccountRequest`

Regla:

- Si un componente necesita estructura de datos de cuentas, debe salir de aquí o del backend tipado.

### `features/accounts/api.ts`

Centraliza las llamadas HTTP del dominio.

Responsabilidades:

- `getAccounts()`
- `getAccount(id)`
- `createAccount(data)`
- `updateAccount(id, data)`
- `deleteAccount(id)`

Regla:

- Los componentes no deberían llamar `fetch` directo si la operación ya existe en `api.ts`.
- La capa de UI consume funciones de dominio, no URLs sueltas.

### `features/accounts/index.ts`

Es el barrel de exportación pública.

Responsabilidades:

- Reexportar tipos.
- Reexportar API.
- Exponer componentes que realmente forman parte de la interfaz pública del feature.

Regla:

- Si otro módulo necesita usar `accounts`, debe importar desde el barrel cuando sea posible.

### `features/accounts/components/accounts-manager.tsx`

Es el controlador de estado de la lista.

Responsabilidades:

- Guardar el estado local de las cuentas.
- Abrir y cerrar el diálogo de creación o edición.
- Ejecutar create, update y delete.
- Mostrar toasts o feedback de operación.

Patrón:

- Estado + llamadas API + callbacks.
- Puede exponer un ref para abrir el diálogo desde afuera.

Regla:

- Si una acción cambia datos o coordina varios componentes, vive aquí.

### `features/accounts/components/account-dialog.tsx`

Es la pieza de coordinación visual entre crear y editar.

Responsabilidades:

- Mostrar `AccountCreateForm` o `AccountEditForm`.
- Recibir el estado abierto/cerrado.
- Resolver si la acción es create o edit.

Regla:

- No debe contener lógica de negocio compleja.
- Solo decide qué formulario renderizar.

### `features/accounts/components/account-create-form.tsx`

Formulario pequeño para alta.

Responsabilidades:

- Declarar su esquema Zod.
- Manejar campos iniciales.
- Emitir valores tipados al submit.
- Tener su propio `form id` para el botón submit externo si hace falta.

Regla:

- Solo crea cuentas.
- No mezcla lógica de edición.

### `features/accounts/components/account-edit-form.tsx`

Formulario pequeño para edición.

Responsabilidades:

- Declarar su esquema Zod.
- Precargar valores de la cuenta actual.
- Emitir cambios tipados al submit.

Regla:

- Si el formulario de edición cambia distinto al de creación, debe seguir separado.

### `features/accounts/components/accounts-section.tsx`

Es el wrapper de composición de la pantalla.

Responsabilidades:

- Mostrar la tarjeta o bloque de sección.
- Conectar el botón de acción principal con el manager o la ruta dedicada.
- Encapsular el patrón visual de la feature.

Regla:

- Este componente no debería tener lógica de persistencia.

### `features/accounts/components/accounts-table.tsx`

Es la lista visual de cuentas.

Responsabilidades:

- Renderizar filas o cards de cuentas.
- Mostrar búsqueda simple si aplica.
- Disparar edit y delete desde acciones de fila.

Regla:

- No debe hacer fetch.
- No debe mutar el estado global.
- Solo muestra y emite eventos.

## Componentes base reutilizables

Estos son los bloques que puedes reutilizar en otras features como `transactions` o `categories`.

### 1. Manager

Úsalo cuando necesites:

- Estado local de entidad.
- Carga inicial desde API.
- Crear, editar y eliminar.
- Coordinar diálogos, tablas y feedback.

Ejemplo conceptual:

```txt
page SSR → section → manager → dialog → forms
```

### 2. Dialog

Úsalo cuando quieras separar la coordinación visual de la lógica.

Beneficio:

- Reduce el tamaño de los formularios.
- Evita duplicar lógica de create vs edit.

### 3. Form create / edit separados

Úsalos cuando:

- El create y el edit no compartan exactamente la misma validación.
- El edit necesite datos precargados.
- Quieras formularios más pequeños y legibles.

### 4. Section wrapper

Úsalo para:

- Encapsular el bloque visual principal de la feature.
- Mantener la página limpia.
- Centralizar el botón de acción principal.

### 5. Table / list component

Úsalo para:

- Mostrar datos.
- Filtrar o buscar.
- Disparar acciones.

Regla:

- La tabla no debe contener lógica de persistencia.

### 6. Barrel export

Úsalo para evitar imports largos y mantener una API pública clara.

Ejemplo:

```ts
export * from "./types"
export * from "./api"
export { AccountsSection } from "./components/accounts-section"
```

## Patrón recomendado para reutilizar

Cuando crees una nueva feature, intenta seguir esta secuencia:

1. Definir tipos en `types.ts`.
2. Definir acceso a datos en `api.ts`.
3. Crear table/list component.
4. Crear create/edit forms separados si aplica.
5. Crear dialog de coordinación.
6. Crear manager para estado y acciones.
7. Crear section wrapper para la página.
8. Exponer todo desde `index.ts`.
9. Dejar la página SSR para orquestar datos iniciales.

## Convenciones que conviene respetar

- Los archivos de feature van en minúsculas con guiones.
- Los formularios deben tener validación Zod local.
- La UI no debe hacer fetch directamente si ya existe en `api.ts`.
- El SSR se usa en `page.tsx` para cargar datos iniciales.
- El estado interactivo vive en componentes cliente.
- Los componentes públicos del feature se exportan desde el barrel.

## Qué reutilizar en otras features

De `accounts` puedes copiar el patrón para:

- `transactions`
- `categories`
- `families`

La combinación que mejor escala es:

- `page.tsx` SSR
- `section` como bloque visual
- `manager` como estado y API
- `dialog` como coordinador
- `create/edit forms` separados
- `table/list` como vista de datos

## Resumen corto

Si quieres mantener consistencia, la regla base es:

- La página carga datos.
- La sección organiza la UI.
- El manager controla acciones.
- El dialog separa create y edit.
- Los forms validan y envían datos.
- El barrel publica la API del feature.

Ejemplo page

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

