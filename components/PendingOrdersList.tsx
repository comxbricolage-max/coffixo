'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

interface Order {
  id: string
  total_amount: number
  client_note: string | null
  created_at: string
  tables: { table_number: number; is_comptoir: boolean } | null
  order_items: Array<{ quantity: number; price: number; products: { name: string } | null }>
}

export default function PendingOrdersList({ orders: initialOrders, staffId }: { orders: Order[]; staffId: string }) {
  const router = useRouter()
  const [orders, setOrders] = useState(initialOrders)
  const [processing, setProcessing] = useState<string | null>(null)
  const [previousOrderCount, setPreviousOrderCount] = useState(initialOrders.length)
  const [previousOrderIds, setPreviousOrderIds] = useState<Set<string>>(
    new Set(initialOrders.map(o => o.id))
  )

  // Sync orders state with props when they change
  useEffect(() => {
    setOrders(initialOrders)
  }, [initialOrders])

  useEffect(() => {
    // Polling every 5 seconds for new orders
    const interval = setInterval(() => {
      router.refresh()
    }, 5000)

    return () => clearInterval(interval)
  }, [router])

  const handleAccept = async (orderId: string) => {
    setProcessing(orderId)
    try {
      const response = await fetch('/api/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId,
          status: 'ACCEPTED',
          accepted_by: staffId,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to accept order')
      }

      router.refresh()
    } catch (error: any) {
      alert('Erreur: ' + error.message)
    } finally {
      setProcessing(null)
    }
  }

  const playNotificationSound = () => {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
    const oscillator = audioContext.createOscillator()
    const gainNode = audioContext.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(audioContext.destination)

    oscillator.frequency.value = 800
    oscillator.type = 'sine'

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5)

    oscillator.start(audioContext.currentTime)
    oscillator.stop(audioContext.currentTime + 0.5)
  }

  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission()
    }

    // Check for new orders by comparing IDs
    const currentOrderIds = new Set(orders.map(o => o.id))
    const newOrderIds = Array.from(currentOrderIds).filter(id => !previousOrderIds.has(id))

    if (newOrderIds.length > 0) {
      playNotificationSound()
      
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('Nouvelle commande', {
          body: `${newOrderIds.length} nouvelle(s) commande(s) en attente`,
        })
      }
    }
    
    setPreviousOrderCount(orders.length)
    setPreviousOrderIds(currentOrderIds)
  }, [orders, previousOrderIds])

  return (
    <div className="space-y-4">
      {orders.length > 0 ? (
        orders.map((order) => {
          const table = order.tables
          const tableLabel = table?.is_comptoir ? 'Comptoir' : `Table ${table?.table_number}`

          return (
            <div key={order.id} className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <div className="text-2xl font-bold">{tableLabel}</div>
                  <div className="text-gray-600 mt-1">
                    {new Date(order.created_at).toLocaleString('fr-FR')}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-blue-600">
                    {Number(order.total_amount).toFixed(2)} €
                  </div>
                </div>
              </div>

              <div className="border-t pt-4 mb-4">
                <h3 className="font-semibold mb-2">Articles:</h3>
                <div className="space-y-1">
                  {order.order_items?.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-sm">
                      <span>
                        {item.quantity}x {item.products?.name || 'Produit'}
                      </span>
                      <span>{(item.price * item.quantity).toFixed(2)} €</span>
                    </div>
                  ))}
                </div>
                {order.client_note && (
                  <div className="mt-3 p-3 bg-yellow-50 rounded-lg">
                    <span className="font-semibold">Note client: </span>
                    {order.client_note}
                  </div>
                )}
              </div>

              <button
                onClick={() => handleAccept(order.id)}
                disabled={processing === order.id}
                className="w-full py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-semibold text-lg disabled:opacity-50"
              >
                {processing === order.id ? 'Traitement...' : 'Accepter la commande'}
              </button>
            </div>
          )
        })
      ) : (
        <div className="bg-white rounded-lg shadow p-12 text-center text-gray-500">
          Aucune commande en attente
        </div>
      )}
    </div>
  )
}

