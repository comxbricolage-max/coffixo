import { getCurrentStaff } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { getDb } from '@/lib/mongodb'
import { ObjectId } from 'mongodb'
import { Order, Table, OrderItem, Product } from '@/lib/models'
import OrdersList from '@/components/OrdersList'

export default async function OrdersPage() {
  const staff = await getCurrentStaff()
  if (!staff) redirect('/app/login')

  const db = await getDb()

  const ordersData = await db.collection<Order>('orders')
    .find({ restaurantId: staff.restaurant_id })
    .sort({ createdAt: -1 })
    .limit(50)
    .toArray()

  // Populate related data
  const orders = await Promise.all(
    ordersData.map(async (order) => {
      const tableId = typeof order.tableId === 'string' ? order.tableId : order.tableId.toString()
      const table = await db.collection<Table>('tables').findOne({
        _id: new ObjectId(tableId),
      })

      const orderItems = await db.collection<OrderItem>('order_items')
        .find({ orderId: typeof order._id === 'string' ? order._id : order._id!.toString() })
        .toArray()

      const itemsWithProducts = await Promise.all(
        orderItems.map(async (item) => {
          const productId = typeof item.productId === 'string' ? item.productId : item.productId.toString()
          const product = await db.collection<Product>('products').findOne({
            _id: new ObjectId(productId),
          })
          return {
            ...item,
            products: product ? { name: product.name } : null,
          }
        })
      )

      return {
        ...order,
        id: typeof order._id === 'string' ? order._id : order._id!.toString(),
        tables: table,
        order_items: itemsWithProducts,
        created_at: order.createdAt.toISOString(),
        client_note: order.client_note ?? null,
      }
    })
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Toutes les commandes</h1>
        <p className="text-gray-600 mt-2">Gérez toutes les commandes de votre restaurant</p>
      </div>

      <OrdersList orders={orders} staffRole={staff.role} />
    </div>
  )
}

