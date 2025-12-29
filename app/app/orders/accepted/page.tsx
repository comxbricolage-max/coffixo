import { getCurrentStaff } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { getDb } from '@/lib/mongodb'
import { ObjectId } from 'mongodb'
import { Order, Table, OrderItem, Product } from '@/lib/models'
import AcceptedOrdersList from '@/components/AcceptedOrdersList'

export default async function AcceptedOrdersPage() {
  const staff = await getCurrentStaff()
  if (!staff || (staff.role !== 'OWNER' && staff.role !== 'CAISSE')) {
    redirect('/app/dashboard')
  }

  const db = await getDb()

  const ordersData = await db.collection<Order>('orders')
    .find({
      restaurantId: staff.restaurant_id,
      status: { $in: ['ACCEPTED', 'IN_PREPARATION', 'READY'] },
    })
    .sort({ createdAt: 1 })
    .toArray()

  // Populate related data
  const orders = await Promise.all(
    ordersData.map(async (order) => {
      const table = await db.collection<Table>('tables').findOne({
        _id: new ObjectId(order.tableId as string),
      })

      const orderItems = await db.collection<OrderItem>('order_items')
        .find({ orderId: order._id!.toString() })
        .toArray()

      const itemsWithProducts = await Promise.all(
        orderItems.map(async (item) => {
          const product = await db.collection<Product>('products').findOne({
            _id: new ObjectId(item.productId as string),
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
        <h1 className="text-3xl font-bold text-gray-900">Commandes acceptées</h1>
        <p className="text-gray-600 mt-2">Gérez la préparation des commandes</p>
      </div>

      <AcceptedOrdersList orders={orders} staffRole={staff.role} />
    </div>
  )
}

