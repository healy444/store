import { useEffect, useState } from 'react'
import { DeviceRegisterPage } from './features/auth/DeviceRegisterPage'
import { LoginPage } from './features/auth/LoginPage'
import { useAuth } from './features/auth/AuthContext'
import { SyncStatus } from './features/sync/SyncStatus'
import { LocalSummary, sampleDataService } from './lib/data/sampleDataService'
import { Sale, StoreProduct } from './lib/dexie/db'
import { syncService } from './lib/sync/syncService'

type StoreProductView = StoreProduct & { product_name: string }

function Dashboard() {
  const { user, logout } = useAuth()
  const [deviceRegistered, setDeviceRegistered] = useState(false)
  const [summary, setSummary] = useState<LocalSummary | null>(null)
  const [storeProducts, setStoreProducts] = useState<StoreProductView[]>([])
  const [recentSales, setRecentSales] = useState<Sale[]>([])
  const [message, setMessage] = useState<string | null>(null)
  const [actionLoading, setActionLoading] = useState(false)

  const refreshLocalData = async () => {
    const [nextSummary, nextStoreProducts, nextRecentSales] = await Promise.all([
      sampleDataService.getSummary(),
      sampleDataService.listStoreProducts(),
      sampleDataService.listRecentSales()
    ])
    setSummary(nextSummary)
    setStoreProducts(nextStoreProducts)
    setRecentSales(nextRecentSales)
  }

  useEffect(() => {
    const deviceId = localStorage.getItem('device_id')
    setDeviceRegistered(!!deviceId)
    refreshLocalData()
  }, [])

  const runAction = async (action: () => Promise<string>) => {
    setActionLoading(true)
    setMessage(null)
    try {
      const nextMessage = await action()
      setMessage(nextMessage)
      await refreshLocalData()
    } catch (err: any) {
      setMessage(err.message || String(err))
    } finally {
      setActionLoading(false)
    }
  }

  const handleSeedSampleData = () => {
    if (!user) return
    runAction(async () => {
      await sampleDataService.seedSampleData(user.id)
      return 'Sample organization, store, products, inventory, and customers are saved locally and queued for sync.'
    })
  }

  const handleCreateSale = () => {
    runAction(async () => {
      const transactionNo = await sampleDataService.createSampleCashSale()
      return `Created local cash sale ${transactionNo} and queued inventory/cash updates for sync.`
    })
  }

  const handleSyncNow = () => {
    runAction(async () => {
      await syncService.sync()
      localStorage.setItem('last_synced_at', new Date().toISOString())
      return 'Sync finished. Check Firestore Data for uploaded collections.'
    })
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-gray-900">Sari-Sari Store</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">{user?.email}</span>
              <button
                onClick={logout}
                className="text-sm px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 pb-24">
          <section className="bg-white rounded-lg shadow p-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Firebase Offline-First Demo</h2>
                <div className="mt-2 space-y-1 text-sm text-gray-600">
                  <p>Auth: Logged in as {user?.email}</p>
                  <p>Device Registration: {deviceRegistered ? 'Registered' : 'Pending'}</p>
                  <p>Local writes go to IndexedDB first, then Firestore sync runs from the queue.</p>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <button
                  onClick={handleSeedSampleData}
                  disabled={actionLoading}
                  className="rounded-md bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700 disabled:opacity-50"
                >
                  Seed sample data
                </button>
                <button
                  onClick={handleCreateSale}
                  disabled={actionLoading}
                  className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
                >
                  Create cash sale
                </button>
                <button
                  onClick={handleSyncNow}
                  disabled={actionLoading}
                  className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  Sync now
                </button>
              </div>
            </div>

            {message && (
              <div className="mt-4 rounded-md bg-amber-50 p-3 text-sm font-medium text-amber-900">
                {message}
              </div>
            )}
          </section>

          <section className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-6">
            <Metric label="Products" value={summary?.products ?? 0} />
            <Metric label="Inventory" value={summary?.storeProducts ?? 0} />
            <Metric label="Customers" value={summary?.customers ?? 0} />
            <Metric label="Sales" value={summary?.sales ?? 0} />
            <Metric label="Pending Sync" value={summary?.pendingSync ?? 0} />
            <Metric label="Failed Sync" value={summary?.failedSync ?? 0} />
          </section>

          <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-md font-bold text-gray-900 mb-4">Local Inventory</h3>
              {storeProducts.length === 0 ? (
                <p className="text-sm text-gray-600">No products yet. Seed sample data to create local inventory.</p>
              ) : (
                <div className="overflow-hidden rounded-md border border-gray-200">
                  <table className="min-w-full divide-y divide-gray-200 text-sm">
                    <thead className="bg-gray-50 text-left text-xs font-semibold uppercase text-gray-600">
                      <tr>
                        <th className="px-3 py-2">Product</th>
                        <th className="px-3 py-2">Price</th>
                        <th className="px-3 py-2">Stock</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 bg-white">
                      {storeProducts.map((item) => (
                        <tr key={item.id}>
                          <td className="px-3 py-2 font-medium text-gray-900">{item.product_name}</td>
                          <td className="px-3 py-2 text-gray-700">PHP {item.retail_price.toFixed(2)}</td>
                          <td className="px-3 py-2 text-gray-700">{item.stock_qty}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-md font-bold text-gray-900 mb-4">Recent Local Sales</h3>
              {recentSales.length === 0 ? (
                <p className="text-sm text-gray-600">No sales yet. Create a cash sale after seeding sample data.</p>
              ) : (
                <div className="space-y-3">
                  {recentSales.map((sale) => (
                    <div key={sale.id} className="rounded-md border border-gray-200 p-3">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-semibold text-gray-900">{sale.transaction_no}</p>
                        <p className="text-sm font-semibold text-gray-900">PHP {sale.total_amount.toFixed(2)}</p>
                      </div>
                      <p className="mt-1 text-xs text-gray-500">
                        {sale.sale_type.toUpperCase()} - {new Date(sale.created_at).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          <section className="bg-white rounded-lg shadow p-6">
            <h3 className="text-md font-bold text-gray-900 mb-2">Firestore Collections Created by This Demo</h3>
            <div className="grid gap-2 text-sm text-gray-600 sm:grid-cols-2 lg:grid-cols-4">
              <p>organizations</p>
              <p>stores</p>
              <p>products</p>
              <p>store_products</p>
              <p>customers</p>
              <p>sales</p>
              <p>sale_items</p>
              <p>inventory_movements</p>
              <p>cash_movements</p>
            </div>
          </section>

          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-md font-bold text-gray-900 mb-2">Current Scope</h3>
              <ul className="space-y-1 text-sm text-gray-600 list-disc list-inside">
                <li>Firebase Auth account creation and login</li>
                <li>Device registration</li>
                <li>Local-first sample inventory and customer data</li>
                <li>Local cash sale with inventory and cash movement records</li>
                <li>Manual sync from IndexedDB queue to Firestore</li>
              </ul>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-md font-bold text-gray-900 mb-2">Offline Status</h3>
              <p className="text-sm text-gray-600">
                This app is PWA-enabled and works offline after the app shell is cached. Business data is written locally first and synced to Firestore when online.
              </p>
            </div>
          </section>
        </div>
      </main>

      <SyncStatus />
    </div>
  )
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-white rounded-lg shadow p-4">
      <p className="text-xs font-semibold uppercase text-gray-500">{label}</p>
      <p className="mt-2 text-2xl font-bold text-gray-900">{value}</p>
    </div>
  )
}

export function App() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return <LoginPage />
  }

  const deviceId = localStorage.getItem('device_id')
  if (!deviceId) {
    return <DeviceRegisterPage />
  }

  return <Dashboard />
}

export default App
