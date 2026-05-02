# APLICACIÓN DE FINANZAS PERSONALES/FAMILIARES
## Documento de Características y Funcionalidades

**Versión:** 1.0  
**Fecha:** Abril 2024  
**Estado:** En Desarrollo  
**Plataforma:** Quarkus 3.32.3 + PostgreSQL + React 18

---

## 📊 VISIÓN GENERAL

Una aplicación web completa para gestionar finanzas personales y familiares, permitiendo:
- Registrar ingresos y egresos
- Categorizar gastos automáticamente
- Establecer presupuestos y alertas
- Visualizar reportes y tendencias
- Colaboración entre miembros de la familia
- Control de acceso por cuenta

**Público objetivo:** Familias, parejas, individuos que desean control financiero

---

## 🎯 MÓDULOS PRINCIPALES

### 1. AUTENTICACIÓN Y GESTIÓN DE USUARIOS

#### 1.1 Registro de Usuarios
- **Feature:** Crear cuenta nueva
- **Campos:** Email, contraseña, nombre, apellido
- **Validaciones:**
    - Email único y válido
    - Contraseña (min 8 caracteres, mayúscula, número, símbolo)
    - Nombre y apellido no vacíos
- **Resultado:** Usuario creado en BD, asignado a familia
- **API Endpoint:** `POST /api/auth/register`

#### 1.2 Login
- **Feature:** Autenticación con email/contraseña
- **Sistema:** JWT (JSON Web Token)
- **Token expira:** 24 horas
- **Remember me:** Opcional (extensible a 7 días)
- **API Endpoint:** `POST /api/auth/login`

#### 1.3 Perfil de Usuario
- **Feature:** Ver y editar información personal
- **Datos editables:** Nombre, apellido, avatar, contraseña
- **Datos no editables:** Email (único)
- **API Endpoints:**
    - `GET /api/users/profile` - Ver perfil
    - `PUT /api/users/profile` - Actualizar perfil
    - `PUT /api/users/password` - Cambiar contraseña

#### 1.4 Roles y Permisos
- **Rol ADMIN:**
    - Crear/editar/eliminar categorías
    - Crear/editar/eliminar presupuestos
    - Invitar/remover usuarios
    - Ver todas las transacciones

- **Rol MEMBER:**
    - Ver transacciones propias
    - Crear transacciones (solo en cuentas con acceso)
    - Ver reportes compartidos
    - No puede eliminar otros usuarios

---

### 2. GESTIÓN DE FAMILIAS Y CUENTAS

#### 2.1 Crear Familia
- **Feature:** Primera familia al registrarse
- **Campos:** Nombre, descripción (opcional), moneda (ISO 4217)
- **Monedas soportadas:** USD, EUR, ARS, MXN, CLP, etc.
- **API Endpoint:** `POST /api/families`
- POST   /api/families              → Crear familia (sin token requerido)
  GET    /api/families/current      → Obtener familia actual (autenticado)
  GET    /api/families/{id}         → Obtener familia por ID (autenticado)
  PUT    /api/families/{id}         → Actualizar familia (autenticado, solo propia

#### 2.2 Tipos de Cuentas
- **PERSONAL:** Gastos e ingresos personales (solo usuario)
- **FAMILY:** Gastos compartidos de toda la familia
- **JOINT:** Cuenta conjunta entre 2+ usuarios específicos
- **SAVINGS:** Cuenta de ahorro (no transacciones frecuentes)
- **INVESTMENT:** Cuenta de inversiones

#### 2.3 Crear Cuenta
- **Campos:**
    - Nombre (único por familia)
    - Tipo (PERSONAL / FAMILY / JOINT / SAVINGS / INVESTMENT)
    - Moneda
    - Titular (nombre del propietario)
    - Balance inicial (opcional)

- **API Endpoints:**
    - `POST /api/accounts` - Crear
    - `GET /api/accounts` - Listar
    - `GET /api/accounts/{id}` - Detalle
    - `PUT /api/accounts/{id}` - Editar
    - `DELETE /api/accounts/{id}` - Eliminar

#### 2.4 Gestionar Acceso a Cuentas
- **Feature:** Definir quién puede ver/registrar en cada cuenta
- **Para cuentas JOINT:** Múltiples usuarios con acceso
- **Para cuentas FAMILY:** Todos los miembros
- **Para cuentas PERSONAL:** Solo el propietario
- **API Endpoints:**
    - `POST /api/accounts/{id}/members` - Agregar usuario
    - `DELETE /api/accounts/{id}/members/{userId}` - Remover usuario
    - `GET /api/accounts/{id}/members` - Listar miembros

---

### 3. GESTIÓN DE CATEGORÍAS

#### 3.1 Crear Categorías
- **Feature:** Clasificación personalizada de gastos/ingresos
- **Campos:**
    - Nombre (único por familia)
    - Tipo: EXPENSE o INCOME
    - Color (HEX #RRGGBB)
    - Icono (nombre del ícono para UI)
    - Descripción (opcional)

- **Categorías por defecto (no eliminables):**
    - EXPENSE: Comida, Transporte, Servicios, Salud, Entretenimiento
    - INCOME: Sueldo, Bonus, Freelance, Otros

- **API Endpoints:**
    - `POST /api/categories` - Crear
    - `GET /api/categories` - Listar
    - `GET /api/categories/{id}` - Detalle
    - `PUT /api/categories/{id}` - Editar
    - `DELETE /api/categories/{id}` - Eliminar (si no es default)

---

### 4. REGISTRAR TRANSACCIONES

#### 4.1 Crear Transacción
- **Campos:**
    - Cuenta (FK) - en cuál cuenta
    - Categoría (FK) - clasificación
    - Tipo: INCOME o EXPENSE
    - Monto (siempre positivo, > 0)
    - Método de pago: CASH, CREDIT_CARD, DEBIT_CARD, BANK_TRANSFER, CHECK, DIGITAL_WALLET, CRYPTOCURRENCY, OTHER
    - Descripción (obligatoria)
    - Fecha (no puede ser futura)
    - Notas (opcional)
    - Recibo URL (opcional)
    - Últimos 4 dígitos de tarjeta (si es CREDIT_CARD o DEBIT_CARD)
    - Tags (opcional, separados por coma)

- **Validaciones:**
    - Monto > 0 (no negativos)
    - Fecha <= hoy
    - Descripción mín 3 caracteres
    - Usuario debe tener acceso a la cuenta

- **API Endpoints:**
    - `POST /api/transactions` - Crear
    - `GET /api/transactions` - Listar (con filtros)
    - `GET /api/transactions/{id}` - Detalle
    - `PUT /api/transactions/{id}` - Editar
    - `DELETE /api/transactions/{id}` - Eliminar (soft delete)

#### 4.2 Filtros en Transacciones
- **Por rango de fechas:** from, to
- **Por categoría:** categoryId
- **Por tipo:** INCOME, EXPENSE o ambos
- **Por método de pago:** paymentMethod
- **Por búsqueda:** descripción
- **Por cuenta:** accountId
- **Paginación:** page, size, sort

#### 4.3 Editar Transacción
- **Permitido:** Hasta 1 hora después de crear
- **Rastreo:** Se registra quién editó en audit_logs
- **Cambios permitidos:** Monto, descripción, notas, categoría
- **Cambios no permitidos:** Tipo (INCOME/EXPENSE), fecha

#### 4.4 Eliminar Transacción
- **Soft delete:** No se borra de BD, se marca como inactiva
- **Registro:** Se guarda en audit_logs qué se eliminó
- **Permiso:** Solo ADMIN o creador

---

### 5. GESTIÓN DE PRESUPUESTOS

#### 5.1 Crear Presupuesto
- **Campos:**
    - Nombre (Ej: "Comida Abril")
    - Categoría (opcional, si es null aplica a toda la familia)
    - Monto (límite de gasto)
    - Período: MONTHLY, QUARTERLY, YEARLY
    - Fecha inicio y fin
    - Umbral de alerta (%, default 80%)

- **Validaciones:**
    - Monto > 0
    - Fecha inicio <= fecha fin
    - Umbral entre 0-100%

- **API Endpoints:**
    - `POST /api/budgets` - Crear
    - `GET /api/budgets` - Listar activos
    - `GET /api/budgets/{id}` - Detalle
    - `PUT /api/budgets/{id}` - Editar
    - `DELETE /api/budgets/{id}` - Eliminar

#### 5.2 Alertas de Presupuesto
- **Feature:** Notificación cuando se alcanza umbral
- **Trigger:** Al registrar transacción que supera 80% (configurable)
- **Acción:**
    - En UI: Alert visual
    - En BD: Flag en budget
    - Opcional: Email (futuro)

#### 5.3 Estado de Presupuesto
- **Estados posibles:**
    - OK: Gasto < 80% del presupuesto
    - ALERT: Gasto entre 80-100%
    - EXCEEDED: Gasto > 100% del presupuesto

- **API Endpoint:** `GET /api/budgets/{id}/status`

---

### 6. REPORTES Y ANÁLISIS

#### 6.1 Resumen Mensual
- **Datos:**
    - Total ingresos (sum INCOME)
    - Total egresos (sum EXPENSE)
    - Balance neto (ingresos - egresos)
    - Cantidad de transacciones

- **API Endpoint:** `GET /api/reports/summary?month=2024-04`

#### 6.2 Gastos por Categoría
- **Mostrar:**
    - Categoría | Monto | % del total | Cantidad de txns

- **Filtros:**
    - Por mes (default mes actual)
    - Por año
    - Solo EXPENSE o ambos

- **Orden:** Por monto descendente

- **API Endpoint:** `GET /api/reports/by-category?month=2024-04&type=EXPENSE`

#### 6.3 Tendencias (Últimos 12 meses)
- **Mostrar:**
    - Gráfico de línea: ingresos vs egresos por mes
    - Tabla: mes | ingresos | egresos | balance

- **Análisis:**
    - Promedio mensual de ingresos
    - Promedio mensual de egresos
    - Mes con mayor gasto
    - Mes con mayor ingreso

- **API Endpoint:** `GET /api/reports/trends?months=12`

#### 6.4 Presupuesto vs Actual
- **Mostrar:**
    - Presupuesto | Gasto real | % usado | Estado

- **Orden:** Por % usado descendente

- **API Endpoint:** `GET /api/reports/budget-vs-actual`

#### 6.5 Gastos por Método de Pago
- **Mostrar:**
    - Método | Monto | % del total | Cantidad

- **Métodos:** CASH, CREDIT_CARD, DEBIT_CARD, BANK_TRANSFER, etc

- **API Endpoint:** `GET /api/reports/by-payment-method?month=2024-04`

#### 6.6 Análisis por Miembro (Familiar)
- **Mostrar:**
    - Miembro | Transacciones | Monto total | % del total familia

- **Filtro:** Por mes

- **API Endpoint:** `GET /api/reports/by-member?month=2024-04`

---

### 7. INTERFAZ DE USUARIO (FRONTEND - React)

#### 7.1 Páginas Principales

**Dashboard (Home)**
- Tarjetas resumen: Balance actual, Ingresos mes, Egresos mes
- Gráfico circular: Gastos por categoría
- Gráfico línea: Últimos 6 meses ingresos/egresos
- Alertas de presupuestos próximos a excederse
- Botón rápido "Nueva Transacción"

**Transacciones**
- Tabla con lista de transacciones
- Filtros: Rango fechas, categoría, tipo, método pago
- Búsqueda por descripción
- Paginación
- Acciones: Ver detalle, Editar, Eliminar

**Categorías**
- Lista de categorías por tipo (INCOME/EXPENSE)
- CRUD: Crear, editar, eliminar
- Color picker para cada categoría
- Selector de icono

**Presupuestos**
- Lista de presupuestos activos
- Estado visual (OK, ALERT, EXCEEDED)
- Barra de progreso % usado
- CRUD: Crear, editar, eliminar

**Reportes**
- Tab 1: Resumen mensual (ingresos/egresos/balance)
- Tab 2: Gastos por categoría (gráfico + tabla)
- Tab 3: Tendencias 12 meses (línea)
- Tab 4: Presupuesto vs Actual
- Tab 5: Método de pago
- Selector de mes/período

**Cuentas**
- Lista de cuentas con balance
- Tipo visual (icono/color)
- Balance actual
- Últimas transacciones
- Gestionar miembros (para JOINT)

**Usuarios/Familia**
- Lista de miembros
- Invite usuario (por email)
- Cambiar rol (ADMIN/MEMBER)
- Eliminar usuario

#### 7.2 Componentes Reutilizables

- **TransactionCard:** Mostrar transacción individual
- **BudgetBar:** Barra de progreso presupuesto
- **CategorySelect:** Dropdown de categorías
- **DateRange:** Selector rango de fechas
- **ConfirmDialog:** Diálogo de confirmación
- **Alert/Toast:** Notificaciones
- **Chart:** Componentes gráficos (Chart.js)
- **Loading:** Spinner de carga
- **Empty:** Estado vacío con mensaje

#### 7.3 Responsive Design
- Mobile-first design
- Breakpoints: 320px, 768px, 1024px, 1440px
- Menú hamburguesa en mobile
- Tablas scrolleables en mobile
- Gráficos responsive

---

## 🛠️ INFRAESTRUCTURA Y DEVOPS

### 8.1 Base de Datos
- **DBMS:** PostgreSQL 13+
- **Schema:** finances (separado)
- **Tablas:** 8 (families, users, accounts, account_members, categories, budgets, transactions, audit_logs)
- **Vistas:** 6 para reportes optimizados
- **Índices:** 24+ para performance

### 8.2 Backend API
- **Framework:** Quarkus 3.32.3
- **Language:** Java 21
- **ORM:** Hibernate JPA
- **Migrations:** Flyway
- **Auth:** JWT (SmallRye JWT)
- **Validation:** Hibernate Validator
- **Port:** 8080

### 8.3 Frontend
- **Framework:** React 18 + TypeScript
- **Build:** Vite
- **Styling:** TailwindCSS
- **HTTP:** Axios
- **State:** React Query
- **Charts:** Chart.js
- **Port:** 5173

### 8.4 Despliegue (Gratis)
- **Backend:** Render.com (750 hrs/mes gratis)
- **Frontend:** Vercel (gratis)
- **BD:** Neon.tech (3GB gratis)
- **CI/CD:** GitHub Actions (gratis)
- **Domain:** FreeDNS o DuckDNS (gratis)

---

## 📈 MÉTRICAS DE ÉXITO

- [ ] Usuarios activos mensuales: > 10
- [ ] Transacciones registradas: > 1000
- [ ] Presupuestos creados: > 50
- [ ] Uptime: > 99%
- [ ] Performance: < 2s carga página
- [ ] Score Lighthouse: > 80

---

## 🗓️ ROADMAP

### Fase 1: MVP (Semana 1-2) - 40 HORAS
- ✓ BD schema completo
- ✓ CRUD transacciones
- ✓ Login/Registro básico
- ✓ Dashboard simple
- ✓ Reportes básicos

### Fase 2: Producción (Semana 3-4) - 60 HORAS
- ✓ CRUD categorías y presupuestos
- ✓ Gestión de cuentas
- ✓ Reportes completos
- ✓ Testing (80% coverage)
- ✓ Deploy Render + Vercel

### Fase 3: Avanzado (Semana 5-6) - 50 HORAS
- ✓ Notificaciones email
- ✓ Export PDF/Excel
- ✓ Colaboración real-time
- ✓ Mobile app (React Native)
- ✓ Analytics avanzado

---

## ✅ CHECKLIST DE DESARROLLO

### Backend
- [ ] Modelos JPA (8 entidades)
- [ ] Repositories (CRUD)
- [ ] Services (lógica de negocio)
- [ ] REST Resources (endpoints)
- [ ] DTOs (input/output)
- [ ] Validaciones (Jakarta Validation)
- [ ] Exception Handler (errores)
- [ ] Security (JWT)
- [ ] Tests unitarios (80%)
- [ ] Tests integración (50%)

### Frontend
- [ ] Setup React + Vite + TypeScript
- [ ] Componentes base
- [ ] Páginas principales (7+)
- [ ] Forms y validaciones
- [ ] API integration (Axios)
- [ ] State management (React Query)
- [ ] Charts y gráficos
- [ ] Responsive design
- [ ] Authentication flow
- [ ] Tests (Vitest)

### BD
- [ ] Scripts SQL (migración)
- [ ] Índices optimizados
- [ ] Triggers (updated_at)
- [ ] Vistas (reportes)
- [ ] Constraints (integridad)

### DevOps
- [ ] Docker setup (backend)
- [ ] GitHub Actions (CI/CD)
- [ ] Deploy staging
- [ ] Deploy producción
- [ ] Monitoring
- [ ] Logs

---

## 🎯 CONCLUSIÓN

**Aplicación completa de finanzas** con:
- ✓ 7 módulos principales
- ✓ 30+ endpoints REST
- ✓ 6 reportes complejos
- ✓ Control granular de acceso
- ✓ 100% gratis en hosting
- ✓ MVP en 2 semanas

**Próximo paso:** Comenzar con entidades JPA y Repositories