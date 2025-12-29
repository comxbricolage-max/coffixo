import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { getCurrentStaff } from '@/lib/auth'
import { ObjectId } from 'mongodb'
import { Staff } from '@/lib/models'

export async function GET() {
  try {
    const staff = await getCurrentStaff()
    if (!staff || staff.role !== 'OWNER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const db = await getDb()
    const staffMembers = await db.collection<Staff>('staff')
      .find({ restaurantId: staff.restaurant_id })
      .sort({ createdAt: -1 })
      .toArray()

    return NextResponse.json({
      staff: staffMembers.map((s) => ({
        ...s,
        id: s._id!.toString(),
        restaurant_id: s.restaurantId,
      })),
    })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const staff = await getCurrentStaff()
    if (!staff || staff.role !== 'OWNER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const staffId = searchParams.get('staffId')

    if (!staffId) {
      return NextResponse.json({ error: 'staffId is required' }, { status: 400 })
    }

    // Prevent deleting yourself
    if (staffId === staff.id) {
      return NextResponse.json({ error: 'Cannot delete yourself' }, { status: 400 })
    }

    const db = await getDb()

    await db.collection<Staff>('staff').deleteOne({
      _id: new ObjectId(staffId),
    })

    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

