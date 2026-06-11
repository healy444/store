import { useSyncEngine } from '../../hooks/useSyncEngine'

export function SyncStatus() {
  const sync = useSyncEngine()

  return (
    <div className="fixed bottom-4 right-4 bg-white rounded-lg shadow-lg p-4 max-w-xs">
      <div className="space-y-2">
        <div className="flex items-center space-x-2">
          <div
            className={`w-3 h-3 rounded-full ${
              sync.online ? 'bg-green-500' : 'bg-red-500'
            }`}
          />
          <span className="text-sm font-medium">
            {sync.online ? 'Online' : 'Offline'}
          </span>
        </div>

        {sync.syncing && (
          <div className="flex items-center space-x-2 text-blue-600">
            <span className="animate-spin">⟳</span>
            <span className="text-sm">Syncing...</span>
          </div>
        )}

        {sync.pendingCount > 0 && (
          <div className="text-sm text-amber-600">
            Pending: {sync.pendingCount}
          </div>
        )}

        {sync.failedCount > 0 && (
          <div className="text-sm text-red-600">
            Failed: {sync.failedCount}
          </div>
        )}

        {sync.lastSyncedAt && (
          <div className="text-xs text-gray-500">
            Last sync: {new Date(sync.lastSyncedAt).toLocaleTimeString()}
          </div>
        )}
      </div>
    </div>
  )
}
