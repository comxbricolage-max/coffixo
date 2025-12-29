'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

type OrderStatus = 'PENDING' | 'ACCEPTED' | 'IN_PREPARATION' | 'READY' | 'SERVED'
type UserRole = 'OWNER' | 'SERVEUR' | 'CAISSE'

interface Order {
  id: string
  status: OrderStatus
  total_amount: number
  client_note: string | null
  created_at: string
  tables: { table_number: number; is_comptoir: boolean } | null
  order_items: Array<{ quantity: number; price: number; products: { name: string } | null }>
}

export default function OrdersList({ orders: initialOrders, staffRole }: { orders: Order[]; staffRole: UserRole }) {
  const router = useRouter()
  const [orders, setOrders] = useState(initialOrders)

  // Sync orders state with props when they change
  useEffect(() => {
    setOrders(initialOrders)
  }, [initialOrders])

  useEffect(() => {
    // Polling every 5 seconds for order updates
    const interval = setInterval(() => {
      router.refresh()
    }, 5000)

    return () => clearInterval(interval)
  }, [router])

  const statusLabels: Record<OrderStatus, string> = {
    PENDING: 'En attente',
    ACCEPTED: 'Acceptée',
    IN_PREPARATION: 'En préparation',
    READY: 'Prête',
    SERVED: 'Servie',
  }

  const statusColors: Record<OrderStatus, string> = {
    PENDING: 'bg-yellow-100 text-yellow-800',
    ACCEPTED: 'bg-blue-100 text-blue-800',
    IN_PREPARATION: 'bg-orange-100 text-orange-800',
    READY: 'bg-green-100 text-green-800',
    SERVED: 'bg-gray-100 text-gray-800',
  }

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="divide-y divide-gray-200">
        {orders.length > 0 ? (
          orders.map((order) => {
            const table = order.tables
            const tableLabel = table?.is_comptoir ? 'Comptoir' : `Table ${table?.table_number}`

            return (
              <div key={order.id} className="p-6 hover:bg-gray-50 transition">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="font-semibold text-lg">{tableLabel}</div>
                    <div className="text-sm text-gray-600 mt-1">
                      {order.order_items?.length || 0} article(s)
                    </div>
                    {order.client_note && (
                      <div className="text-sm text-gray-500 mt-1 italic">
                        &quot;{order.client_note}&quot;
                      </div>
                    )}
                    <div className="text-sm text-gray-500 mt-1">
                      {new Date(order.created_at).toLocaleString('fr-FR')}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-xl mb-2">
                      {Number(order.total_amount).toFixed(2)} €
                    </div>
                    <div className={`text-sm px-3 py-1 rounded-full inline-block ${statusColors[order.status]}`}>
                      {statusLabels[order.status]}
                    </div>
                  </div>
                </div>
              </div>
            )
          })
        ) : (
          <div className="p-6 text-center text-gray-500">
            Aucune commande
          </div>
        )}
      </div>
    </div>
  )
}

