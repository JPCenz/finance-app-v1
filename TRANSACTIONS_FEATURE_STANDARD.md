# Transactions Feature Draft

Este documento es el borrador estándar para la feature `transactions`. Toma como referencia la estructura de `ACCOUNTS_FEATURE_STANDARD.md`, pero adapta el patrón al caso de uso principal de la app: registrar, filtrar, ver y editar transacciones de cuentas.

## Objetivo

La feature `transactions` sigue un patrón feature-first:

- `app/(app)/transactions` define las páginas de la ruta.
- `features/transactions` concentra tipos, API y componentes del dominio.
- La página principal es una vista de trabajo: filtros, tabla y acciones rápidas.

La idea es que el usuario pueda operar transacciones sin salir del contexto del listado.

## Alcance del borrador

Este borrador está pensado para implementarse en dos partes:

### Parte 1: flujo global de transacciones

La aplicación expone una vista central de transacciones para gestionar todo el registro financiero desde un solo lugar.

Incluye:

- listado general
- filtros
- creación
- edición
- eliminación
- detalle rápido y detalle completo

### Parte 2: flujo contextual por cuenta

La misma feature debe poder usarse desde una cuenta específica para crear o revisar transacciones con `accountId` preseleccionado.

Incluye:

- abrir el formulario desde `accounts/[id]`
- precargar `accountId`
- reutilizar el mismo CRUD sin duplicar formularios
- mantener un solo dominio de transactions

## Estructura propuesta

```txt
app/(app)/transactions/
├── page.tsx
└── [id]/
    └── page.tsx

app/(app)/accounts/[id]/
└── transactions/
    └── new/
        └── page.tsx  # opcional, solo si quieres ruta contextual explícita

features/transactions/
├── api.ts
├── types.ts
├── index.ts
└── components/
    ├── delete-transaction-confirm.tsx
    ├── transaction-create-form.tsx
    ├── transaction-detail-dialog.tsx
    ├── transaction-dialog.tsx
    ├── transaction-edit-form.tsx
    ├── transaction-filters.tsx
    ├── transaction-row-actions.tsx
    ├── transactions-manager.tsx
    ├── transactions-section.tsx
    └── transactions-table.tsx
```

## Decisión de diseño para esta feature

En `transactions` el patrón principal no es una pantalla dedicada para crear, sino un flujo de trabajo dentro del listado.

Por eso el estándar base propone:

- Filtros arriba.
- Tabla como centro de la vista.
- Botón principal de crear transacción dentro de la barra de acciones.
- Dialog para create/edit/detail.
- Página `[id]` para el detalle completo.

El mismo formulario debe poder abrirse desde una cuenta específica con `accountId` fijado, sin duplicar lógica.

## Regla UX para evitar errores en el flujo global

En el flujo global de `transactions` no se debe asignar una cuenta de manera implícita.

Reglas:

- `accountId` debe ser obligatorio en el formulario.
- el selector de cuenta debe ser visible y claro antes de guardar.
- el usuario debe elegir la cuenta manualmente en `/transactions`.
- no se debe preseleccionar una cuenta salvo que el flujo venga desde una cuenta concreta.
- si el usuario entra desde `accounts/[id]`, ahí sí se puede preseleccionar `accountId` porque existe contexto explícito.

Objetivo:

- evitar que una transacción termine asociada a la cuenta equivocada.
- diferenciar claramente el flujo global del flujo contextual.

## Estrategia de implementación por partes

### Parte 1: implementación del flujo global

Objetivo:

- dejar operativa la vista central de transacciones
- permitir crear, editar, eliminar y ver detalles desde el listado

Entregables:

- `app/(app)/transactions/page.tsx`
- `app/(app)/transactions/[id]/page.tsx`
- `features/transactions/types.ts`
- `features/transactions/api.ts`
- `features/transactions/components/transaction-filters.tsx`
- `features/transactions/components/transactions-table.tsx`
- `features/transactions/components/transaction-dialog.tsx`
- `features/transactions/components/transaction-create-form.tsx`
- `features/transactions/components/transaction-edit-form.tsx`
- `features/transactions/components/transactions-manager.tsx`
- `features/transactions/components/transactions-section.tsx`

### Parte 2: implementación del flujo contextual por cuenta

Objetivo:

- reutilizar el mismo CRUD desde una cuenta concreta
- abrir el formulario con `accountId` preseleccionado
- ofrecer navegación contextual sin romper la vista global

Entregables:

- botón de nueva transacción dentro de `accounts/[id]`
- soporte para `accountId` inicial en el form de creación
- opcionalmente una ruta contextual `accounts/[id]/transactions/new`
- ajuste visual de la tabla o del dialog para mostrar la cuenta origen cuando corresponda

## Responsabilidad de cada capa

### `app/(app)/transactions/page.tsx`

Esta página es la entrada principal SSR del listado de transacciones.

Responsabilidades:

- Hacer el fetch inicial de transacciones en servidor.
- Traer datos auxiliares si hacen falta para construir la vista, como cuentas y categorías.
- Renderizar el header, la barra de filtros y la sección principal.
- Conectar la lista con el manager interactivo.

Regla adicional:

- Desde esta vista el usuario elige manualmente la cuenta en el formulario cuando crea una transacción.

Regla:

- La página define el contexto inicial.
- La feature decide cómo se filtra, crea y edita.

### `app/(app)/transactions/[id]/page.tsx`

Esta ruta sirve para ver el detalle completo de una transacción.

Responsabilidades:

- Cargar una transacción puntual.
- Mostrar la información en modo lectura.
- Permitir volver al listado.

Regla:

- Si el detalle crece, esta pantalla puede reutilizar el mismo componente de detalle que el dialog.

### `features/transactions/types.ts`

Contiene los tipos del dominio.

Piezas esperadas:

- `TransactionType`
- `PaymentMethod`
- `Transaction`
- `TransactionRequest`
- `TransactionFormValues`
- tipos auxiliares para filtros o detalle si hacen falta

Regla:

- Si la UI necesita saber la forma de una transacción, debe salir de aquí o del contrato backend.

### `features/transactions/api.ts`

Centraliza las llamadas HTTP del dominio.

Responsabilidades:

- `getTransactions(params)`
- `getTransaction(id)`
- `createTransaction(data)`
- `updateTransaction(id, data)`
- `deleteTransaction(id)`

Dependencias habituales:

- `accounts` para mostrar nombres de cuenta.
- `categories` para mostrar nombre, color e ícono.

Regla:

- Los componentes no deberían llamar `fetch` directo si la operación ya existe en `api.ts`.

### `features/transactions/index.ts`

Es el barrel de exportación pública.

Responsabilidades:

- Reexportar tipos.
- Reexportar API.
- Exponer componentes que forman parte de la interfaz pública del feature.

### `features/transactions/components/transactions-manager.tsx`

Es el controlador de estado de la lista.

Responsabilidades:

- Guardar el estado local de transacciones.
- Manejar filtros, selección y navegación de acciones.
- Abrir y cerrar dialogs de create, edit, detail y delete.
- Ejecutar create, update y delete.
- Mostrar toasts o feedback de operación.

Patrón:

- Estado + llamadas API + callbacks.
- Puede exponer un ref para abrir creación o detalle desde afuera.

Regla:

- Si una acción cambia datos o coordina varios componentes, vive aquí.

### `features/transactions/components/transaction-dialog.tsx`

Es la pieza de coordinación visual entre create y edit.

Responsabilidades:

- Mostrar `TransactionCreateForm` o `TransactionEditForm`.
- Resolver si la acción es create o edit.
- Encapsular el flujo del formulario principal.

Regla:

- No debe tener lógica de negocio compleja.
- Solo decide qué formulario renderizar y con qué estado.

### `features/transactions/components/transaction-create-form.tsx`

Formulario pequeño para alta.

Responsabilidades:

- Declarar su esquema Zod.
- Manejar campos iniciales.
- Emitir valores tipados al submit.

Comportamiento esperado:

- `accountId` debe ser obligatorio.
- el form debe aceptar un valor inicial de `accountId` para cuando venga desde una cuenta
- si el flujo es global, `accountId` se elige manualmente en un select visible antes de guardar
- si el flujo es contextual, `accountId` puede venir preseleccionado y bloqueado o editable según la UX que definas
- el form no debe inferir la cuenta por defecto sin contexto explícito

Campos típicos esperados:

- `accountId`
- `categoryId`
- `description`
- `amount`
- `transactionType`
- `paymentMethod`
- `transactionDate`
- `notes`
- `receiptUrl`
- `cardLastFourDigits`
- `tags`

Regla:

- Solo crea transacciones.
- No mezcla lógica de edición ni detalles históricos.

### `features/transactions/components/transaction-edit-form.tsx`

Formulario pequeño para edición.

Responsabilidades:

- Declarar su esquema Zod.
- Precargar valores actuales.
- Respetar restricciones del backend o del negocio.

Regla:

- Si el backend restringe qué campos se pueden editar luego de cierto tiempo, el formulario debe reflejarlo.

### `features/transactions/components/transaction-filters.tsx`

Es la barra de filtros de la lista.

Responsabilidades:

- Filtrar por fecha.
- Filtrar por categorías.
- Filtrar por tipo.
- Filtrar por método de pago.
- Buscar por descripción.
- Limpiar filtros.

Regla:

- La UI de filtros no debe mutar la tabla directamente.
- Debe emitir cambios de filtros hacia el manager o el hook de datos.

### `features/transactions/components/transactions-table.tsx`

Es la vista principal de datos.

Responsabilidades:

- Renderizar filas o cards de transacciones.
- Mostrar categoría, cuenta, monto, tipo y fecha.
- Disparar acciones de ver, editar y eliminar.

Regla:

- No debe hacer fetch.
- No debe mutar el estado global.
- Solo muestra y emite eventos.

### `features/transactions/components/transaction-row-actions.tsx`

Componente opcional para las acciones por fila.

Responsabilidades:

- Agrupar ver, editar y eliminar.
- Mantener la tabla más limpia.

### `features/transactions/components/transaction-detail-dialog.tsx`

Dialog para ver el detalle de una transacción sin salir del listado.

Responsabilidades:

- Mostrar la información completa de la transacción.
- Reutilizar el mismo layout de detalle que la página `[id]` si conviene.

Regla:

- Debe ser de solo lectura.

### `features/transactions/components/delete-transaction-confirm.tsx`

Confirmación de eliminación.

Responsabilidades:

- Pedir confirmación antes de borrar.
- Mostrar contexto mínimo de la transacción a eliminar.

Regla:

- La eliminación no debe ejecutarse sin confirmación explícita.

### `features/transactions/components/transactions-section.tsx`

Es el wrapper visual de la pantalla.

Responsabilidades:

- Mostrar el bloque principal de la feature.
- Conectar el botón de acción principal con el manager.
- Encapsular el patrón visual de la lista de transacciones.

Regla:

- Este wrapper representa el flujo global, no el contextual por cuenta.

Regla:

- Este componente no debería tener lógica de persistencia.

## Componentes base reutilizables

Estos son los bloques que puedes reutilizar en otras features, especialmente `accounts` y `categories`.

### 1. Manager

Úsalo cuando necesites:

- Estado local de entidad.
- Carga inicial desde API.
- Filtros y acciones de tabla.
- Crear, editar, eliminar y ver detalle.
- Coordinar varios dialogs.

Ejemplo conceptual:

```txt
page SSR → section → manager → filters/table → dialogs/forms
```

### 2. Filtros

Úsalos cuando la vista principal sea una tabla operativa.

Beneficio:

- Permiten reducir el dataset sin navegar fuera de la pantalla.
- Mantienen el listado como centro de la experiencia.

### 3. Dialog create / edit

Úsalos cuando la acción principal sea registrar rápido desde la misma pantalla.

Beneficio:

- Evita rutas extra para crear algo que el usuario hace repetidamente.
- Mantiene el contexto del listado.

### 4. Detail page + detail dialog

Úsalos cuando necesites dos superficies:

- una vista rápida dentro del listado
- una vista completa en ruta dedicada

### 5. Table / list component

Úsalo para:

- mostrar datos
- ordenar si aplica
- paginar si aplica
- disparar acciones

Regla:

- La tabla no debe contener lógica de persistencia.

### 6. Barrel export

Úsalo para evitar imports largos y mantener una API pública clara.

## Patrón recomendado para reutilizar

Cuando crees una feature nueva o adaptes otra, intenta seguir esta secuencia:

1. Definir tipos en `types.ts`.
2. Definir acceso a datos en `api.ts`.
3. Crear filtros si la pantalla es operativa.
4. Crear table/list component.
5. Crear create/edit forms separados si aplica.
6. Crear dialog de coordinación.
7. Crear manager para estado, filtros y acciones.
8. Crear section wrapper para la página.
9. Exponer todo desde `index.ts`.
10. Dejar la página SSR para orquestar datos iniciales.

## Recomendación de rutas para ambos flujos

### Flujo global

- `/transactions`
- `/transactions/[id]`

### Flujo contextual por cuenta

- `/accounts/[id]`
- opcionalmente `/accounts/[id]/transactions/new`

Si quieres evitar duplicación, también puedes abrir el mismo dialog de creación desde la página de cuenta y pasarle `accountId` como valor inicial.

## Reglas de validación y seguridad de contexto

- el flujo global siempre requiere selección explícita de cuenta.
- el flujo contextual puede heredar `accountId` desde la ruta o desde la cuenta activa.
- si una transacción no tiene `accountId`, no se debe permitir el submit.
- el selector debe mostrar suficiente contexto para evitar elegir la cuenta equivocada, idealmente nombre, tipo y saldo.
- la UI debe hacer evidente cuándo la cuenta está fija por contexto y cuándo es editable.

## Reglas de reutilización entre flujos

- usar un solo `TransactionCreateForm`
- usar un solo `TransactionEditForm`
- usar un solo `TransactionDialog`
- usar un solo `transactions-manager`
- variar solo el origen del `accountId`
- no duplicar la lógica de API ni de validación

## Convenciones que conviene respetar

- Los archivos de feature van en minúsculas con guiones.
- Los formularios deben tener validación Zod local.
- La UI no debe hacer fetch directamente si ya existe en `api.ts`.
- El SSR se usa en `page.tsx` para cargar datos iniciales.
- El estado interactivo vive en componentes cliente.
- Los componentes públicos del feature se exportan desde el barrel.

## Qué reutilizar de `accounts`

De la feature `accounts` puedes copiar el patrón base:

- `api.ts`
- `types.ts`
- `index.ts`
- `manager`
- `dialog`
- `create/edit forms`
- `section wrapper`

La diferencia en `transactions` es que además necesitas:

- `filters`
- `detail dialog`
- `delete confirm`
- `row actions`

## Resumen corto

Si quieres mantener consistencia, la regla base es:

- La página carga datos.
- La sección organiza la UI.
- Los filtros definen el contexto.
- El manager controla acciones.
- El dialog separa create y edit.
- Los forms validan y envían datos.
- La tabla muestra y dispara eventos.
- El barrel publica la API del feature.
