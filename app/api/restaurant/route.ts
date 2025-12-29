import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { getCurrentStaff } from '@/lib/auth'
import { ObjectId } from 'mongodb'
import { Restaurant, Table } from '@/lib/models'

export async function GET() {
  try {
    const staff = await getCurrentStaff()
    if (!staff) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const db = await getDb()
    const restaurant = await db.collection<Restaurant>('restaurants').findOne({
      _id: new ObjectId(staff.restaurant_id),
    })

    if (!restaurant) {
      return NextResponse.json({ error: 'Restaurant not found' }, { status: 404 })
    }

    return NextResponse.json({ restaurant: { ...restaurant, id: restaurant._id!.toString() } })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const staff = await getCurrentStaff()
    if (!staff || staff.role !== 'OWNER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { name, primary_color, number_of_tables, server_approval_enabled } = body

    const db = await getDb()
    
    const restaurant = await db.collection<Restaurant>('restaurants').findOne({
      _id: new ObjectId(staff.restaurant_id),
    })

    if (!restaurant) {
      return NextResponse.json({ error: 'Restaurant not found' }, { status: 404 })
    }

    await db.collection<Restaurant>('restaurants').updateOne(
      { _id: new ObjectId(staff.restaurant_id) },
      {
        $set: {
          name,
          primary_color,
          number_of_tables,
          server_approval_enabled,
          updatedAt: new Date(),
        },
      }
    )

    // Regenerate QR codes if table count changed
    if (number_of_tables !== restaurant.number_of_tables) {
      const existingTables = await db.collection<Table>('tables')
        .find({ restaurantId: staff.restaurant_id, is_comptoir: false })
        .toArray()

      // Delete excess tables
      const tablesToDelete = existingTables.filter(
        (t) => t.table_number > number_of_tables
      )
      if (tablesToDelete.length > 0) {
        await db.collection<Table>('tables').deleteMany({
          _id: { $in: tablesToDelete.map((t) => new ObjectId(t._id!)) },
        })
      }

      // Create missing tables
      for (let i = 1; i <= number_of_tables; i++) {
        const exists = existingTables.some((t) => t.table_number === i)
        if (!exists) {
          const qrData = JSON.stringify({
            restaurant_id: staff.restaurant_id,
            table_number: i,
          })
          await db.collection<Table>('tables').insertOne({
            restaurantId: staff.restaurant_id,
            table_number: i,
            qr_code_data: qrData,
            is_comptoir: false,
            createdAt: new Date(),
          })
        }
      }

      // Ensure comptoir exists
      const comptoir = await db.collection<Table>('tables').findOne({
        restaurantId: staff.restaurant_id,
        is_comptoir: true,
      })

      if (!comptoir) {
        const qrData = JSON.stringify({
          restaurant_id: staff.restaurant_id,
          table_number: 0,
          is_comptoir: true,
        })
        await db.collection<Table>('tables').insertOne({
          restaurantId: staff.restaurant_id,
          table_number: 0,
          qr_code_data: qrData,
          is_comptoir: true,
          createdAt: new Date(),
        })
      }
    }

    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

