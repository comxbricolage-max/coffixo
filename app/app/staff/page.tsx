import { getCurrentStaff } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { getDb } from '@/lib/mongodb'
import { Staff } from '@/lib/models'
import StaffManager from '@/components/StaffManager'

export default async function StaffPage() {
  const staff = await getCurrentStaff()
  if (!staff || staff.role !== 'OWNER') {
    redirect('/app/dashboard')
  }

  const db = await getDb()

  const staffMembers = await db.collection<Staff>('staff')
    .find({ restaurantId: staff.restaurant_id })
    .sort({ createdAt: -1 })
    .toArray()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Gestion du personnel</h1>
        <p className="text-gray-600 mt-2">Ajoutez et gérez les membres de votre équipe</p>
      </div>

      <StaffManager
        restaurantId={staff.restaurant_id}
        initialStaff={staffMembers.map((s) => ({
          ...s,
          id: typeof s._id === 'string' ? s._id : s._id!.toString(),
          restaurant_id: s.restaurantId,
          pin_code: s.pin_code ?? null,
        }))}
      />
    </div>
  )
}

