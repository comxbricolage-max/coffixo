import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { getCurrentStaff } from '@/lib/auth'
import { ObjectId } from 'mongodb'
import { Product } from '@/lib/models'

export async function GET(request: NextRequest) {
  try {
    const staff = await getCurrentStaff()
    if (!staff) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const activeOnly = searchParams.get('active') === 'true'

    const db = await getDb()
    const query: any = { restaurantId: staff.restaurant_id }
    if (activeOnly) {
      query.is_active = true
    }

    const products = await db.collection<Product>('products')
      .find(query)
      .sort({ display_order: 1 })
      .toArray()

    return NextResponse.json({
      products: products.map((p) => ({ ...p, id: p._id!.toString() })),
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

    const body = await request.json()
    const { categoryId, name, price, is_active } = body

    const db = await getDb()

    const categoryProducts = await db.collection<Product>('products')
      .find({ restaurantId: staff.restaurant_id, categoryId })
      .toArray()

    const maxOrder = categoryProducts.length > 0
      ? Math.max(...categoryProducts.map((p) => p.display_order), -1)
      : -1

    const product: Product = {
      restaurantId: staff.restaurant_id,
      categoryId,
      name,
      price: parseFloat(price),
      is_active: is_active !== false,
      display_order: maxOrder + 1,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await db.collection<Product>('products').insertOne(product)

    return NextResponse.json({
      product: { ...product, id: result.insertedId.toString() },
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

    const { productId, is_active } = await request.json()
    const db = await getDb()

    await db.collection<Product>('products').updateOne(
      { _id: new ObjectId(productId) },
      {
        $set: {
          is_active,
          updatedAt: new Date(),
        },
      }
    )

    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

