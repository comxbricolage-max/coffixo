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

export default function AcceptedOrdersList({ orders: initialOrders, staffRole }: { orders: Order[]; staffRole: UserRole }) {
  const router = useRouter()
  const [orders, setOrders] = useState(initialOrders)
  const [processing, setProcessing] = useState<string | null>(null)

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

  const updateStatus = async (orderId: string, newStatus: OrderStatus) => {
    setProcessing(orderId)
    try {
      const response = await fetch('/api/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId,
          status: newStatus,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to update order')
      }

      router.refresh()
    } catch (error: any) {
      alert('Erreur: ' + error.message)
    } finally {
      setProcessing(null)
    }
  }

  const printTicket = (order: Order) => {
    const table = order.tables
    const tableLabel = table?.is_comptoir ? 'Comptoir' : `Table ${table?.table_number}`
    
    const printWindow = window.open('', '_blank')
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Ticket - ${tableLabel}</title>
            <style>
              body {
                font-family: Arial, sans-serif;
                padding: 20px;
                max-width: 300px;
                margin: 0 auto;
              }
              .header {
                text-align: center;
                border-bottom: 2px solid #000;
                padding-bottom: 10px;
                margin-bottom: 20px;
              }
              .item {
                display: flex;
                justify-content: space-between;
                margin-bottom: 8px;
              }
              .total {
                border-top: 2px solid #000;
                padding-top: 10px;
                margin-top: 10px;
                font-weight: bold;
                display: flex;
                justify-content: space-between;
              }
              .note {
                margin-top: 10px;
                padding: 10px;
                background: #f0f0f0;
                font-style: italic;
              }
            </style>
          </head>
          <body>
            <div class="header">
              <h2>COMMANDE #${order.id.slice(0, 8)}</h2>
              <p>${tableLabel}</p>
              <p>${new Date(order.created_at).toLocaleString('fr-FR')}</p>
            </div>
            <div class="items">
              ${order.order_items?.map((item: any) => `
                <div class="item">
                  <span>${item.quantity}x ${item.products?.name || 'Produit'}</span>
                  <span>${(item.price * item.quantity).toFixed(2)} €</span>
                </div>
              `).join('')}
            </div>
            <div class="total">
              <span>TOTAL</span>
              <span>${Number(order.total_amount).toFixed(2)} €</span>
            </div>
            ${order.client_note ? `<div class="note">Note: ${order.client_note}</div>` : ''}
          </body>
        </html>
      `)
      printWindow.document.close()
      printWindow.print()
    }
  }

  const getNextStatus = (currentStatus: OrderStatus): OrderStatus | null => {
    if (currentStatus === 'ACCEPTED') return 'IN_PREPARATION'
    if (currentStatus === 'IN_PREPARATION') return 'READY'
    if (currentStatus === 'READY') return 'SERVED'
    return null
  }

  const statusLabels: Record<OrderStatus, string> = {
    PENDING: 'En attente',
    ACCEPTED: 'Acceptée',
    IN_PREPARATION: 'En préparation',
    READY: 'Prête',
    SERVED: 'Servie',
  }

  return (
    <div className="space-y-4">
      {orders.length > 0 ? (
        orders.map((order) => {
          const table = order.tables
          const tableLabel = table?.is_comptoir ? 'Comptoir' : `Table ${table?.table_number}`
          const nextStatus = getNextStatus(order.status)

          return (
            <div key={order.id} className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <div className="text-2xl font-bold">{tableLabel}</div>
                  <div className="text-gray-600 mt-1">
                    {new Date(order.created_at).toLocaleString('fr-FR')}
                  </div>
                  <div className={`mt-2 inline-block px-3 py-1 rounded-full text-sm ${
                    order.status === 'ACCEPTED' ? 'bg-blue-100 text-blue-800' :
                    order.status === 'IN_PREPARATION' ? 'bg-orange-100 text-orange-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {statusLabels[order.status]}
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

              <div className="flex gap-2">
                <button
                  onClick={() => printTicket(order)}
                  className="flex-1 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition"
                >
                  Imprimer
                </button>
                {nextStatus && (
                  <button
                    onClick={() => updateStatus(order.id, nextStatus)}
                    disabled={processing === order.id}
                    className="flex-1 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
                  >
                    {processing === order.id ? '...' : 
                     nextStatus === 'IN_PREPARATION' ? 'En préparation' :
                     nextStatus === 'READY' ? 'Prête' :
                     'Servie'}
                  </button>
                )}
              </div>
            </div>
          )
        })
      ) : (
        <div className="bg-white rounded-lg shadow p-12 text-center text-gray-500">
          Aucune commande acceptée
        </div>
      )}
    </div>
  )
}

