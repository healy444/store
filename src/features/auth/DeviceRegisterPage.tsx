import { FormEvent, useState } from 'react'
import { doc, serverTimestamp, setDoc } from 'firebase/firestore'
import { authService } from '../../lib/auth/authService'
import { firestore } from '../../lib/firebase/client'

export function DeviceRegisterPage() {
  const [deviceName, setDeviceName] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const generateDeviceId = () => {
    return `device-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  }

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const user = await authService.getCurrentUser()
      if (!user) throw new Error('Not authenticated')

      const deviceId = generateDeviceId()

      await setDoc(doc(firestore, 'devices', deviceId), {
        id: deviceId,
        organization_id: null,
        store_id: null,
        device_name: deviceName || `Device-${new Date().toLocaleDateString()}`,
        device_identifier: deviceId,
        registered_by: user.id,
        status: 'active',
        created_at: serverTimestamp(),
        updated_at: serverTimestamp()
      })

      // Save device id locally for offline sync reference
      localStorage.setItem('device_id', deviceId)
      localStorage.setItem('device_registered_at', new Date().toISOString())

      setSuccess(true)
      setTimeout(() => {
        window.location.href = '/dashboard'
      }, 2000)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-bold text-gray-900">
            Register Device
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Name this device for offline sync tracking
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleRegister}>
          <div>
            <label htmlFor="deviceName" className="block text-sm font-medium text-gray-700">
              Device Name
            </label>
            <input
              id="deviceName"
              type="text"
              value={deviceName}
              onChange={(e) => setDeviceName(e.target.value)}
              placeholder="e.g., Store Cashier Tablet"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
            />
          </div>

          {error && (
            <div className="rounded-md bg-red-50 p-4">
              <p className="text-sm font-medium text-red-800">{error}</p>
            </div>
          )}

          {success && (
            <div className="rounded-md bg-green-50 p-4">
              <p className="text-sm font-medium text-green-800">Device registered! Redirecting...</p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-teal-600 hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 disabled:opacity-50"
          >
            {loading ? 'Registering...' : 'Register Device'}
          </button>
        </form>
      </div>
    </div>
  )
}
