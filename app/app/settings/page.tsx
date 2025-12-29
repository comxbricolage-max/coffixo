import { getCurrentStaff } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { getDb } from '@/lib/mongodb'
import { ObjectId } from 'mongodb'
import { Restaurant } from '@/lib/models'
import SettingsForm from '@/components/SettingsForm'

export default async function SettingsPage() {
  const staff = await getCurrentStaff()
  if (!staff || staff.role !== 'OWNER') {
    redirect('/app/dashboard')
  }

  const db = await getDb()
  const restaurant = await db.collection<Restaurant>('restaurants').findOne({
    _id: new ObjectId(staff.restaurant_id),
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Paramètres du restaurant</h1>
        <p className="text-gray-600 mt-2">Configurez les paramètres de votre restaurant</p>
      </div>

      {restaurant && (
        <SettingsForm
          restaurant={{
            ...restaurant,
            id: restaurant._id!.toString(),
            logo_url: restaurant.logo_url || null,
          }}
        />
      )}
    </div>
  )
}

