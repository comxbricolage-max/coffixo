import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { ObjectId } from 'mongodb'
import { Restaurant, Category, Product } from '@/lib/models'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const restaurantId = searchParams.get('restaurantId')

    if (!restaurantId) {
      return NextResponse.json({ error: 'restaurantId is required' }, { status: 400 })
    }

    const db = await getDb()

    const restaurant = await db.collection<Restaurant>('restaurants').findOne({
      _id: new ObjectId(restaurantId),
    })

    if (!restaurant) {
      return NextResponse.json({ error: 'Restaurant not found' }, { status: 404 })
    }

    const categories = await db.collection<Category>('categories')
      .find({ restaurantId })
      .sort({ display_order: 1 })
      .toArray()

    const products = await db.collection<Product>('products')
      .find({ restaurantId, is_active: true })
      .sort({ display_order: 1 })
      .toArray()

    return NextResponse.json({
      restaurant: { ...restaurant, id: restaurant._id!.toString() },
      categories: categories.map((c) => ({ ...c, id: c._id!.toString() })),
      products: products.map((p) => ({ ...p, id: p._id!.toString() })),
    })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

