import { doc, serverTimestamp, setDoc } from 'firebase/firestore'
import { firestore } from '../firebase/client'
import { syncQueueService } from '../dexie/syncQueue'
import { SyncQueueItem } from '../dexie/db'

class SyncService {
  private syncInProgress = false
  private retryMax = 3
  private retryDelay = 1000 // ms

  /**
   * Main sync engine: check online, process queue, upload to Firestore
   */
  async sync() {
    if (this.syncInProgress) {
      console.log('Sync already in progress')
      return
    }

    if (!navigator.onLine) {
      console.log('Offline: skipping sync')
      return
    }

    this.syncInProgress = true
    try {
      const pendingItems = await syncQueueService.getPendingItems()
      if (pendingItems.length === 0) {
        console.log('No pending items to sync')
        return
      }

      console.log(`Syncing ${pendingItems.length} items...`)

      // Process items in recommended order (entity_type matters)
      const ordered = this.orderItems(pendingItems)

      for (const item of ordered) {
        await this.syncItem(item)
      }

      console.log('Sync completed')
    } catch (error) {
      console.error('Sync error:', error)
      await syncQueueService.markAllAsFailed('Sync error: ' + String(error))
    } finally {
      this.syncInProgress = false
    }
  }

  /**
   * Sync a single queue item
   */
  private async syncItem(item: SyncQueueItem, attempt = item.retry_count) {
    try {
      await syncQueueService.updateStatus(item.id, 'syncing')

      const collectionName = this.getCollectionName(item.entity_type)
      if (!collectionName) {
        throw new Error(`Unknown entity type: ${item.entity_type}`)
      }

      if (item.action === 'create' || item.action === 'update') {
        await setDoc(doc(firestore, collectionName, item.entity_id), {
          id: item.entity_id,
          ...item.payload,
          sync_meta: {
            queue_id: item.id,
            device_id: item.device_id || null,
            uploaded_at: serverTimestamp()
          },
          updated_at: serverTimestamp()
        }, { merge: true })

        await syncQueueService.updateStatus(item.id, 'synced')
      } else if (item.action === 'delete') {
        await setDoc(doc(firestore, collectionName, item.entity_id), {
          id: item.entity_id,
          status: 'deleted',
          deleted_at: serverTimestamp(),
          updated_at: serverTimestamp()
        }, { merge: true })

        await syncQueueService.updateStatus(item.id, 'synced')
      }
    } catch (error: any) {
      await syncQueueService.incrementRetry(item.id)
      const retryCount = attempt + 1

      if (retryCount < this.retryMax) {
        console.log(`Retrying ${item.id} (attempt ${retryCount})`)
        await new Promise(resolve => setTimeout(resolve, this.retryDelay * retryCount))
        await this.syncItem({ ...item, retry_count: retryCount }, retryCount)
      } else {
        await syncQueueService.updateStatus(item.id, 'failed', error.message)
        console.error(`Failed to sync ${item.id}:`, error.message)
      }
    }
  }

  /**
   * Order items by entity type (recommended sync order per master prompt)
   */
  private orderItems(items: any[]) {
    const order: Record<string, number> = {
      'organizations': 1,
      'stores': 2,
      'products': 3,
      'store_products': 4,
      'customers': 5,
      'sales': 6,
      'sale_items': 7,
      'inventory_movements': 8,
      'customer_ledger': 9,
      'collections': 10,
      'cash_movements': 11,
      'expenses': 12
    }

    return items.sort((a, b) => {
      const aOrder = order[a.entity_type] || 99
      const bOrder = order[b.entity_type] || 99
      return aOrder - bOrder
    })
  }

  /**
   * Map entity type to Firestore collection name
   */
  private getCollectionName(entityType: string): string | null {
    const mapping: Record<string, string> = {
      'organizations': 'organizations',
      'stores': 'stores',
      'customers': 'customers',
      'sales': 'sales',
      'sale_items': 'sale_items',
      'inventory_movements': 'inventory_movements',
      'customer_ledger': 'customer_ledger',
      'collections': 'collections',
      'cash_movements': 'cash_movements',
      'expenses': 'expenses',
      'products': 'products',
      'store_products': 'store_products'
    }
    return mapping[entityType] || null
  }
}

export const syncService = new SyncService()
