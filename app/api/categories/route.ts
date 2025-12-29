import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { getCurrentStaff } from '@/lib/auth'
import { ObjectId } from 'mongodb'
import { Category } from '@/lib/models'

export async function GET() {
  try {
    const staff = await getCurrentStaff()
    if (!staff || staff.role !== 'OWNER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const db = await getDb()
    const categories = await db.collection<Category>('categories')
      .find({ restaurantId: staff.restaurant_id })
      .sort({ display_order: 1 })
      .toArray()

    return NextResponse.json({
      categories: categories.map((c) => ({ ...c, id: c._id!.toString() })),
    })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const staff = await getCurrentStaff()
    if (!staff || staff.role !== 'OWNER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { name } = await request.json()
    const db = await getDb()

    const categories = await db.collection<Category>('categories')
      .find({ restaurantId: staff.restaurant_id })
      .toArray()

    const maxOrder = categories.length > 0
      ? Math.max(...categories.map((c) => c.display_order), -1)
      : -1

    const category: Category = {
      restaurantId: staff.restaurant_id,
      name,
      display_order: maxOrder + 1,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await db.collection<Category>('categories').insertOne(category)

    return NextResponse.json({
      category: { ...category, id: result.insertedId.toString() },
    })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

