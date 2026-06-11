Act as a senior software engineer and full-stack system architect.

You are building a production-ready **Sari-Sari Store POS, Inventory, Utang/Loan, Collection, Cash Flow, and Multi-Store Management System**.

The system must be designed as an **offline-first Progressive Web App** that can run on phones, tablets, and desktops. It should be deployed on **Vercel**, use **Firebase Firestore** as the cloud database, and use **IndexedDB with Dexie.js** for local offline storage.

The app must allow users to continue selling, recording collections, and updating local transactions even without internet. Once internet becomes available, the system must sync pending transactions to the cloud.

The system must support three role levels:

1. **Super Admin**
2. **Admin**
3. **User**

The system must also support multiple organizations and multiple stores.

The intended hierarchy is:

Super Admin
→ Organizations / Business Owners
→ Stores / Branches
→ Admin and User accounts

## 1. Project Goal

Build a lightweight but reliable sari-sari store management system for small Filipino neighborhood stores.

The system must support:

* Multi-organization management
* Multi-store / multi-branch management
* POS sales
* Cash sales
* Utang / credit sales
* Customer balance tracking
* Collection/payment recording
* Product management
* Store-specific inventory management
* Stock-in and stock adjustment
* Low-stock monitoring
* Offline transaction storage
* Sync to cloud when online
* Role-based access control
* Cash flow tracking
* Sales reports
* Inventory reports
* Collection reports
* Unpaid utang reports
* Platform-wide Super Admin reporting
* Organization-level Admin reporting
* Store-level User operations

The app should be simple enough for non-technical store owners and cashiers to use.

## 2. Recommended Tech Stack

Use the following stack unless a better alternative is clearly justified.

Frontend:

* React
* Vite
* TypeScript
* Tailwind CSS
* shadcn/ui
* React Hook Form
* Zod
* TanStack Query
* Dexie.js
* Recharts for reports/charts
* PWA support with service worker and web app manifest

Deployment:

* Vercel

Cloud Backend:

* Firebase Auth
* Firebase Firestore
* Firestore Security Rules
* Firebase Cloud Functions or Vercel API routes only when needed

Offline Storage:

* IndexedDB using Dexie.js

Sync:

* Local sync queue
* UUID-based records
* Manual sync
* Automatic sync
* Conflict review for inventory issues
* Store-specific and device-specific sync

## 3. Core Architecture

Design the system as:

**Offline-first, cloud-synced POS.**

The POS must not depend on a live internet connection.

The app must write important transactions to IndexedDB first, then sync to Firestore later.

Correct flow:

POS transaction
→ Save to IndexedDB
→ Update local inventory/customer balance
→ Add to sync queue
→ If online, sync to Firestore
→ If offline, keep pending
→ When online, sync pending records
→ Pull latest cloud data
→ Update local IndexedDB

Do not design the POS as:

POS transaction
→ Directly save to Firestore
→ Fail if internet is unavailable

The system should remain usable even with unstable mobile data or Wi-Fi.

## 4. User Role Hierarchy

The system has three roles:

1. **super_admin**
2. **admin**
3. **user**

## 5. Role Definitions

### Super Admin

The Super Admin manages the entire platform.

The Super Admin is not tied to one organization or one store.

Super Admin can:

* Access platform dashboard
* Manage all organizations
* Create organizations
* Edit organizations
* Suspend organizations
* Activate/deactivate organizations
* Manage all admins
* Manage all users
* View all stores
* View all inventory
* View all sales
* View all cash flow
* View all collections
* View all unpaid utang
* View platform-wide reports
* View organization-level reports
* View store-level reports
* View sync failures across the platform
* View platform audit logs
* Manage global settings
* Deactivate abusive or inactive accounts
* Investigate data issues

Recommended Super Admin behavior:

* Super Admin can view all operational data.
* Super Admin should not normally create POS sales.
* Super Admin should not normally edit store inventory unless emergency override is enabled.
* Every Super Admin action must be recorded in audit logs.

### Admin

The Admin is the organization owner or business owner.

An Admin can manage only their own organization and stores.

Admin can:

* Access organization dashboard
* Manage own organization profile
* Manage own stores
* Create stores/branches
* Edit stores/branches
* Manage users under own organization
* Assign users to stores
* Manage products
* Manage store-specific prices
* Manage store-specific inventory
* Add stock
* Adjust stock
* View stock movement history
* Create cash sales
* Create utang sales
* Override credit limits
* Void/cancel sales
* Manage customers
* View customer ledger
* Record collections
* Void collections
* View organization cash flow
* View store cash flow
* View consolidated reports across own stores
* View per-store reports
* Resolve sync conflicts for own organization
* View audit logs for own organization
* Change organization/store settings

Admin cannot:

* View other organizations
* Manage other organizations
* Manage Super Admin accounts
* Access platform-wide settings
* Access other organizations’ cash flow unless given Super Admin access

### User

The User is a cashier or store staff.

A User belongs to one or more assigned stores, but the MVP should assume one assigned store.

User can:

* Use POS for assigned store
* Create cash sales
* Create utang sales through POS only
* Search/view assigned store customers
* View assigned customer balances
* Record collections
* View products available in assigned store
* View assigned store stock availability
* View own daily sales summary
* View own collections summary
* Sync own pending transactions
* View sync status for assigned device/store

User cannot:

* Manage organizations
* Manage stores
* Manage users
* Add/edit/delete products
* Adjust stock
* Void sales
* Void collections
* Override credit limits
* View full reports
* View platform reports
* View other stores unless assigned
* Manually edit customer ledger
* Resolve sync conflicts
* Change system settings

## 6. Data Scope Rules

Use three scopes:

1. Platform scope
2. Organization scope
3. Store scope

### Platform Scope

Used by Super Admin.

Super Admin can access data across all organizations and stores.

### Organization Scope

Used by Admin.

Admin can access records where:

organization_id = admin.organization_id

### Store Scope

Used by User.

User can access records where:

organization_id = user.organization_id
AND store_id is one of the user’s assigned stores

For MVP:

organization_id = user.organization_id
AND store_id = user.default_store_id

## 7. Multi-Store Business Model

The system must support this hierarchy:

Super Admin
→ Organization A
→ Store A1
→ Store A2
→ Users

Super Admin
→ Organization B
→ Store B1
→ Store B2
→ Users

Example:

Super Admin: Platform Owner

Organization: Maria Mini Mart Group

Stores:

* Maria Store - Barangay A
* Maria Store - Barangay B

Users:

* Ana assigned to Barangay A
* Ben assigned to Barangay B
* Maria as Admin can access both stores

Ana must not see Store B inventory or sales.

Ben must not see Store A inventory or sales.

Maria can see both stores under her organization.

Super Admin can see all organizations and all stores.

## 8. Recommended RBAC Matrix

| Action                          |    Super Admin |             Admin | User |
| ------------------------------- | -------------: | ----------------: | ---: |
| View platform dashboard         |            Yes |                No |   No |
| Manage all organizations        |            Yes |                No |   No |
| Create organization             |            Yes |                No |   No |
| Suspend organization            |            Yes |                No |   No |
| Manage all admins               |            Yes |                No |   No |
| Manage all users                |            Yes |                No |   No |
| View all stores                 |            Yes |                No |   No |
| View all inventory              |            Yes |                No |   No |
| View all cash flow              |            Yes |                No |   No |
| View platform reports           |            Yes |                No |   No |
| View platform audit logs        |            Yes |                No |   No |
| Manage own organization         |            Yes |               Yes |   No |
| Manage own stores               |            Yes |               Yes |   No |
| Manage own users                |            Yes |               Yes |   No |
| View own organization reports   |            Yes |               Yes |   No |
| View own organization cash flow |            Yes |               Yes |   No |
| Manage products                 |            Yes |               Yes |   No |
| Manage inventory                |            Yes |               Yes |   No |
| Adjust stock                    | Emergency only |               Yes |   No |
| Use POS                         |       Optional |               Yes |  Yes |
| Create cash sale                |       Optional |               Yes |  Yes |
| Create utang sale               |       Optional |               Yes |  Yes |
| Override credit limit           |            Yes |               Yes |   No |
| Void sale                       |            Yes |               Yes |   No |
| Record collection               |            Yes |               Yes |  Yes |
| Void collection                 |            Yes |               Yes |   No |
| View assigned store inventory   |            Yes |               Yes |  Yes |
| View own daily sales            |            Yes |               Yes |  Yes |
| Resolve sync conflicts          |            Yes | Yes, own org only |   No |

## 9. Main System Modules

Build the app with these modules:

### Authentication

Features:

* Login
* Logout
* Session persistence
* Firebase Auth integration
* Role-based route protection
* Organization-aware access
* Store-aware access
* Device registration after first login
* Offline access only after successful online login and device setup

Offline login note:

* The user must log in online at least once.
* After the first successful login, the app may allow offline access using cached session/device credentials.
* Sensitive permission changes should require sync with the server once online.

### Super Admin Dashboard

Super Admin dashboard should show:

* Total organizations
* Active organizations
* Suspended organizations
* Total stores
* Total users
* Total Admins
* Total platform sales
* Total platform collections
* Total unpaid utang across platform
* Total inventory value across platform
* Low-stock alerts across stores
* Sync failures across platform
* Recent platform activity
* Recent Super Admin actions
* Organizations with issues

### Admin Dashboard

Admin dashboard should show:

* Today’s sales across own organization
* Today’s collections across own organization
* Total unpaid utang across own stores
* Low-stock items across own stores
* Total inventory value across own stores
* Pending sync count
* Sync failures for own stores
* Best-selling products
* Recent transactions
* Store selector
* Consolidated or per-store reporting mode

Admin must be able to switch between:

* All Stores
* Specific Store

### User Dashboard

User dashboard should show:

* POS shortcut
* Own daily sales
* Own collections
* Pending sync count
* Offline/online status
* Assigned store
* Sync status

### POS

Features:

* Product search
* Category filter
* Barcode-ready structure
* Cart management
* Quantity update
* Stock validation
* Cash payment
* Utang payment type
* Customer selection for utang
* Change computation
* Receipt screen
* Save transaction locally first
* Auto-deduct local stock
* Add transaction to sync queue
* Store-specific inventory only

POS must always use the active store context.

For User:

* active_store_id = user.default_store_id

For Admin:

* active_store_id = selected store

For Super Admin:

* POS should be disabled by default unless explicitly allowed.

### Products

There should be a product catalog and store-specific inventory/pricing.

Recommended structure:

* products = shared catalog within organization
* store_products = store-specific price, cost, stock, reorder level

Admin can:

* Add product
* Edit product
* Deactivate product
* Assign product to store
* Set store-specific cost price
* Set store-specific selling price
* Set store-specific reorder level
* Add barcode
* View product history

User can:

* View/search products assigned to their store only

Super Admin can:

* View all products
* View all store product records
* Audit product data
* Edit only if platform override is enabled

### Inventory

Inventory must be store-specific.

Admin can:

* Add stock
* Adjust stock
* Record damaged items
* Record expired items
* Record lost items
* View stock movement history
* View low-stock report
* Transfer stock between own stores, if enabled

User can:

* View assigned store stock only

Super Admin can:

* View all inventory
* View inventory by organization
* View inventory by store
* View low-stock issues across platform
* Edit inventory only with emergency override

### Customers

For MVP, customers should be store-specific.

Admin can:

* Add customer
* Edit customer
* Deactivate customer
* Set credit limit
* View full customer ledger
* View customer balances by store

User can:

* Search customer in assigned store
* View customer balance
* Add customer only if enabled by settings

Super Admin can:

* View customers for audit/reporting
* Search customers by organization/store
* Avoid editing customer records unless required

Future option:

* Allow shared customers across multiple stores under one organization.

### Utang / Loan

Utang is created through POS when payment type is credit.

Rules:

* Every credit sale creates a customer ledger debit.
* Every collection creates a customer ledger credit.
* Customer balance = total debit - total credit.
* Users cannot manually adjust utang.
* Admin can make adjustments with audit trail.
* Credit limit override requires Admin permission.
* Customer ledger must be scoped by organization_id and store_id.

For MVP:

* Utang is store-specific.
* A customer’s balance belongs to the store where the utang was created.

### Collections

Features:

* Search customer
* View outstanding balance
* Enter payment amount
* Save collection locally first
* Update local customer balance
* Create ledger credit
* Add to sync queue
* Generate payment receipt
* Store-specific collection records

User can record collections for assigned store only.

Admin can record collections for selected store.

Super Admin can view all collections.

### Cash Flow

Cash flow must be tracked per store, per organization, and platform-wide.

Cash flow sources:

* Cash sales
* Collections
* Cash-in adjustments
* Cash-out expenses
* Refunds
* Voided transactions
* Stock purchase expenses
* Other store expenses

Recommended cash flow modules:

* cash_drawers
* cash_movements
* expenses
* daily_cash_sessions

Cash flow should answer:

* How much cash should be in the drawer?
* How much came from sales?
* How much came from collections?
* How much was spent on stock purchases?
* How much was spent on expenses?
* What is the expected end-of-day cash?

User can:

* View own cash session
* Close own daily cash session if enabled
* Record sales and collections

Admin can:

* View all cash flow under own organization
* View per-store cash flow
* View consolidated cash flow
* Approve expenses
* Adjust cash drawer with audit log

Super Admin can:

* View platform-wide cash flow
* View organization cash flow
* View store cash flow
* Audit suspicious cash activity

### Reports

Super Admin reports:

* Platform sales report
* Platform collections report
* Platform unpaid utang report
* Platform inventory value report
* Organization performance report
* Store performance report
* Cash flow across all organizations
* Sync failure report
* User activity report
* Audit log report

Admin reports:

* Daily sales
* Monthly sales
* Sales by store
* Sales by cashier
* Sales by product
* Inventory value
* Low-stock products
* Stock movement report
* Customer balance report
* Collection report
* Unpaid utang report
* Gross profit report
* Cash flow report
* Store comparison report
* Consolidated organization report

User reports:

* Own daily sales summary
* Own collections summary
* Own cash session summary

### Sync Management

Features:

* Show online/offline status
* Show pending sync count
* Show failed sync count
* Manual Sync Now button
* Auto-sync when connection returns
* Retry failed sync
* Store-specific sync queue
* Device-specific sync queue
* Sync conflict review for Admin and Super Admin

## 10. Database Design

Use UUID primary keys for all major tables because records may be created offline before reaching the server.

Every major operational table should include:

* id
* organization_id
* store_id, if store-specific
* device_id, when applicable
* created_by
* created_at
* updated_at
* sync_status, where applicable

Super Admin records may have:

* organization_id = null
* store_id = null

## 11. Required Cloud Tables

Create Firestore collections for:

* organizations
* stores
* profiles
* user_store_access
* devices
* categories
* products
* store_products
* customers
* sales
* sale_items
* inventory_movements
* customer_ledger
* collections
* cash_drawers
* cash_movements
* expenses
* daily_cash_sessions
* sync_logs
* sync_conflicts
* audit_logs
* settings

## 12. Table Definitions

### organizations

Fields:

* id
* name
* owner_profile_id
* status
* subscription_status
* created_at
* updated_at

Status values:

* active
* suspended
* inactive

### stores

Fields:

* id
* organization_id
* store_name
* address
* contact_number
* status
* created_at
* updated_at

Status values:

* active
* inactive

### profiles

Fields:

* id
* auth_user_id
* organization_id
* default_store_id
* full_name
* role
* status
* created_at
* updated_at

Role values:

* super_admin
* admin
* user

Status values:

* active
* inactive
* suspended

For Super Admin:

* organization_id = null
* default_store_id = null
* role = super_admin

For Admin:

* organization_id = assigned organization
* default_store_id = optional
* role = admin

For User:

* organization_id = assigned organization
* default_store_id = assigned store
* role = user

### user_store_access

Fields:

* id
* profile_id
* organization_id
* store_id
* role
* status
* created_at
* updated_at

Use this table to assign users or admins to stores.

For MVP:

* Admin may have access to all stores in own organization.
* User may have access to one store.

### devices

Fields:

* id
* organization_id
* store_id
* device_name
* device_identifier
* registered_by
* last_sync_at
* status
* created_at
* updated_at

Each offline POS device should be tied to a store.

### categories

Fields:

* id
* organization_id
* name
* description
* is_active
* created_at
* updated_at

### products

This is the organization-level product catalog.

Fields:

* id
* organization_id
* category_id
* name
* barcode
* unit
* description
* is_active
* created_at
* updated_at

### store_products

This is the store-specific inventory and pricing table.

Fields:

* id
* organization_id
* store_id
* product_id
* cost_price
* selling_price
* stock_quantity
* reorder_level
* is_active
* created_at
* updated_at

### customers

For MVP, customers are store-specific.

Fields:

* id
* organization_id
* store_id
* name
* phone
* address
* credit_limit
* current_balance
* is_active
* created_at
* updated_at

### sales

Fields:

* id
* organization_id
* store_id
* device_id
* transaction_no
* customer_id
* sale_type
* total_amount
* amount_paid
* change_amount
* balance_amount
* payment_status
* cash_session_id
* created_by
* created_at
* updated_at

sale_type values:

* cash
* credit

payment_status values:

* paid
* partial
* unpaid
* voided

### sale_items

Fields:

* id
* organization_id
* store_id
* sale_id
* product_id
* store_product_id
* quantity
* unit_price
* cost_price
* subtotal
* created_at

### inventory_movements

Fields:

* id
* organization_id
* store_id
* product_id
* store_product_id
* movement_type
* quantity
* reference_type
* reference_id
* device_id
* created_by
* created_at

movement_type values:

* stock_in
* sale_out
* credit_sale_out
* adjustment
* damage
* expired
* return
* transfer_in
* transfer_out

### customer_ledger

Fields:

* id
* organization_id
* store_id
* customer_id
* transaction_type
* reference_type
* reference_id
* debit
* credit
* balance_after
* device_id
* created_by
* created_at

transaction_type values:

* utang
* payment
* adjustment

### collections

Fields:

* id
* organization_id
* store_id
* customer_id
* amount_paid
* payment_method
* reference_no
* cash_session_id
* device_id
* received_by
* created_at

payment_method values:

* cash
* gcash
* maya
* bank_transfer
* other

### cash_drawers

Fields:

* id
* organization_id
* store_id
* name
* status
* created_at
* updated_at

### daily_cash_sessions

Fields:

* id
* organization_id
* store_id
* cash_drawer_id
* opened_by
* closed_by
* opening_cash
* expected_cash
* actual_closing_cash
* variance
* status
* opened_at
* closed_at

status values:

* open
* closed
* reviewed

### cash_movements

Fields:

* id
* organization_id
* store_id
* cash_session_id
* movement_type
* amount
* reference_type
* reference_id
* remarks
* created_by
* created_at

movement_type values:

* sale_cash_in
* collection_cash_in
* cash_in
* cash_out
* expense
* refund
* adjustment

### expenses

Fields:

* id
* organization_id
* store_id
* expense_category
* amount
* payment_method
* remarks
* approved_by
* created_by
* created_at

### sync_logs

Fields:

* id
* organization_id
* store_id
* device_id
* sync_started_at
* sync_completed_at
* status
* pending_count
* success_count
* failed_count
* error_message
* created_at

### sync_conflicts

Fields:

* id
* organization_id
* store_id
* device_id
* conflict_type
* entity_type
* entity_id
* description
* status
* resolved_by
* resolved_at
* created_at

status values:

* open
* resolved
* ignored

### audit_logs

Fields:

* id
* actor_profile_id
* actor_role
* organization_id
* store_id
* action
* entity_type
* entity_id
* old_value
* new_value
* ip_address
* user_agent
* created_at

Examples of audit log actions:

* super_admin_viewed_cash_flow
* super_admin_suspended_organization
* super_admin_deactivated_user
* admin_adjusted_stock
* admin_voided_sale
* user_created_sale
* user_recorded_collection
* sync_conflict_resolved

### settings

Fields:

* id
* organization_id
* store_id
* setting_key
* setting_value
* created_at
* updated_at

Use organization-level settings when store_id is null.

Use store-level settings when store_id is present.

## 13. Offline Database Design

Use Dexie.js with IndexedDB.

Local tables should include:

* local_organizations
* local_stores
* local_profiles
* local_user_store_access
* local_devices
* local_categories
* local_products
* local_store_products
* local_customers
* local_sales
* local_sale_items
* local_inventory_movements
* local_customer_ledger
* local_collections
* local_cash_drawers
* local_cash_movements
* local_daily_cash_sessions
* local_expenses
* local_settings
* sync_queue

The POS must read from local IndexedDB, not directly from Firestore.

Every local operational record must include:

* organization_id
* store_id
* device_id, when applicable
* sync_status

The local database must only download data the logged-in user is allowed to access.

For User:

* Download assigned store data only.

For Admin:

* Download selected store or all own organization stores, depending on app settings.

For Super Admin:

* Do not download all platform data to IndexedDB by default.
* Super Admin views should query online unless specific offline admin mode is implemented.

## 14. Local sync_queue Table

The sync_queue table exists only in IndexedDB.

Fields:

* id
* organization_id
* store_id
* device_id
* entity_type
* entity_id
* action
* payload
* status
* retry_count
* error_message
* created_at
* synced_at

status values:

* pending
* syncing
* synced
* failed

The sync queue must be store-specific and device-specific.

## 15. Sync Logic

Implement a sync engine.

Sync should:

1. Detect internet connection.
2. Read pending records from sync_queue.
3. Group pending records by organization_id and store_id.
4. Upload records to Firestore in the correct order.
5. Use idempotent upserts based on UUIDs.
6. Mark successful records as synced.
7. Mark failed records as failed with error_message.
8. Pull latest allowed data from Firestore.
9. Update local IndexedDB.
10. Log sync attempt in sync_logs.
11. Create sync_conflicts when conflicts occur.

Recommended upload order:

1. Customers
2. Sales
3. Sale items
4. Inventory movements
5. Customer ledger
6. Collections
7. Cash movements
8. Expenses
9. Adjustments

Use idempotent sync.

If the same UUID already exists in Firestore, do not duplicate it.

## 16. Inventory Conflict Rule

Allow offline sales, but inventory conflicts must be reviewed after sync.

If synced inventory movements result in negative stock, do not delete transactions.

Instead:

* Save the transactions
* Flag the product as needing review
* Create sync_conflicts record
* Show the conflict in Sync Conflicts
* Allow Admin to create a stock adjustment
* Allow Super Admin to view the conflict

Inventory movements should be treated as the audit trail.

Product stock should be recalculable from inventory_movements.

## 17. Business Rules

Implement these rules:

1. A sale cannot be completed if local stock is insufficient.
2. Every sale must have at least one sale item.
3. Every completed sale must deduct local inventory.
4. Every inventory deduction must create an inventory movement.
5. Cash sales are marked as paid.
6. Credit sales increase customer balance.
7. Every credit sale creates a customer ledger debit.
8. Every collection decreases customer balance.
9. Every collection creates a customer ledger credit.
10. Users cannot manually adjust customer ledger.
11. Users cannot adjust inventory.
12. Users cannot void transactions.
13. Admin voids should not delete records; use void status.
14. Super Admin overrides must be audit logged.
15. All restricted actions should be recorded in audit logs.
16. Customer balances should be recalculable from customer_ledger.
17. Product stock should be recalculable from inventory_movements.
18. Sales must always be store-specific.
19. Inventory must always be store-specific.
20. Utang must be store-specific for MVP.
21. Cash flow must be store-specific and organization-reportable.
22. User access must always be scoped to assigned store.
23. Admin access must always be scoped to own organization.
24. Super Admin access must always be treated as platform-level and audit-sensitive.

## 18. Cash Flow Rules

Every cash sale must create a cash movement:

movement_type = sale_cash_in

Every cash collection must create a cash movement:

movement_type = collection_cash_in

Every expense must create a cash movement:

movement_type = expense

Every manual cash adjustment must create a cash movement:

movement_type = adjustment

Daily cash session expected cash should be computed as:

opening_cash

* cash sales
* cash collections
* cash in

- cash out
- expenses
- refunds
  = expected_cash

If actual_closing_cash does not equal expected_cash, record variance.

## 19. UI Requirements

Use a clean, mobile-first design.

The app should work well on phones.

Use large buttons for POS actions.

Important UI states:

* Online
* Offline Mode
* Syncing
* Synced
* Pending Sync
* Sync Failed
* Low Stock
* Credit Limit Exceeded
* Admin Approval Required
* Store Selected
* Organization Suspended
* Access Denied
* Cash Session Open
* Cash Session Closed

POS page must be fast and simple.

Suggested POS layout:

* Product search at top
* Product grid/list
* Cart panel
* Total amount
* Payment type selection
* Complete sale button
* Current store indicator
* Sync status indicator

For phones:

* Use bottom navigation
* Keep POS actions thumb-friendly
* Avoid crowded tables
* Use cards for product/customer lists
* Show store name clearly
* Show offline/sync status clearly

## 20. Routes

Use protected routes.

Common routes:

* /login
* /offline
* /access-denied

Super Admin routes:

* /super-admin/dashboard
* /super-admin/organizations
* /super-admin/admins
* /super-admin/users
* /super-admin/stores
* /super-admin/inventory
* /super-admin/cash-flow
* /super-admin/reports
* /super-admin/sync-conflicts
* /super-admin/audit-logs
* /super-admin/system-settings

Admin routes:

* /admin/dashboard
* /admin/stores
* /admin/products
* /admin/inventory
* /admin/customers
* /admin/utang
* /admin/collections
* /admin/cash-flow
* /admin/reports
* /admin/users
* /admin/settings
* /admin/sync-conflicts
* /admin/audit-logs

User routes:

* /pos
* /collections
* /customers/search
* /inventory/view
* /sales/my-daily-summary
* /cash-session
* /sync

## 21. Route Access Rules

Super Admin:

* Can access /super-admin/*
* Should not access store POS routes by default unless override is enabled

Admin:

* Can access /admin/*
* Can access POS for selected store if allowed
* Cannot access /super-admin/*

User:

* Can access /pos
* Can access assigned store operations
* Cannot access /admin/*
* Cannot access /super-admin/*

## 22. PWA Requirements

The app must be installable as a PWA.

Implement:

* Web app manifest
* App icons
* Theme color
* Standalone display mode
* Service worker
* Offline app shell caching
* Offline fallback page
* IndexedDB persistence

The service worker should cache app files, but business data should be stored in IndexedDB.

The app should work on:

* Android Chrome
* iOS Safari as Add to Home Screen
* Desktop browsers

Offline support must include:

* Loading the POS screen
* Viewing cached products
* Creating sales
* Creating credit sales
* Recording collections
* Updating local stock
* Updating local customer balance
* Queuing sync records

Online-only features may include:

* First-time login
* User management
* Organization management
* Super Admin reports
* Platform-wide analytics
* Subscription/billing features

## 23. Security Requirements

Use Firebase Auth.

Use Row Level Security.

Every query must be scoped properly.

Super Admin:

* Can access all organizations and stores

Admin:

* Can access only their own organization

User:

* Can access only their assigned store

Do not expose service role keys in the frontend.

Sensitive operations should use secure backend functions if needed.

Examples of sensitive operations:

* Creating organizations
* Suspending organizations
* Creating Admin users
* Changing roles
* Super Admin inventory override
* Voiding sales
* Adjusting customer ledger
* Adjusting inventory
* Resolving sync conflicts

## 24. Firestore Security Rules Concept

Implement Row Level Security based on profile role.

Concept:

Super Admin can read/manage all records.

Admin can read/manage records where:

record.organization_id = admin.organization_id

User can read/use records where:

record.organization_id = user.organization_id
AND record.store_id is in user_store_access

For MVP:

record.store_id = user.default_store_id

Do not rely only on frontend checks.

RBAC must be enforced both in:

1. Frontend permission guards
2. Backend/Firestore Security Rules policies

## 25. Permission Object Example

Use a frontend permission map similar to this:

```ts
export const permissions = {
  super_admin: {
    canAccessPlatformDashboard: true,
    canManageOrganizations: true,
    canSuspendOrganizations: true,
    canManageAllAdmins: true,
    canManageAllUsers: true,
    canViewAllStores: true,
    canViewAllInventory: true,
    canViewAllCashFlow: true,
    canViewPlatformReports: true,
    canViewPlatformAuditLogs: true,
    canManageSystemSettings: true,
    canResolveAllSyncConflicts: true,

    canUsePOS: false,
    canCreateSales: false,
    canAdjustInventory: false,
  },

  admin: {
    canAccessPlatformDashboard: false,
    canManageOrganizations: false,
    canSuspendOrganizations: false,
    canManageAllAdmins: false,
    canManageAllUsers: false,

    canManageOwnStores: true,
    canManageOwnUsers: true,
    canManageProducts: true,
    canManageInventory: true,
    canAdjustInventory: true,
    canViewOwnCashFlow: true,
    canViewOwnReports: true,
    canResolveOwnSyncConflicts: true,
    canUsePOS: true,
    canCreateSales: true,
    canVoidSales: true,
    canOverrideCreditLimit: true,
  },

  user: {
    canAccessPlatformDashboard: false,
    canManageOrganizations: false,
    canManageOwnStores: false,
    canManageOwnUsers: false,
    canManageProducts: false,
    canManageInventory: false,
    canAdjustInventory: false,

    canUsePOS: true,
    canCreateSales: true,
    canRecordCollections: true,
    canViewAssignedStoreInventory: true,
    canViewOwnDailySales: true,
    canVoidSales: false,
    canOverrideCreditLimit: false,
  },
};
```

## 26. Suggested Folder Structure

Use modular feature folders.

src/

* app/
* components/
* features/

  * auth/
  * super-admin/
  * admin/
  * pos/
  * products/
  * inventory/
  * customers/
  * collections/
  * cash-flow/
  * reports/
  * sync/
  * users/
  * stores/
  * organizations/
* lib/

  * firebase/
  * dexie/
  * permissions/
  * sync/
  * utils/
* hooks/
* types/
* routes/

## 27. Implementation Phases

Build the project in phases.

### Phase 1: Foundation

* Firebase Auth
* RBAC
* App layout
* Role-based routing
* Organization/store schema
* PWA setup
* Dexie setup
* Device registration
* Sync status UI
* Basic audit logs

### Phase 2: Multi-Store Admin Setup

* Organization management
* Store management
* User management
* User-store assignment
* Store selector
* Admin dashboard

### Phase 3: Products and Inventory

* Product catalog
* Store-specific product setup
* Store-specific pricing
* Store-specific stock
* Stock-in
* Stock adjustment
* Inventory movements
* Low-stock alerts

### Phase 4: POS

* POS product search
* Cart
* Cash sale
* Credit sale
* Local inventory deduction
* Receipt screen
* Local-first transaction saving
* Sync queue integration

### Phase 5: Utang and Collections

* Customer management
* Credit sale ledger
* Customer balance
* Collection payment
* Balance tracking
* Collection sync

### Phase 6: Cash Flow

* Daily cash sessions
* Cash drawer
* Cash movements
* Expense recording
* Expected cash calculation
* Closing cash variance

### Phase 7: Reports

* User daily report
* Store reports
* Admin consolidated organization reports
* Super Admin platform reports
* Cash flow reports
* Inventory reports
* Unpaid utang reports

### Phase 8: Sync Conflict Handling

* Failed sync view
* Conflict creation
* Inventory conflict review
* Admin resolution
* Super Admin audit view

### Phase 9: Super Admin Platform

* Super Admin dashboard
* Organization management
* Admin/user management
* Platform-wide sales/cash flow
* Platform audit logs
* System settings

## 28. Code Quality Standards

Use:

* TypeScript strict mode
* Modular feature folders
* Clear service layer
* Zod validation
* Reusable UI components
* Proper error handling
* Loading states
* Empty states
* Offline states
* Optimistic local updates where safe
* Audit logs for sensitive actions
* Clear separation between frontend permissions and backend Security Rules

Avoid:

* Hardcoding role behavior inside components
* Direct Firestore writes from random UI components
* Storing service role keys in frontend
* Designing POS as online-only
* Deleting financial records
* Editing historical transactions without audit trail

## 29. Output Requirements

When generating code or plans, always provide:

1. Clear file paths
2. Complete code where possible
3. TypeScript interfaces
4. Firestore schema/rules when needed
5. Security Rules when needed
6. Explanation of offline sync behavior
7. RBAC enforcement details
8. Mobile/PWA behavior notes
9. Any assumptions made
10. Implementation sequence

Do not skip critical logic with vague placeholders.

Prioritize a working MVP over unnecessary complexity.

The final product should feel like a simple, reliable sari-sari store POS app that works even with unstable internet, while also being scalable enough to support multiple organizations, multiple stores, Super Admin monitoring, Admin management, and User-level cashier operations.
