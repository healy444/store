import {
  CashMovement,
  Customer,
  db,
  InventoryMovement,
  Organization,
  Product,
  Sale,
  SaleItem,
  Store,
  StoreProduct
} from '../dexie/db'
import { syncQueueService } from '../dexie/syncQueue'

const now = () => new Date().toISOString()
const id = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

export interface LocalSummary {
  organizations: number
  stores: number
  products: number
  storeProducts: number
  customers: number
  sales: number
  saleItems: number
  inventoryMovements: number
  cashMovements: number
  pendingSync: number
  failedSync: number
}

class SampleDataService {
  async getSummary(): Promise<LocalSummary> {
    const [
      organizations,
      stores,
      products,
      storeProducts,
      customers,
      sales,
      saleItems,
      inventoryMovements,
      cashMovements,
      pendingSync,
      failedSync
    ] = await Promise.all([
      db.organizations.count(),
      db.stores.count(),
      db.products.count(),
      db.store_products.count(),
      db.customers.count(),
      db.sales.count(),
      db.sale_items.count(),
      db.inventory_movements.count(),
      db.cash_movements.count(),
      syncQueueService.getPendingCount(),
      syncQueueService.getFailedCount()
    ])

    return {
      organizations,
      stores,
      products,
      storeProducts,
      customers,
      sales,
      saleItems,
      inventoryMovements,
      cashMovements,
      pendingSync,
      failedSync
    }
  }

  async seedSampleData(userId: string): Promise<void> {
    const organizationId = `demo-org-${userId}`
    const storeId = `demo-store-${userId}`
    const existingOrg = await db.organizations.get(organizationId)

    if (existingOrg) {
      return
    }

    const timestamp = now()
    const organization: Organization = {
      id: organizationId,
      name: 'Demo Sari-Sari Store',
      owner_id: userId,
      status: 'active',
      created_at: timestamp,
      updated_at: timestamp
    }

    const store: Store = {
      id: storeId,
      organization_id: organizationId,
      name: 'Main Branch',
      address: 'Demo Barangay',
      status: 'active',
      created_at: timestamp,
      updated_at: timestamp
    }

    const products: Product[] = [
      {
        id: `demo-product-rice-${userId}`,
        organization_id: organizationId,
        name: 'Rice 1kg',
        sku: 'RICE-1KG',
        unit: 'kg',
        status: 'active',
        created_at: timestamp,
        updated_at: timestamp
      },
      {
        id: `demo-product-sardines-${userId}`,
        organization_id: organizationId,
        name: 'Sardines',
        sku: 'SARDINES',
        unit: 'can',
        status: 'active',
        created_at: timestamp,
        updated_at: timestamp
      },
      {
        id: `demo-product-coffee-${userId}`,
        organization_id: organizationId,
        name: 'Instant Coffee',
        sku: 'COFFEE',
        unit: 'sachet',
        status: 'active',
        created_at: timestamp,
        updated_at: timestamp
      }
    ]

    const storeProducts: StoreProduct[] = [
      {
        id: `demo-store-product-rice-${userId}`,
        organization_id: organizationId,
        store_id: storeId,
        product_id: products[0].id,
        retail_price: 58,
        cost_price: 52,
        stock_qty: 25,
        low_stock_qty: 5,
        status: 'active',
        created_at: timestamp,
        updated_at: timestamp
      },
      {
        id: `demo-store-product-sardines-${userId}`,
        organization_id: organizationId,
        store_id: storeId,
        product_id: products[1].id,
        retail_price: 28,
        cost_price: 23,
        stock_qty: 40,
        low_stock_qty: 8,
        status: 'active',
        created_at: timestamp,
        updated_at: timestamp
      },
      {
        id: `demo-store-product-coffee-${userId}`,
        organization_id: organizationId,
        store_id: storeId,
        product_id: products[2].id,
        retail_price: 9,
        cost_price: 7,
        stock_qty: 60,
        low_stock_qty: 12,
        status: 'active',
        created_at: timestamp,
        updated_at: timestamp
      }
    ]

    const customers: Customer[] = [
      {
        id: `demo-customer-maria-${userId}`,
        organization_id: organizationId,
        store_id: storeId,
        name: 'Maria Santos',
        phone: '09170000001',
        balance: 0,
        status: 'active',
        created_at: timestamp,
        updated_at: timestamp
      },
      {
        id: `demo-customer-juan-${userId}`,
        organization_id: organizationId,
        store_id: storeId,
        name: 'Juan Reyes',
        phone: '09170000002',
        balance: 0,
        status: 'active',
        created_at: timestamp,
        updated_at: timestamp
      }
    ]

    await db.transaction(
      'rw',
      db.organizations,
      db.stores,
      db.products,
      db.store_products,
      db.customers,
      async () => {
        await db.organizations.put(organization)
        await db.stores.put(store)
        await db.products.bulkPut(products)
        await db.store_products.bulkPut(storeProducts)
        await db.customers.bulkPut(customers)
      }
    )

    await this.queuePut('organizations', organization.id, organization, organizationId, null)
    await this.queuePut('stores', store.id, store, organizationId, storeId)

    for (const product of products) {
      await this.queuePut('products', product.id, product, organizationId, null)
    }

    for (const storeProduct of storeProducts) {
      await this.queuePut('store_products', storeProduct.id, storeProduct, organizationId, storeId)
    }

    for (const customer of customers) {
      await this.queuePut('customers', customer.id, customer, organizationId, storeId)
    }
  }

  async createSampleCashSale(): Promise<string> {
    const storeProduct = await db.store_products.where('status').equals('active').first()
    if (!storeProduct) {
      throw new Error('Seed sample data before creating a sale.')
    }

    if (storeProduct.stock_qty < 2) {
      throw new Error('Not enough stock for demo sale.')
    }

    const product = await db.products.get(storeProduct.product_id)
    if (!product) {
      throw new Error('Product record is missing.')
    }

    const timestamp = now()
    const saleId = id('sale')
    const saleItemId = id('sale-item')
    const inventoryMovementId = id('inventory-movement')
    const cashMovementId = id('cash-movement')
    const quantity = 2
    const totalAmount = storeProduct.retail_price * quantity

    const sale: Sale = {
      id: saleId,
      organization_id: storeProduct.organization_id,
      store_id: storeProduct.store_id,
      customer_id: null,
      transaction_no: `TXN-${Date.now()}`,
      sale_type: 'cash',
      payment_status: 'paid',
      subtotal: totalAmount,
      total_amount: totalAmount,
      status: 'completed',
      created_at: timestamp,
      updated_at: timestamp
    }

    const saleItem: SaleItem = {
      id: saleItemId,
      organization_id: storeProduct.organization_id,
      store_id: storeProduct.store_id,
      sale_id: saleId,
      product_id: product.id,
      store_product_id: storeProduct.id,
      quantity,
      unit_price: storeProduct.retail_price,
      total_amount: totalAmount,
      created_at: timestamp
    }

    const inventoryMovement: InventoryMovement = {
      id: inventoryMovementId,
      organization_id: storeProduct.organization_id,
      store_id: storeProduct.store_id,
      product_id: product.id,
      store_product_id: storeProduct.id,
      movement_type: 'sale',
      quantity_change: -quantity,
      reference_type: 'sale',
      reference_id: saleId,
      created_at: timestamp
    }

    const cashMovement: CashMovement = {
      id: cashMovementId,
      organization_id: storeProduct.organization_id,
      store_id: storeProduct.store_id,
      movement_type: 'sale',
      amount: totalAmount,
      reference_type: 'sale',
      reference_id: saleId,
      created_at: timestamp
    }

    const nextStockQty = storeProduct.stock_qty - quantity

    await db.transaction(
      'rw',
      db.store_products,
      db.sales,
      db.sale_items,
      db.inventory_movements,
      db.cash_movements,
      async () => {
        await db.store_products.update(storeProduct.id, {
          stock_qty: nextStockQty,
          updated_at: timestamp
        })
        await db.sales.put(sale)
        await db.sale_items.put(saleItem)
        await db.inventory_movements.put(inventoryMovement)
        await db.cash_movements.put(cashMovement)
      }
    )

    await this.queuePut('store_products', storeProduct.id, {
      ...storeProduct,
      stock_qty: nextStockQty,
      updated_at: timestamp
    }, storeProduct.organization_id, storeProduct.store_id)
    await this.queuePut('sales', sale.id, sale, sale.organization_id, sale.store_id)
    await this.queuePut('sale_items', saleItem.id, saleItem, saleItem.organization_id, saleItem.store_id)
    await this.queuePut(
      'inventory_movements',
      inventoryMovement.id,
      inventoryMovement,
      inventoryMovement.organization_id,
      inventoryMovement.store_id
    )
    await this.queuePut(
      'cash_movements',
      cashMovement.id,
      cashMovement,
      cashMovement.organization_id,
      cashMovement.store_id
    )

    return sale.transaction_no
  }

  async listStoreProducts(): Promise<Array<StoreProduct & { product_name: string }>> {
    const storeProducts = await db.store_products.toArray()

    return Promise.all(
      storeProducts.map(async (storeProduct) => {
        const product = await db.products.get(storeProduct.product_id)
        return {
          ...storeProduct,
          product_name: product?.name || 'Unknown product'
        }
      })
    )
  }

  async listRecentSales(limit = 5): Promise<Sale[]> {
    return db.sales.orderBy('created_at').reverse().limit(limit).toArray()
  }

  private async queuePut(
    entityType: string,
    entityId: string,
    payload: unknown,
    organizationId?: string | null,
    storeId?: string | null
  ): Promise<void> {
    await syncQueueService.addToQueue({
      organization_id: organizationId,
      store_id: storeId,
      entity_type: entityType,
      entity_id: entityId,
      action: 'create',
      payload
    })
  }
}

export const sampleDataService = new SampleDataService()
