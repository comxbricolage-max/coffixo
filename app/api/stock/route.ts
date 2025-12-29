import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { getCurrentStaff } from '@/lib/auth'
import { ObjectId } from 'mongodb'
import { StockItem } from '@/lib/models'

export async function GET() {
  try {
    const staff = await getCurrentStaff()
    if (!staff || staff.role !== 'OWNER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const db = await getDb()
    const items = await db.collection<StockItem>('stock_items')
      .find({ restaurantId: staff.restaurant_id })
      .sort({ name: 1 })
      .toArray()

    return NextResponse.json({
      items: items.map((i) => ({ ...i, id: i._id!.toString() })),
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

    const { name, quantity, minimum_threshold, unit } = await request.json()

    const db = await getDb()

    const item: StockItem = {
      restaurantId: staff.restaurant_id,
      name,
      quantity: parseInt(quantity) || 0,
      minimum_threshold: parseInt(minimum_threshold) || 0,
      unit: unit || 'unit',
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await db.collection<StockItem>('stock_items').insertOne(item)

    return NextResponse.json({
      item: { ...item, id: result.insertedId.toString() },
    })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const staff = await getCurrentStaff()
    if (!staff || staff.role !== 'OWNER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { itemId, quantity } = await request.json()

    const db = await getDb()

    await db.collection<StockItem>('stock_items').updateOne(
      { _id: new ObjectId(itemId) },
      {
        $set: {
          quantity: parseInt(quantity),
          updatedAt: new Date(),
        },
      }
    )

    return NextResponse.json({ success: true })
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
    const itemId = searchParams.get('itemId')

    if (!itemId) {
      return NextResponse.json({ error: 'itemId is required' }, { status: 400 })
    }

    const db = await getDb()

    await db.collection<StockItem>('stock_items').deleteOne({
      _id: new ObjectId(itemId),
    })

    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

