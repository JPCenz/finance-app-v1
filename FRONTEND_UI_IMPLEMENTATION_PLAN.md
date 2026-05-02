# Plan técnico de interfaces para la app de finanzas

Este documento define la estructura de carpetas, los componentes UI, el orden de construcción de páginas y la arquitectura de Axios para implementar el frontend sobre el layout base de shadcn/ui.

## 1) Estructura exacta de carpetas

La idea es separar claramente autenticación, layout principal, módulos de dominio y capa de acceso a datos.

```txt
app/
  (auth)/
    login/
      page.tsx
    register/
      page.tsx
  (app)/
    layout.tsx
    dashboard/
      page.tsx
    transactions/
      page.tsx
      [id]/
        page.tsx
    accounts/
      page.tsx
      [id]/
        page.tsx
    categories/
      page.tsx
    budgets/
      page.tsx
    reports/
      page.tsx
    settings/
      page.tsx

components/
  app-sidebar.tsx
  site-header.tsx
  nav-main.tsx
  nav-secondary.tsx
  nav-user.tsx
  finance/
    dashboard-kpis.tsx
    dashboard-charts.tsx
    dashboard-recent-table.tsx
    page-toolbar.tsx
    empty-state.tsx
    loading-state.tsx
    confirm-dialog.tsx
    filters/
      date-range-filter.tsx
      category-filter.tsx
      type-filter.tsx
      search-filter.tsx
    forms/
      transaction-form.tsx
      account-form.tsx
      category-form.tsx
      budget-form.tsx
    tables/
      transactions-table.tsx
      accounts-table.tsx
      categories-table.tsx
      budgets-table.tsx

lib/
  api/
    client.ts
    auth.ts
    transactions.ts
    accounts.ts
    categories.ts
    budgets.ts
    reports.ts
  auth/
    token.ts
    session.ts
  utils.ts
  formatters.ts

hooks/
  use-auth.ts
  use-dashboard.ts
  use-transactions.ts
  use-accounts.ts
  use-categories.ts
  use-budgets.ts

types/
  api.ts
  auth.ts
  dashboard.ts
  transaction.ts
  account.ts
  category.ts
  budget.ts

public/
  images/
  icons/
```

## 2) Lista de componentes que debes crear

### Navegación y layout
- `AppSidebar`
- `SiteHeader`
- `NavMain`
- `NavSecondary`
- `NavUser`
- `PageToolbar`
- `Breadcrumbs` si vas a mostrar profundidad de navegación

### Dashboard
- `DashboardKpis`
- `DashboardCharts`
- `DashboardRecentTable`
- `DashboardSummaryCard`
- `DashboardTrendBadge`

### Listados
- `TransactionsTable`
- `AccountsTable`
- `CategoriesTable`
- `BudgetsTable`
- `TableActionsMenu`
- `TableStatusBadge`

### Filtros
- `DateRangeFilter`
- `CategoryFilter`
- `TypeFilter`
- `SearchFilter`
- `SortFilter`
- `PageSizeSelect`

### Formularios
- `TransactionForm`
- `AccountForm`
- `CategoryForm`
- `BudgetForm`
- `LoginForm`
- `RegisterForm`

### Estados de UI
- `EmptyState`
- `LoadingState`
- `ErrorState`
- `ConfirmDialog`
- `DeleteDialog`
- `SuccessToast`
- `ErrorToast`

### Componentes de soporte visual
- `StatCard`
- `ChartCard`
- `SectionTitle`
- `FilterBar`
- `ActionButtonGroup`
- `StatusPill`

## 3) Orden de páginas a construir

El orden importa para reducir retrabajo y asegurar una base funcional rápido.

### Fase 1: base visual
1. `app/(auth)/login/page.tsx`
2. `app/(app)/layout.tsx`
3. `app/(app)/dashboard/page.tsx`
4. `app/(app)/settings/page.tsx`

### Fase 2: dominio principal
5. `app/(app)/transactions/page.tsx`
6. `app/(app)/transactions/[id]/page.tsx`
7. `app/(app)/accounts/page.tsx`
8. `app/(app)/accounts/[id]/page.tsx`

### Fase 3: catálogos y control financiero
9. `app/(app)/categories/page.tsx`
10. `app/(app)/budgets/page.tsx`
11. `app/(app)/reports/page.tsx`

### Fase 4: pulido
12. `app/(auth)/register/page.tsx`
13. mejoras responsive
14. empty states
15. skeletons
16. manejo de errores y toasts

### Criterio de implementación por pantalla
Cada página debería seguir este patrón:
1. cargar datos
2. mostrar estado loading
3. renderizar información principal
4. permitir acciones CRUD
5. manejar errores
6. respetar responsive

## 4) Arquitectura Axios lista para implementar

La regla principal es tener un solo cliente HTTP centralizado y luego módulos por dominio.

### 4.1 Estructura sugerida

```txt
lib/api/
  client.ts
  auth.ts
  transactions.ts
  accounts.ts
  categories.ts
  budgets.ts
  reports.ts
```

### 4.2 `client.ts`

Responsabilidad:
- crear la instancia de `axios`
- leer `baseURL` desde variables de entorno
- inyectar token en cada request
- interceptar errores globales
- manejar `401` si el backend usa refresh token

Flujo:
1. el request sale desde un módulo de dominio
2. `client.ts` agrega `Authorization: Bearer <token>`
3. el backend responde
4. si hay `401`, se intenta renovar sesión o cerrar sesión
5. el error se normaliza para la UI

### 4.3 Módulos por dominio

Cada archivo debe exponer funciones pequeñas y predecibles.

Ejemplo de responsabilidades:
- `auth.ts`: login, register, logout, refresh session, me
- `transactions.ts`: listar, crear, editar, eliminar, obtener por id
- `accounts.ts`: listar, crear, editar, eliminar, obtener por id
- `categories.ts`: listar, crear, editar, eliminar
- `budgets.ts`: listar, crear, editar, eliminar, progreso
- `reports.ts`: resumen mensual, balance, gasto por categoría, flujo

### 4.4 Convención de funciones

Cada función debería seguir este estilo:

```ts
// ejemplo conceptual
getTransactions(params)
createTransaction(payload)
updateTransaction(id, payload)
deleteTransaction(id)
```

Reglas:
- recibir parámetros tipados
- devolver solo `data`
- no mezclar lógica de UI con la capa HTTP
- no repetir `axios.get` directamente en componentes

### 4.5 Manejo de autenticación

Opciones recomendadas:
- guardar token en cookie segura si el backend lo permite
- si no, usar almacenamiento temporal controlado y limpiar al cerrar sesión
- centralizar la lectura del token en `lib/auth/token.ts`

### 4.6 Manejo de errores

Normalizar errores para que la UI reciba siempre una forma parecida:
- `status`
- `message`
- `fieldErrors` si vienen del backend

Así tus formularios pueden mostrar errores por campo y no solo un toast genérico.

### 4.7 Estados de carga

Cada módulo debe soportar:
- loading
- empty
- error
- success

La UI debe usar skeletons en listados y cards vacíos en el dashboard cuando no haya datos.

### 4.8 Integración con la UI

La arquitectura ideal es:
1. componente visual
2. hook de datos
3. módulo Axios
4. backend

De esa forma el componente no conoce detalles del transporte HTTP.

## 5) Prioridad real de ejecución

Si empiezas hoy, este sería el orden más eficiente:
1. definir layout definitivo del dashboard
2. terminar sidebar y header
3. crear `client.ts` de Axios
4. implementar login y sesión
5. cargar datos reales del dashboard
6. construir transacciones
7. construir cuentas
8. construir categorías
9. construir presupuestos
10. construir reportes

## 6) Resultado esperado

Con esta base deberías terminar con:
- navegación sólida
- interfaces reutilizables
- páginas consistentes
- API centralizada
- menos duplicación de código
- una app fácil de escalar
