# PLAN DE DESARROLLO FRONTEND - APLICACIÓN DE FINANZAS

**Versión:** 1.0  
**Fecha:** Mayo 2, 2026  
**Stack:** Next.js 16 + React 19 + TypeScript + Tailwind + shadcn/ui + Recharts

---

## 📋 RESUMEN EJECUTIVO

Este documento define la estructura completa de páginas, componentes y interfaces de usuario necesarias para el frontend de la aplicación de finanzas personales/familiares.

**Estado del Backend:** Disponible con endpoints para Auth, Families, Accounts, Categories y Transactions.

---

## 🛣️ ESTRUCTURA DE RUTAS

### Rutas Públicas (Sin Autenticación)
```
/                    → Página de bienvenida / redirección
/auth/login          → Inicio de sesión
/auth/register       → Registro de nuevo usuario
```

### Rutas Protegidas (Requieren JWT Token)
```
/dashboard           → Dashboard principal (resumen financiero)
/transactions        → Listado y CRUD de transacciones
/transactions/[id]   → Detalle de transacción
/accounts            → Listado y CRUD de cuentas
/accounts/[id]       → Detalle de cuenta y gestión de miembros
/categories          → Listado y CRUD de categorías
/families            → Gestión de familia (miembros, datos)
/settings            → Configuración de perfil de usuario (futuro)
```

---

## 📄 PAGES (Páginas Principales)

### 1. **Auth Pages** 🔐

#### `app/auth/login/page.tsx`
**Propósito:** Autenticación de usuarios existentes

**Elementos:**
- Form con campos:
  - Email (validación: formato email)
  - Contraseña (validación: min 1 carácter)
- Botón "Iniciar Sesión"
- Link "¿No tienes cuenta? Regístrate"
- Link "¿Olvidaste tu contraseña?" (futuro)
- Mostrar errores de validación del backend (401, 400)
- Loading state durante petición

**States:**
- Idle
- Loading (desabilitar botón)
- Success → Guardar token JWT en localStorage → Redirect a `/dashboard`
- Error → Mostrar toast/alert con mensaje del backend

**API Integration:**
- `POST /auth/login` → LoginRequest (email, password)
- Response: AuthResponse (token, tokenType, expiresIn, userId, email, firstName, lastName, role)

---

#### `app/auth/register/page.tsx`
**Propósito:** Crear nueva cuenta y familia inicial

**Elementos:**
- Form con campos:
  - Email (validación: formato email, único)
  - Contraseña (validación: min 8, mayúscula, número, símbolo)
  - Confirmar Contraseña (debe coincidir)
  - Nombre (validación: no vacío)
  - Apellido (validación: no vacío)
  - Nombre de Familia (validación: no vacío)
  - Moneda (select: USD, EUR, ARS, MXN, etc)
- Botón "Crear Cuenta"
- Link "¿Ya tienes cuenta? Inicia sesión"
- Mostrar errores por campo (fieldErrors del backend)

**States:**
- Idle
- Loading
- Success → Guardar token → Redirect a `/dashboard`
- Error → Mostrar errores por campo

**API Integration:**
- `POST /auth/register` → RegisterRequest (email, password, firstName, lastName, familyName, currencyCode)
- Response: AuthResponse (igual que login)

---

### 2. **Dashboard** (`app/dashboard/page.tsx`)

**Propósito:** Vista principal de la aplicación, resumen financiero

**Componentes:**

#### 2.1 Header
- Logo / Nombre de app
- Nombre de familia actual
- Avatar del usuario
- Menu desplegable: Perfil, Configuración, Logout

#### 2.2 Sidebar (Navegación)
- **Sección Principal:**
  - Dashboard (home icon)
  - Transacciones
  - Cuentas
  - Categorías
  - Familia
- **Sección Secundaria:**
  - Configuración (futuro)
  - Logout

#### 2.3 Contenido Principal
**Tarjetas de Resumen (Cards):**
- **Tarjeta 1: Balance Total**
  - Monto principal (suma de todos los balances de cuentas)
  - Moneda
  - Icono billetera
  - Subtle trend indicador

- **Tarjeta 2: Ingresos Este Mes**
  - Monto (sum de transacciones INCOME del mes actual)
  - Variación respecto al mes anterior
  - Icono trending up (verde)

- **Tarjeta 3: Egresos Este Mes**
  - Monto (sum de transacciones EXPENSE del mes actual)
  - Variación respecto al mes anterior
  - Icono trending down (rojo)

- **Tarjeta 4: Ahorro**
  - Ingresos - Egresos del mes actual
  - Indicador positivo/negativo

**Gráficos:**
- **Gráfico 1: Gastos por Categoría (Pie/Donut)**
  - Top 5 categorías de egresos este mes
  - Tooltip con monto y porcentaje
  - Click para filtrar en página de transacciones

- **Gráfico 2: Ingresos vs Egresos (Line Chart)**
  - Últimos 6 meses
  - 2 líneas: ingresos (azul), egresos (rojo)
  - Tooltip con montos exactos

**Tabla: Últimas Transacciones**
- Columnas: Fecha | Descripción | Categoría | Monto | Tipo
- Max 5 filas
- Link "Ver todas" → `/transactions`
- Acciones: Ver detalle, Editar (si < 1 hora), Eliminar (solo admin/creador)

**Botón Flotante / Fixed**
- Botón grande "+ Nueva Transacción"
- Click → Abre modal/dialog de creación

**API Calls:**
- `GET /api/accounts` (listar cuentas para sumar balance)
- `GET /api/transactions?startDate=2026-05-01&endDate=2026-05-31` (transacciones del mes)
- `GET /api/families/current` (información de familia actual)
- `GET /api/categories` (para mapear IDs a nombres)

**Data Fetching:**
- React Query para caché automático
- Refetch cada 30s o manual con botón

---

### 3. **Transacciones** (`app/transactions/page.tsx`)

**Propósito:** Listar, filtrar, crear, editar y eliminar transacciones

#### 3.1 Componentes

**Barra de Filtros (Sticky Top):**
- **Date Range Picker**
  - From Date (input type="date")
  - To Date (input type="date")
  - Presets: Hoy, Última Semana, Este Mes, Último Mes, Este Año

- **Select Multiple: Categorías**
  - Dropdown con todas las categorías
  - Multi-select
  - Clear button

- **Select: Tipo de Transacción**
  - Options: Todos, Ingresos, Egresos
  - Default: Todos

- **Select: Método de Pago**
  - Options: Todos, Efectivo, Tarjeta Crédito, Tarjeta Débito, Transferencia, etc

- **Input: Búsqueda**
  - Search por descripción en tiempo real (debounce 300ms)

- **Botón Principal: + Nueva Transacción**
  - Click → Abre dialog CreateTransactionForm

- **Botón: Limpiar Filtros**

**Tabla de Datos (DataTable con sorting y paginación):**
- **Columnas:**
  - Fecha
  - Descripción
  - Categoría (con color/icono)
  - Monto (formatted con moneda)
  - Tipo (INCOME/EXPENSE, con color diferente)
  - Método de Pago
  - Creado Por (nombre usuario)
  - Acciones (Ver, Editar, Eliminar)

- **Paginación:**
  - Page size selector: 10, 25, 50, 100
  - Navigation: Prev, Page numbers, Next
  - Total de registros mostrado

- **Opciones cada fila:**
  - Eye icon → Abre TransactionDetailDialog
  - Edit icon → Abre EditTransactionForm (si es < 1 hora)
  - Trash icon → Abre ConfirmDeleteDialog

**Estados:**
- Loading: skeleton rows
- Empty: "No hay transacciones"
- Error: Toast con mensaje

**API Calls:**
- `GET /api/transactions?startDate=X&endDate=Y` (con filtros)
- `POST /api/transactions` (crear)
- `PUT /api/transactions/{id}` (editar, <1 hora desde creación)
- `DELETE /api/transactions/{id}` (soft delete)
- `GET /api/categories` (para nombres/colores)

---

### 4. **Detalle de Transacción** (`app/transactions/[id]/page.tsx`)

**Propósito:** Ver detalles completos de una transacción

**Contenido:**
- Información de la transacción (todos los campos en modo lectura)
- Botones:
  - Editar (visible si < 1 hora y es creador)
  - Eliminar
  - Volver

---

### 5. **Cuentas** (`app/accounts/page.tsx`)

**Propósito:** Listar, crear, editar y eliminar cuentas

#### 5.1 Componentes

**Botón Principal: + Nueva Cuenta**

**Grid / Cards de Cuentas:**
```
┌─────────────────────┐
│ Card de Cuenta      │
├─────────────────────┤
│ Nombre: Cuenta Por  │
│ Tipo: PERSONAL      │
│ Balance: $500.00    │
│ Moneda: USD         │
│ Creada: 2026-05-01  │
├─────────────────────┤
│ [Ver] [Editar] [❌] │
└─────────────────────┘
```

**Cada card:**
- Color según tipo (PERSONAL: azul, FAMILY: verde, JOINT: amarillo, SAVINGS: naranja, INVESTMENT: magenta)
- Icono según tipo
- Click en el card → Abre TransactionFilteredByAccount
- Menú de acciones:
  - Ver detalle
  - Editar
  - Eliminar

**API Calls:**
- `GET /api/accounts` (listar)
- `POST /api/accounts` (crear)
- `PUT /api/accounts/{id}` (editar)
- `DELETE /api/accounts/{id}` (eliminar)

---

### 6. **Detalle de Cuenta** (`app/accounts/[id]/page.tsx`)

**Propósito:** Ver información completa de cuenta y gestionar miembros

**Contenido:**

**Sección 1: Información de Cuenta**
- Nombre
- Tipo
- Descripción
- Balance
- Moneda
- Número de Cuenta
- Titular
- Fecha creación/última actualización

**Sección 2: Miembros (si es JOINT/FAMILY)**
- Tabla de usuarios con acceso:
  - Nombre | Rol | Acciones
  - Botón "+ Agregar Miembro"
  - Click en fila → Remove usuario (confirm dialog)

**Sección 3: Últimas Transacciones**
- Tabla mini (últimas 5)
- Link "Ver todas de esta cuenta"

**Botones de Control:**
- Editar
- Eliminar
- Volver

**API Calls:**
- `GET /api/accounts/{id}`
- `GET /api/accounts/{id}/members`
- `POST /api/accounts/{id}/members`
- `DELETE /api/accounts/{id}/members/{userId}`
- `GET /api/transactions?accountId={id}` (últimas transacciones)

---

### 7. **Categorías** (`app/categories/page.tsx`)

**Propósito:** Listar, crear, editar y eliminar categorías

#### 7.1 Componentes

**Tabs:**
- Tab 1: Gastos (EXPENSE)
- Tab 2: Ingresos (INCOME)

**Por cada tab:**

**Botón: + Nueva Categoría**

**Tabla de Categorías:**
- **Columnas:**
  - Icono (color picker)
  - Nombre
  - Descripción
  - Sistema? (badge "default" si es systemDefault)
  - Orden
  - Acciones (Editar, Eliminar si no es system default)

**Draggable rows** (bonus: reordenar mediante sortOrder)

**No se pueden eliminar las categorías por defecto**

**API Calls:**
- `GET /api/categories?type=EXPENSE` / `?type=INCOME`
- `POST /api/categories`
- `PUT /api/categories/{id}`
- `DELETE /api/categories/{id}` (solo si no es systemDefault)

---

### 8. **Familia** (`app/families/page.tsx`)

**Propósito:** Gestionar información de familia y miembros

**Contenido:**

**Sección 1: Información de Familia**
- Nombre
- Descripción (editable)
- Moneda
- Código de familia (para invitar)
- Fecha creación

**Botón: Editar Información**

**Sección 2: Miembros de Familia**
- Tabla:
  - Nombre | Email | Rol | Ingreso a familia | Acciones
  - Roles: ADMIN (solo owner), MEMBER
  - Acciones: Ver, Cambiar rol (solo ADMIN puede), Eliminar (solo ADMIN)

**Botón: + Invitar Miembro** (futuro: generar link de invitación)

**API Calls:**
- `GET /api/families/current`
- `PUT /api/families/{id}` (editar familia)

---

## 🧩 COMPONENTES REUTILIZABLES

### Componentes UI (shadcn/ui base)

```
components/ui/
├── alert.tsx                 # Alerts
├── badge.tsx                 # Badges
├── button.tsx                # Botones
├── card.tsx                  # Cards
├── checkbox.tsx              # Checkboxes
├── dialog.tsx                # Modales/Dialogs
├── dropdown-menu.tsx         # Menus desplegables
├── input.tsx                 # Inputs de texto
├── label.tsx                 # Labels
├── select.tsx                # Selects
├── separator.tsx             # Separadores
├── tabs.tsx                  # Tabs
└── table.tsx                 # Tablas
```

### Componentes Personalizados de Negocio

```
components/
├── auth/
│   ├── LoginForm.tsx         # Form de login
│   ├── RegisterForm.tsx      # Form de registro
│   └── ProtectedRoute.tsx    # Wrapper para rutas protegidas
│
├── dashboard/
│   ├── SummaryCard.tsx       # Card de resumen (ingresos/egresos/ahorro)
│   ├── BalanceCard.tsx       # Card de balance total
│   ├── ExpensesByCategory.tsx # Gráfico pie gastos por categoría
│   ├── IncomeVsExpense.tsx   # Gráfico línea ingresos vs egresos
│   └── RecentTransactions.tsx # Tabla últimas transacciones
│
├── transactions/
│   ├── TransactionFilters.tsx # Barra de filtros
│   ├── TransactionTable.tsx   # Tabla de transacciones
│   ├── TransactionForm.tsx    # Form crear/editar transacción
│   ├── TransactionDetailDialog.tsx # Dialog detalle transacción
│   └── DeleteTransactionConfirm.tsx # Dialog confirmación eliminar
│
├── accounts/
│   ├── AccountCard.tsx        # Card individual de cuenta
│   ├── AccountForm.tsx        # Form crear/editar
│   ├── AccountMembersTable.tsx # Tabla de miembros de cuenta
│   └── AddAccountMember.tsx   # Dialog agregar miembro
│
├── categories/
│   ├── CategoryTable.tsx      # Tabla de categorías
│   ├── CategoryForm.tsx       # Form crear/editar
│   └── CategoryColorPicker.tsx # Selector de color
│
├── families/
│   ├── FamilyInfo.tsx         # Info de familia
│   └── FamilyMembers.tsx      # Tabla de miembros
│
├── layout/
│   ├── Sidebar.tsx            # Sidebar de navegación
│   ├── Header.tsx             # Header superior
│   ├── UserMenu.tsx           # Menu de usuario (perfil, logout)
│   └── MainLayout.tsx         # Layout principal protegido
│
└── common/
    ├── LoadingSpinner.tsx     # Spinner de carga
    ├── EmptyState.tsx         # Estado vacío
    ├── ErrorBoundary.tsx      # Error boundary
    ├── ConfirmDialog.tsx      # Dialog de confirmación genérico
    └── Toast.tsx              # Notificación toast
```

---

## 📊 TIPOS Y INTERFACES TYPESCRIPT

```typescript
// Auth types
interface LoginRequest {
  email: string;
  password: string;
}

interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  familyName: string;
  currencyCode: string;
}

interface AuthResponse {
  token: string;
  tokenType: string;
  expiresIn: number;
  userId: number;
  email: string;
  firstName: string;
  lastName: string;
  role: "ADMIN" | "MEMBER";
}

// Family types
interface Family {
  id: number;
  code: string;
  name: string;
  description?: string;
  currencyCode: string;
  createdAt: string;
  updatedAt: string;
}

interface FamilyRequest {
  name: string;
  description?: string;
  currencyCode: string;
}

// Account types
type AccountType = "PERSONAL" | "FAMILY" | "JOINT" | "SAVINGS" | "INVESTMENT";

interface Account {
  id: number;
  name: string;
  description?: string;
  type: AccountType;
  balance: number;
  currency: string;
  accountNumber?: string;
  accountHolder?: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

interface AccountRequest {
  name: string;
  description?: string;
  type: AccountType;
  currency: string;
  balance?: number;
  accountNumber?: string;
  accountHolder?: string;
}

// Category types
type CategoryType = "EXPENSE" | "INCOME";

interface Category {
  id: number;
  name: string;
  description?: string;
  color?: string;
  iconName?: string;
  categoryType: CategoryType;
  systemDefault: boolean;
  active: boolean;
  sortOrder?: number;
  createdAt: string;
  updatedAt: string;
}

interface CategoryRequest {
  name: string;
  description?: string;
  color?: string;
  iconName?: string;
  categoryType: CategoryType;
  sortOrder?: number;
}

// Transaction types
type PaymentMethod = 
  | "CASH" 
  | "CREDIT_CARD" 
  | "DEBIT_CARD" 
  | "BANK_TRANSFER" 
  | "CHECK" 
  | "DIGITAL_WALLET" 
  | "CRYPTOCURRENCY" 
  | "OTHER";

type TransactionType = "INCOME" | "EXPENSE";

interface Transaction {
  id: number;
  accountId: number;
  categoryId: number;
  budgetId?: number;
  description: string;
  amount: number;
  transactionType: TransactionType;
  paymentMethod: PaymentMethod;
  transactionDate: string;
  notes?: string;
  receiptUrl?: string;
  cardLastFourDigits?: string;
  tags?: string;
  createdById: number;
  createdAt: string;
  updatedAt: string;
}

interface TransactionRequest {
  accountId: number;
  categoryId: number;
  description: string;
  amount: number;
  transactionType: TransactionType;
  paymentMethod: PaymentMethod;
  transactionDate: string;
  budgetId?: number;
  notes?: string;
  receiptUrl?: string;
  cardLastFourDigits?: string;
  tags?: string;
}

// API Error Response
interface ApiException {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  path: string;
  traceId: string;
  fieldErrors?: Array<{
    field: string;
    message: string;
  }>;
}
```

---

## 🎯 FLUJOS DE USUARIO PRINCIPALES

### Flujo 1: Registro e Ingreso Inicial
```
1. Usuario accede a /auth/register
2. Completa formulario (email, password, nombre, apellido, familia, moneda)
3. Click "Crear Cuenta"
4. Backend crea usuario + familia inicial
5. Token se guarda en localStorage
6. Redirect a /dashboard
7. Dashboard carga cuentas, categorías, transacciones
```

### Flujo 2: Crear Transacción
```
1. Usuario en dashboard click "+ Nueva Transacción" 
2. Abre modal/dialog TransactionForm
3. Selecciona: Cuenta, Categoría, Tipo (INCOME/EXPENSE), Monto, Método, Fecha
4. Ingresa: Descripción, Notas opcionales
5. Click "Guardar"
6. POST /api/transactions
7. Success → Cierra dialog, actualiza tabla (React Query invalidate)
8. Error → Muestra errores de validación por campo
```

### Flujo 3: Editar Transacción (< 1 hora)
```
1. Usuario ve transacción en tabla
2. Click ícono "Editar"
3. Pre-llena form con datos actuales
4. Permite editar: monto, descripción, categoría, notas
5. NO permite editar: tipo, fecha, cuenta
6. Click "Guardar"
7. PUT /api/transactions/{id}
8. Success / Error igual que crear
```

### Flujo 4: Crear Cuenta Compartida (JOINT)
```
1. Usuario en /accounts click "+ Nueva Cuenta"
2. Abre AccountForm
3. Ingresa: Nombre, Tipo (JOINT), Moneda, Balance inicial
4. Click "Crear"
5. POST /api/accounts
6. Redirect a /accounts/[id]
7. Click "+ Agregar Miembro"
8. Abre dialog AddAccountMember
9. Selecciona usuario por email/nombre
10. POST /api/accounts/{id}/members
11. Tabla de miembros se actualiza
```

---

## 🔐 AUTENTICACIÓN Y AUTORIZACIONES

### Token JWT Storage
- Guardar en `localStorage` bajo clave `authToken`
- Header para requests: `Authorization: Bearer {token}`
- Expiración: verificar `expiresIn` y refresh si es necesario

### Roles y Permisos
- **ADMIN:**
  - CRUD categorías
  - CRUD presupuestos (futuro)
  - Invitar/remover usuarios
  - Editar familia
  - Ver todas transacciones

- **MEMBER:**
  - Ver transacciones propias
  - Crear transacciones (en cuentas con acceso)
  - Ver reportes compartidos
  - No puede eliminar otros usuarios

### Protected Routes
- Usar middleware/wrapper ProtectedRoute
- Verificar presencia de token
- Si no hay token → redirect a `/auth/login`
- Validar token expiration en cada request important

---

## 📱 RESPONSIVE DESIGN

### Breakpoints
```
Mobile:  0px - 639px    (default, mobile-first)
Tablet:  640px - 1023px
Desktop: 1024px+
```

### Ajustes por breakpoint

**Mobile (< 640px):**
- Sidebar → Hamburger menu (drawer)
- Cards → stack vertical
- Tablas → scroll horizontal o cards stacked
- Modales → full height
- Fonts → más pequeños

**Tablet (640-1023px):**
- Sidebar → colapsable o mini
- Grid: 2 columnas
- Tablas → condensadas

**Desktop (1024px+):**
- Sidebar → siempre visible
- Grid: 3-4 columnas
- Tablas → todas las columnas visibles

---

## 🎨 TEMAS Y STYLING

**Colores por tipo:**
- PERSONAL: `#3B82F6` (azul)
- FAMILY: `#10B981` (verde)
- JOINT: `#F59E0B` (amarillo)
- SAVINGS: `#F97316` (naranja)
- INVESTMENT: `#8B5CF6` (púrpura)

**Colores transacciones:**
- INCOME: `#10B981` (verde)
- EXPENSE: `#EF4444` (rojo)

**Estados:**
- Success: verde (`#10B981`)
- Error: rojo (`#EF4444`)
- Warning: amarillo (`#F59E0B`)
- Info: azul (`#3B82F6`)

---

## 🚀 PLAN DE IMPLEMENTACIÓN (FASES)

### FASE 1: Setup y Auth (2-3 semanas)
- [ ] Configurar estructura de carpetas
- [ ] Setup de tipos TypeScript
- [ ] Crear API client (axios + React Query)
- [ ] Implementar LoginForm y RegisterForm
- [ ] Implementar ProtectedRoute middleware
- [ ] Token storage y header configuration
- [ ] Testing de auth flows

### FASE 2: Dashboard y Layout (1-2 semanas)
- [ ] Header con logout
- [ ] Sidebar navigation
- [ ] Layout principal
- [ ] Dashboard page con cards y gráficos
- [ ] Integración React Query
- [ ] Loading y error states

### FASE 3: Transacciones (2-3 semanas)
- [ ] TransactionTable con sorting/paging
- [ ] TransactionFilters
- [ ] TransactionForm (crear/editar)
- [ ] Delete confirmation
- [ ] Detail view
- [ ] Real-time filtering

### FASE 4: Otras Entidades (2-3 semanas)
- [ ] Accounts CRUD + Members
- [ ] Categories CRUD
- [ ] Families management
- [ ] Links entre pages

### FASE 5: Polish y Testing (1-2 semanas)
- [ ] Responsive design
- [ ] Test coverage (Vitest)
- [ ] Performance optimization
- [ ] Error handling mejorado
- [ ] Validaciones completas

---

## 📊 LIBRERÍAS CLAVE CONFIGURADAS

| Librería | Propósito | Versión |
|----------|-----------|---------|
| Next.js | Framework | 16.2.4 |
| React | UI Library | 19.2.4 |
| TypeScript | Type Safety | 5.x |
| Tailwind CSS | Styling | 4.x |
| shadcn/ui | UI Components | - |
| React Query (@tanstack) | Data Fetching | 8.21.3 |
| Recharts | Gráficos | 3.8.0 |
| Axios | HTTP Client | 1.15.2 |
| Zod | Validación | 4.4.2 |
| sonner | Toasts | 2.0.7 |
| lucide-react | Iconos | 1.14.0 |

---

## ✅ CHECKLIST DE IMPLEMENTACIÓN

**Auth:**
- [ ] Login page + form
- [ ] Register page + form
- [ ] JWT token management
- [ ] Protected routes
- [ ] Logout functionality

**UI/Layout:**
- [ ] Header component
- [ ] Sidebar component
- [ ] Main layout wrapper
- [ ] Responsive breakpoints
- [ ] Dark mode support (futuro)

**Dashboard:**
- [ ] Summary cards
- [ ] Balance card
- [ ] Pie chart (gastos por categoría)
- [ ] Line chart (ingresos vs egresos)
- [ ] Recent transactions table

**Transactions:**
- [ ] Transaction list page
- [ ] Filter bar (fecha, categoría, tipo, método)
- [ ] Data table with pagination
- [ ] Create transaction form/dialog
- [ ] Edit transaction form (disabled after 1 hour)
- [ ] Delete confirmation
- [ ] Transaction detail page

**Accounts:**
- [ ] Accounts list (cards or table)
- [ ] Create account form
- [ ] Account detail page
- [ ] Account members management
- [ ] Edit account form
- [ ] Delete account confirmation

**Categories:**
- [ ] Categories list (tabbed by EXPENSE/INCOME)
- [ ] Create category form
- [ ] Edit category form
- [ ] Delete category confirmation
- [ ] Color picker component
- [ ] Icon selector

**Families:**
- [ ] Family info display
- [ ] Edit family form
- [ ] Family members table
- [ ] Add member dialog
- [ ] Remove member confirmation

**Common Components:**
- [ ] Loading spinners
- [ ] Empty states
- [ ] Error boundaries
- [ ] Confirm dialogs
- [ ] Toast notifications
- [ ] Date range picker
- [ ] Multi-select filters

**API Integration:**
- [ ] axios client setup
- [ ] React Query configuration
- [ ] Error handling middleware
- [ ] Request/response interceptors
- [ ] Token refresh (futuro)

---

## 🔗 ENDPOINTS DEL BACKEND CONSUMIDOS

### Auth
- `POST /auth/register` - Registro
- `POST /auth/login` - Login

### Families
- `GET /api/families` - Listar familias
- `GET /api/families/current` - Familia actual
- `GET /api/families/{id}` - Obtener familia
- `PUT /api/families/{id}` - Actualizar familia

### Accounts
- `POST /api/accounts` - Crear cuenta
- `GET /api/accounts` - Listar cuentas
- `GET /api/accounts/{id}` - Obtener cuenta
- `PUT /api/accounts/{id}` - Actualizar cuenta
- `DELETE /api/accounts/{id}` - Eliminar cuenta
- `POST /api/accounts/{id}/members` - Agregar miembro
- `GET /api/accounts/{id}/members` - Listar miembros
- `DELETE /api/accounts/{id}/members/{userId}` - Remover miembro

### Categories
- `POST /api/categories` - Crear categoría
- `GET /api/categories` - Listar categorías
- `GET /api/categories/{id}` - Obtener categoría
- `PUT /api/categories/{id}` - Actualizar categoría
- `DELETE /api/categories/{id}` - Eliminar categoría

### Transactions
- `POST /api/transactions` - Crear transacción
- `GET /api/transactions` - Listar con filtros (startDate, endDate)
- `GET /api/transactions/{id}` - Obtener transacción
- `PUT /api/transactions/{id}` - Actualizar transacción
- `DELETE /api/transactions/{id}` - Eliminar transacción

---

## 📌 NOTAS Y CONSIDERACIONES

1. **Backend Limitations:**
   - No hay endpoints para presupuestos (budgets) en el OpenAPI actual
   - No hay endpoints para reportes complejos
   - No hay CRUD de perfil de usuario
   - Agregar estos cuando estén disponibles

2. **Frontend Features (Futuro):**
   - Presupuestos y alertas
   - Reportes avanzados (PDF export, gráficos complejos)
   - Perfil de usuario editable
   - Notificaciones en tiempo real (WebSocket)
   - Sincronización offline (PWA)
   - Integración con APIs externas (banco, categorización automática)

3. **Security:**
   - Validar token expiration
   - Refresh token implementation (futuro)
   - Proteger rutas en el cliente
   - CORS setup correcto en backend
   - Sanitizar inputs en forms

4. **Performance:**
   - React Query para caching automático
   - Code splitting por ruta
   - Image optimization
   - Virtual scrolling para tablas grandes
   - Debounce en búsquedas

5. **Error Handling:**
   - Mostrar errores de backend por campo (fieldErrors)
   - Toasts para acciones exitosas
   - Error boundaries para crashes
   - Logging en producción

---

## 📞 CONTACTOS Y REFERENCIAS

- **Backend OpenAPI:** `./openapi.yaml`
- **Project Spec:** `./prompts/project.md`
- **Stack Documentation:**
  - Next.js: https://nextjs.org/docs
  - shadcn/ui: https://ui.shadcn.com/
  - React Query: https://tanstack.com/query/latest
  - Recharts: https://recharts.org/

---

**Documento preparado para:** Frontend development phase  
**Estado:** LISTO PARA IMPLEMENTAR ✅
