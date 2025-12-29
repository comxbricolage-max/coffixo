import { getCurrentStaff } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { getDb } from '@/lib/mongodb'
import { ObjectId } from 'mongodb'
import { Restaurant, Order, Table, OrderItem, Product } from '@/lib/models'

export default async function DashboardPage() {
  const staff = await getCurrentStaff()
  if (!staff) redirect('/app/login')

  const db = await getDb()

  const restaurant = await db.collection<Restaurant>('restaurants').findOne({
    _id: new ObjectId(staff.restaurant_id),
  })

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const todayOrders = await db.collection<Order>('orders')
    .find({
      restaurantId: staff.restaurant_id,
      createdAt: { $gte: today },
    })
    .toArray()

  const orders = todayOrders as Array<{ _id: string; status: string; total_amount: number }>
  const pendingCount = orders.filter(o => o.status === 'PENDING').length
  const acceptedCount = orders.filter(o => o.status === 'ACCEPTED').length
  const inPreparationCount = orders.filter(o => o.status === 'IN_PREPARATION').length
  const readyCount = orders.filter(o => o.status === 'READY').length
  const totalRevenue = orders.reduce((sum, o) => sum + Number(o.total_amount), 0)

  const recentOrdersData = await db.collection<Order>('orders')
    .find({ restaurantId: staff.restaurant_id })
    .sort({ createdAt: -1 })
    .limit(10)
    .toArray()

  // Populate related data
  const recentOrders = await Promise.all(
    recentOrdersData.map(async (order) => {
      const tableId = typeof order.tableId === 'string' ? order.tableId : order.tableId.toString()
      const table = await db.collection<Table>('tables').findOne({
        _id: new ObjectId(tableId),
      })
      
      const orderItems = await db.collection<OrderItem>('order_items')
        .find({ orderId: order._id!.toString() })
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
        id: order._id!.toString(),
        tables: table,
        order_items: itemsWithProducts,
      }
    })
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Tableau de bord</h1>
        <p className="text-gray-600 mt-2">Bienvenue, {staff.name}</p>
      </div>

      {restaurant && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold mb-4">{restaurant.name}</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{pendingCount}</div>
              <div className="text-sm text-gray-600">En attente</div>
            </div>
            <div className="bg-yellow-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-yellow-600">{acceptedCount + inPreparationCount}</div>
              <div className="text-sm text-gray-600">En préparation</div>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{readyCount}</div>
              <div className="text-sm text-gray-600">Prêtes</div>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">{totalRevenue.toFixed(2)} €</div>
              <div className="text-sm text-gray-600">Revenus aujourd&apos;hui</div>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold">Commandes récentes</h2>
        </div>
        <div className="divide-y divide-gray-200">
          {recentOrders && recentOrders.length > 0 ? (
            recentOrders.map((order: any) => {
              const table = order.tables
              const tableLabel = table?.is_comptoir ? 'Comptoir' : `Table ${table?.table_number}`
              
              return (
                <div key={order.id} className="p-6 hover:bg-gray-50 transition">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-semibold">{tableLabel}</div>
                      <div className="text-sm text-gray-600">
                        {order.order_items?.length || 0} article(s)
                      </div>
                      <div className="text-sm text-gray-500">
                        {new Date(order.createdAt).toLocaleString('fr-FR')}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-lg">{Number(order.total_amount).toFixed(2)} €</div>
                      <div className={`text-sm px-2 py-1 rounded-full inline-block ${
                        order.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                        order.status === 'ACCEPTED' ? 'bg-blue-100 text-blue-800' :
                        order.status === 'IN_PREPARATION' ? 'bg-orange-100 text-orange-800' :
                        order.status === 'READY' ? 'bg-green-100 text-green-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {order.status === 'PENDING' ? 'En attente' :
                         order.status === 'ACCEPTED' ? 'Acceptée' :
                         order.status === 'IN_PREPARATION' ? 'En préparation' :
                         order.status === 'READY' ? 'Prête' :
                         'Servie'}
                      </div>
                    </div>
                  </div>
                </div>
              )
            })
          ) : (
            <div className="p-6 text-center text-gray-500">
              Aucune commande récente
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

