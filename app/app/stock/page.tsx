import { getCurrentStaff } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { getDb } from '@/lib/mongodb'
import { StockItem } from '@/lib/models'
import StockManager from '@/components/StockManager'

export default async function StockPage() {
  const staff = await getCurrentStaff()
  if (!staff || staff.role !== 'OWNER') {
    redirect('/app/dashboard')
  }

  const db = await getDb()

  const stockItems = await db.collection<StockItem>('stock_items')
    .find({ restaurantId: staff.restaurant_id })
    .sort({ name: 1 })
    .toArray()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Gestion du stock</h1>
        <p className="text-gray-600 mt-2">Suivez vos stocks et recevez des alertes de faible stock</p>
      </div>

      <StockManager
        restaurantId={staff.restaurant_id}
        initialItems={stockItems.map((s) => ({
          ...s,
          id: s._id!.toString(),
          restaurant_id: s.restaurantId,
        }))}
      />
    </div>
  )
}

