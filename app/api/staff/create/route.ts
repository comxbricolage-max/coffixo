import { getCurrentStaff } from '@/lib/auth'
import { NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { hashPassword } from '@/lib/auth'
import { Staff } from '@/lib/models'

export async function POST(request: Request) {
  try {
    const staff = await getCurrentStaff()
    if (!staff || staff.role !== 'OWNER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { name, email, password, role, pin_code } = body

    const db = await getDb()

    // Check if email already exists
    const existingStaff = await db.collection<Staff>('staff').findOne({ email })
    if (existingStaff) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 400 })
    }

    const hashedPassword = await hashPassword(password)

    const newStaff: Staff = {
      restaurantId: staff.restaurant_id,
      email,
      password: hashedPassword,
      name,
      role,
      pin_code: pin_code || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await db.collection<Staff>('staff').insertOne(newStaff)

    return NextResponse.json({ success: true, userId: result.insertedId.toString() })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

