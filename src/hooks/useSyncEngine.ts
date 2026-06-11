import { useEffect, useState } from 'react'
import { syncService } from '../lib/sync/syncService'
import { syncQueueService } from '../lib/dexie/syncQueue'

export interface SyncStatus {
  online: boolean
  syncing: boolean
  pendingCount: number
  failedCount: number
  lastSyncedAt: string | null
}

export function useSyncEngine(): SyncStatus {
  const [status, setStatus] = useState<SyncStatus>({
    online: navigator.onLine,
    syncing: false,
    pendingCount: 0,
    failedCount: 0,
    lastSyncedAt: localStorage.getItem('last_synced_at')
  })

  useEffect(() => {
    // Listen to online/offline events
    const handleOnline = async () => {
      console.log('Online detected, starting sync...')
      setStatus(prev => ({ ...prev, online: true, syncing: true }))
      try {
        await syncService.sync()
        localStorage.setItem('last_synced_at', new Date().toISOString())
      } finally {
        setStatus(prev => ({ ...prev, syncing: false }))
      }
    }

    const handleOffline = () => {
      console.log('Offline detected')
      setStatus(prev => ({ ...prev, online: false }))
    }

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    // Poll for queue status updates
    const statusInterval = setInterval(async () => {
      const pendingCount = await syncQueueService.getPendingCount()
      const failedCount = await syncQueueService.getFailedCount()
      setStatus(prev => ({
        ...prev,
        pendingCount,
        failedCount
      }))
    }, 2000) // Check every 2 seconds

    // Initial status
    ;(async () => {
      const pending = await syncQueueService.getPendingCount()
      const failed = await syncQueueService.getFailedCount()
      setStatus(prev => ({
        ...prev,
        pendingCount: pending,
        failedCount: failed
      }))
    })()

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
      clearInterval(statusInterval)
    }
  }, [])

  return status
}
