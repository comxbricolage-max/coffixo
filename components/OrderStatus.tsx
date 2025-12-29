'use client'

import { useEffect, useState } from 'react'

type OrderStatusType = 'PENDING' | 'ACCEPTED' | 'IN_PREPARATION' | 'READY' | 'SERVED'

interface OrderStatusProps {
  orderId: string
  restaurantId: string
}

const statusSteps: OrderStatusType[] = ['PENDING', 'ACCEPTED', 'IN_PREPARATION', 'READY', 'SERVED']
const statusLabels: Record<OrderStatusType, string> = {
  PENDING: 'En attente',
  ACCEPTED: 'Acceptée',
  IN_PREPARATION: 'En préparation',
  READY: 'Prête',
  SERVED: 'Servie',
}

export default function OrderStatus({ orderId, restaurantId }: OrderStatusProps) {
  const [order, setOrder] = useState<any>(null)
  const [orderItems, setOrderItems] = useState<any[]>([])
  const [tableInfo, setTableInfo] = useState<any>(null)

  useEffect(() => {
    const loadOrder = async () => {
      try {
        const response = await fetch(`/api/public/order/${orderId}`)
        const data = await response.json()

        if (!response.ok) {
          console.error('Error loading order:', data.error)
          return
        }

        setOrder(data.order)
        setOrderItems(data.orderItems || [])
        setTableInfo(data.table || null)
      } catch (error) {
        console.error('Error loading order:', error)
      }
    }

    loadOrder()

    // Polling every 3 seconds for order updates
    const interval = setInterval(() => {
      loadOrder()
    }, 3000)

    return () => clearInterval(interval)
  }, [orderId])

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Chargement...</div>
      </div>
    )
  }

  const orderStatus = order.status as OrderStatusType
  const currentStepIndex = statusSteps.indexOf(orderStatus)
  const tableLabel = tableInfo?.is_comptoir ? 'Comptoir' : `Table ${tableInfo?.table_number}`

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-6">
        <h1 className="text-2xl font-bold text-center mb-6">Statut de votre commande</h1>

        <div className="mb-6">
          <div className="text-center text-gray-600 mb-4">{tableLabel}</div>
          
          <div className="relative">
            <div className="flex justify-between mb-2">
              {statusSteps.map((step, index) => (
                <div
                  key={step}
                  className={`flex-1 text-xs text-center ${
                    index <= currentStepIndex ? 'text-blue-600 font-semibold' : 'text-gray-400'
                  }`}
                >
                  {index + 1}
                </div>
              ))}
            </div>
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 transition-all duration-500"
                style={{ width: `${((currentStepIndex + 1) / statusSteps.length) * 100}%` }}
              />
            </div>
            <div className="flex justify-between mt-2">
              {statusSteps.map((step) => (
                <div
                  key={step}
                  className={`text-xs text-center ${
                    step === orderStatus ? 'text-blue-600 font-semibold' : 'text-gray-400'
                  }`}
                >
                  {statusLabels[step]}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="text-center mb-6">
          <div className={`inline-block px-4 py-2 rounded-full text-lg font-semibold ${
            orderStatus === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
            orderStatus === 'ACCEPTED' ? 'bg-blue-100 text-blue-800' :
            orderStatus === 'IN_PREPARATION' ? 'bg-orange-100 text-orange-800' :
            orderStatus === 'READY' ? 'bg-green-100 text-green-800' :
            'bg-gray-100 text-gray-800'
          }`}>
            {statusLabels[orderStatus]}
          </div>
        </div>

        <div className="border-t pt-4 mb-4">
          <h2 className="font-semibold mb-2">Détails de la commande</h2>
          <div className="space-y-2">
            {orderItems.map((item: any) => (
              <div key={item.id} className="flex justify-between text-sm">
                <span>
                  {item.quantity}x {item.products?.name || 'Produit'}
                </span>
                <span>{(item.price * item.quantity).toFixed(2)} €</span>
              </div>
            ))}
          </div>
          {order.client_note && (
            <div className="mt-3 p-2 bg-gray-50 rounded text-sm">
              <span className="font-semibold">Note: </span>
              {order.client_note}
            </div>
          )}
          <div className="mt-3 pt-3 border-t flex justify-between font-bold">
            <span>Total</span>
            <span>{Number(order.total_amount || (order as any).total_amount).toFixed(2)} €</span>
          </div>
        </div>

        <div className="text-center text-sm text-gray-500">
          Cette page se met à jour automatiquement
        </div>
      </div>
    </div>
  )
}

