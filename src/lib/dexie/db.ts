import Dexie, { Table } from 'dexie'

export interface Organization {
  id: string
  name: string
  owner_id: string
  status: 'active' | 'suspended'
  created_at: string
  updated_at: string
}

export interface Store {
  id: string
  organization_id: string
  name: string
  address?: string | null
  status: 'active' | 'inactive'
  created_at: string
  updated_at: string
}

export interface Product {
  id: string
  organization_id: string
  name: string
  sku: string
  unit: string
  status: 'active' | 'inactive'
  created_at: string
  updated_at: string
}

export interface StoreProduct {
  id: string
  organization_id: string
  store_id: string
  product_id: string
  retail_price: number
  cost_price: number
  stock_qty: number
  low_stock_qty: number
  status: 'active' | 'inactive'
  created_at: string
  updated_at: string
}

export interface Customer {
  id: string
  organization_id: string
  store_id: string
  name: string
  phone?: string | null
  balance: number
  status: 'active' | 'inactive'
  created_at: string
  updated_at: string
}

export interface Sale {
  id: string
  organization_id: string
  store_id: string
  customer_id?: string | null
  transaction_no: string
  sale_type: 'cash' | 'utang'
  payment_status: 'paid' | 'unpaid' | 'partial'
  subtotal: number
  total_amount: number
  status: 'completed' | 'voided'
  created_at: string
  updated_at: string
}

export interface SaleItem {
  id: string
  organization_id: string
  store_id: string
  sale_id: string
  product_id: string
  store_product_id: string
  quantity: number
  unit_price: number
  total_amount: number
  created_at: string
}

export interface InventoryMovement {
  id: string
  organization_id: string
  store_id: string
  product_id: string
  store_product_id: string
  movement_type: 'stock_in' | 'sale' | 'adjustment'
  quantity_change: number
  reference_type?: string | null
  reference_id?: string | null
  created_at: string
}

export interface CashMovement {
  id: string
  organization_id: string
  store_id: string
  movement_type: 'sale' | 'collection' | 'expense' | 'adjustment'
  amount: number
  reference_type?: string | null
  reference_id?: string | null
  created_at: string
}

export interface SyncQueueItem {
  id: string
  organization_id?: string | null
  store_id?: string | null
  device_id?: string | null
  entity_type: string
  entity_id: string
  action: 'create' | 'update' | 'delete'
  payload: any
  status: 'pending' | 'syncing' | 'synced' | 'failed'
  retry_count: number
  error_message?: string | null
  created_at: string
  synced_at?: string | null
}

class LocalDB extends Dexie {
  sync_queue!: Table<SyncQueueItem, string>
  organizations!: Table<Organization, string>
  stores!: Table<Store, string>
  products!: Table<Product, string>
  store_products!: Table<StoreProduct, string>
  customers!: Table<Customer, string>
  sales!: Table<Sale, string>
  sale_items!: Table<SaleItem, string>
  inventory_movements!: Table<InventoryMovement, string>
  cash_movements!: Table<CashMovement, string>

  constructor() {
    super('sari_sari_local_db')
    this.version(1).stores({
      sync_queue: 'id, organization_id, store_id, device_id, status, created_at'
    })
    this.version(2).stores({
      sync_queue: 'id, organization_id, store_id, device_id, status, created_at',
      organizations: 'id, owner_id, status, created_at',
      stores: 'id, organization_id, status, created_at',
      products: 'id, organization_id, sku, status, created_at',
      store_products: 'id, organization_id, store_id, product_id, status',
      customers: 'id, organization_id, store_id, status, created_at',
      sales: 'id, organization_id, store_id, customer_id, transaction_no, created_at',
      sale_items: 'id, organization_id, store_id, sale_id, product_id',
      inventory_movements: 'id, organization_id, store_id, product_id, created_at',
      cash_movements: 'id, organization_id, store_id, created_at'
    })
  }
}

export const db = new LocalDB()
