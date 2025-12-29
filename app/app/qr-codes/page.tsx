import { getCurrentStaff } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { getDb } from '@/lib/mongodb'
import { Table } from '@/lib/models'
import QRCodeDisplay from '@/components/QRCodeDisplay'

export default async function QRCodesPage() {
  const staff = await getCurrentStaff()
  if (!staff || staff.role !== 'OWNER') {
    redirect('/app/dashboard')
  }

  const db = await getDb()

  const tablesData = await db.collection<Table>('tables')
    .find({ restaurantId: staff.restaurant_id })
    .sort({ table_number: 1 })
    .toArray()

  const tables = tablesData.map((t) => ({
    id: t._id!.toString(),
    table_number: t.table_number,
    is_comptoir: t.is_comptoir,
    qr_code_data: t.qr_code_data,
  }))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">QR Codes</h1>
        <p className="text-gray-600 mt-2">Imprimez les QR codes pour vos tables</p>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {tables.map((table) => (
            <QRCodeDisplay
              key={table.id}
              table={table}
              restaurantId={staff.restaurant_id}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

