'use client'

import { useEffect, useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import OrderStatus from '@/components/OrderStatus'

interface Category {
  id: string
  name: string
}

interface Product {
  id: string
  category_id: string
  name: string
  price: number
  image_url: string | null
  is_active: boolean
}

interface CartItem {
  product: Product
  quantity: number
  note: string
}

function OrderPageContent() {
  const searchParams = useSearchParams()
  const [loading, setLoading] = useState(true)
  const [categories, setCategories] = useState<Category[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [cart, setCart] = useState<CartItem[]>([])
  const [tableInfo, setTableInfo] = useState<{ table_number: number; is_comptoir: boolean; tableId: string } | null>(null)
  const [restaurant, setRestaurant] = useState<any>(null)
  const [orderId, setOrderId] = useState<string | null>(null)
  const [clientNote, setClientNote] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadData = async () => {
      try {
        const qrData = searchParams.get('data')
        if (!qrData) {
          setError('QR code invalide - données manquantes')
          setLoading(false)
          return
        }

        let data
        try {
          data = JSON.parse(decodeURIComponent(qrData))
        } catch (parseError) {
          setError('QR code invalide - format incorrect')
          setLoading(false)
          return
        }

        const { restaurant_id, table_number, is_comptoir } = data
        
        if (!restaurant_id) {
          setError('QR code invalide - restaurant introuvable')
          setLoading(false)
          return
        }

        setTableInfo({ table_number: table_number || 0, is_comptoir: is_comptoir || false, tableId: '' })

        // Fetch menu data
        const menuResponse = await fetch(`/api/public/menu?restaurantId=${restaurant_id}`)
        const menuData = await menuResponse.json()

        if (!menuResponse.ok) {
          throw new Error(menuData.error || 'Failed to load menu')
        }

        setRestaurant(menuData.restaurant)
        setCategories(menuData.categories || [])
        setProducts(menuData.products || [])

        // Fetch table data
        const tableResponse = await fetch(
          `/api/public/tables?restaurantId=${restaurant_id}&tableNumber=${table_number || 0}&isComptoir=${is_comptoir || false}`
        )
        const tableData = await tableResponse.json()

        if (tableResponse.ok && tableData.table) {
          setTableInfo({
            table_number: table_number || 0,
            is_comptoir: is_comptoir || false,
            tableId: tableData.table.id,
          })
        }
      } catch (error: any) {
        console.error('Error loading data:', error)
        setError('Erreur lors du chargement: ' + (error.message || 'Erreur inconnue'))
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [searchParams])

  const addToCart = (product: Product) => {
    const existingItem = cart.find(item => item.product.id === product.id)
    if (existingItem) {
      setCart(cart.map(item =>
        item.product.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ))
    } else {
      setCart([...cart, { product, quantity: 1, note: '' }])
    }
  }

  const removeFromCart = (productId: string) => {
    setCart(cart.filter(item => item.product.id !== productId))
  }

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId)
      return
    }
    setCart(cart.map(item =>
      item.product.id === productId
        ? { ...item, quantity }
        : item
    ))
  }

  const handlePlaceOrder = async () => {
    if (cart.length === 0) {
      alert('Votre panier est vide')
      return
    }

    if (!tableInfo || !restaurant || !tableInfo.tableId) {
      alert('Erreur: informations de table manquantes')
      return
    }

    try {
      const total = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0)

      const orderItems = cart.map(item => ({
        product_id: item.product.id,
        quantity: item.quantity,
        price: item.product.price,
        note: item.note || null,
      }))

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          restaurantId: restaurant.id,
          tableId: tableInfo.tableId,
          items: orderItems,
          total_amount: total,
          client_note: clientNote || null,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create order')
      }

      setOrderId(data.order.id)
      setCart([])
      setClientNote('')
    } catch (error: any) {
      alert('Erreur lors de la commande: ' + error.message)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Chargement...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
          <div className="text-red-600 text-4xl mb-4">⚠️</div>
          <h1 className="text-2xl font-bold mb-4 text-gray-900">Erreur</h1>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => window.location.href = '/'}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            Retour à l&apos;accueil
          </button>
        </div>
      </div>
    )
  }

  if (orderId) {
    return <OrderStatus orderId={orderId} restaurantId={restaurant.id} />
  }

  const total = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0)
  const tableLabel = tableInfo?.is_comptoir ? 'Comptoir' : `Table ${tableInfo?.table_number}`

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b sticky top-0 z-10 p-4">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold">{restaurant?.name || 'Menu'}</h1>
          <div className="bg-blue-100 text-blue-800 px-4 py-2 rounded-full font-semibold">
            {tableLabel}
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-4">
        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            {categories.length === 0 || products.length === 0 ? (
              <div className="bg-white rounded-lg shadow p-8 text-center">
                <p className="text-gray-500">Le menu n&apos;est pas encore disponible.</p>
              </div>
            ) : (
              categories.map((category) => {
                const categoryProducts = products.filter(p => p.category_id === category.id)
                if (categoryProducts.length === 0) return null

                return (
                  <div key={category.id} className="bg-white rounded-lg shadow p-4">
                    <h2 className="text-xl font-bold mb-4">{category.name}</h2>
                    <div className="grid grid-cols-2 gap-4">
                      {categoryProducts.map((product) => (
                        <button
                          key={product.id}
                          onClick={() => addToCart(product)}
                          className="text-left p-4 border border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition"
                        >
                          <div className="font-semibold">{product.name}</div>
                          <div className="text-blue-600 font-bold mt-1">
                            {product.price.toFixed(2)} €
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )
              })
            )}
          </div>

          <div className="md:col-span-1">
            <div className="bg-white rounded-lg shadow sticky top-20 p-4">
              <h2 className="text-xl font-bold mb-4">Panier</h2>
              {cart.length === 0 ? (
                <p className="text-gray-500 text-center py-8">Votre panier est vide</p>
              ) : (
                <div className="space-y-3 mb-4">
                  {cart.map((item) => (
                    <div key={item.product.id} className="border-b pb-3">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="font-semibold">{item.product.name}</div>
                          <div className="text-sm text-gray-600">
                            {(item.product.price * item.quantity).toFixed(2)} €
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                            className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center"
                          >
                            -
                          </button>
                          <span className="w-8 text-center">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                            className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center"
                          >
                            +
                          </button>
                          <button
                            onClick={() => removeFromCart(item.product.id)}
                            className="ml-2 text-red-600"
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {cart.length > 0 && (
                <>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Note (optionnel)
                    </label>
                    <textarea
                      value={clientNote}
                      onChange={(e) => setClientNote(e.target.value)}
                      placeholder="Instructions spéciales..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                      rows={3}
                    />
                  </div>
                  <div className="border-t pt-4 mb-4">
                    <div className="flex justify-between items-center text-lg font-bold">
                      <span>Total</span>
                      <span>{total.toFixed(2)} €</span>
                    </div>
                  </div>
                  <button
                    onClick={handlePlaceOrder}
                    className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold text-lg"
                  >
                    Commander
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function OrderPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Chargement...</div>
      </div>
    }>
      <OrderPageContent />
    </Suspense>
  )
}

