import { getCurrentStaff } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { getDb } from '@/lib/mongodb'
import { Category, Product } from '@/lib/models'
import MenuManager from '@/components/MenuManager'

export default async function MenuPage() {
  const staff = await getCurrentStaff()
  if (!staff || staff.role !== 'OWNER') {
    redirect('/app/dashboard')
  }

  const db = await getDb()

  const categories = await db.collection<Category>('categories')
    .find({ restaurantId: staff.restaurant_id })
    .sort({ display_order: 1 })
    .toArray()

  const products = await db.collection<Product>('products')
    .find({ restaurantId: staff.restaurant_id })
    .sort({ display_order: 1 })
    .toArray()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Gestion du menu</h1>
        <p className="text-gray-600 mt-2">Organisez vos catégories et produits</p>
      </div>

      <MenuManager 
        restaurantId={staff.restaurant_id}
        initialCategories={categories.map((c) => ({ ...c, id: typeof c._id === 'string' ? c._id : c._id!.toString() }))}
        initialProducts={products.map((p) => ({ 
          ...p, 
          id: typeof p._id === 'string' ? p._id : p._id!.toString(),
          image_url: p.image_url || null,
        }))}
      />
    </div>
  )
}

