import { Table } from 'dexie'
import { db, SyncQueueItem } from './db'

export interface SyncQueueOperation {
  organization_id?: string | null
  store_id?: string | null
  entity_type: string
  entity_id: string
  action: 'create' | 'update' | 'delete'
  payload: any
}

class SyncQueueService {
  /**
   * Add an operation to the sync queue
   */
  async addToQueue(op: SyncQueueOperation): Promise<string> {
    const item: SyncQueueItem = {
      id: `queue-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      organization_id: op.organization_id,
      store_id: op.store_id,
      device_id: localStorage.getItem('device_id') || undefined,
      entity_type: op.entity_type,
      entity_id: op.entity_id,
      action: op.action,
      payload: op.payload,
      status: 'pending',
      retry_count: 0,
      created_at: new Date().toISOString()
    }
    await db.sync_queue.add(item)
    return item.id
  }

  /**
   * Get pending items (not synced or failed)
   */
  async getPendingItems(): Promise<SyncQueueItem[]> {
    return db.sync_queue
      .where('status')
      .anyOf(['pending', 'failed'])
      .toArray()
  }

  /**
   * Get synced items (for reference)
   */
  async getSyncedItems(limit = 100): Promise<SyncQueueItem[]> {
    return db.sync_queue
      .where('status')
      .equals('synced')
      .reverse()
      .limit(limit)
      .toArray()
  }

  /**
   * Update item status
   */
  async updateStatus(
    id: string,
    status: 'pending' | 'syncing' | 'synced' | 'failed',
    errorMessage?: string
  ): Promise<void> {
    const update: any = { status }
    if (status === 'synced') {
      update.synced_at = new Date().toISOString()
    }
    if (errorMessage) {
      update.error_message = errorMessage
    }
    await db.sync_queue.update(id, update)
  }

  /**
   * Increment retry count
   */
  async incrementRetry(id: string): Promise<void> {
    const item = await db.sync_queue.get(id)
    if (item) {
      await db.sync_queue.update(id, {
        retry_count: (item.retry_count || 0) + 1
      })
    }
  }

  /**
   * Clear synced items
   */
  async clearSyncedItems(): Promise<number> {
    return db.sync_queue.where('status').equals('synced').delete()
  }

  /**
   * Get count of pending items
   */
  async getPendingCount(): Promise<number> {
    return db.sync_queue
      .where('status')
      .anyOf(['pending', 'syncing'])
      .count()
  }

  /**
   * Get count of failed items
   */
  async getFailedCount(): Promise<number> {
    return db.sync_queue.where('status').equals('failed').count()
  }

  /**
   * Mark all pending as failed (network timeout)
   */
  async markAllAsFailed(reason: string): Promise<void> {
    const pending = await this.getPendingItems()
    for (const item of pending) {
      await this.updateStatus(item.id, 'failed', reason)
    }
  }
}

export const syncQueueService = new SyncQueueService()
