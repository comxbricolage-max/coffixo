import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { getCurrentStaff } from '@/lib/auth'
import { ObjectId } from 'mongodb'
import { Order, Table, OrderItem, Product } from '@/lib/models'

export async function GET(request: NextRequest) {
  try {
    const staff = await getCurrentStaff()
    if (!staff) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const limit = parseInt(searchParams.get('limit') || '50')

    const db = await getDb()
    const query: any = { restaurantId: staff.restaurant_id }
    if (status) {
      query.status = status
    }

    const orders = await db.collection<Order>('orders')
      .find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .toArray()

    // Populate related data
    const ordersWithDetails = await Promise.all(
      orders.map(async (order) => {
        const table = await db.collection<Table>('tables').findOne({
          _id: new ObjectId(order.tableId),
        })

        const orderItems = await db.collection<OrderItem>('order_items')
          .find({ orderId: order._id!.toString() })
          .toArray()

        const itemsWithProducts = await Promise.all(
          orderItems.map(async (item) => {
            const product = await db.collection<Product>('products').findOne({
              _id: new ObjectId(item.productId),
            })
            return {
              ...item,
              products: product ? { name: product.name } : null,
            }
          })
        )

        return {
          ...order,
          id: order._id!.toString(),
          tables: table,
          order_items: itemsWithProducts,
        }
      })
    )

    return NextResponse.json({ orders: ordersWithDetails })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { restaurantId, tableId, items, total_amount, client_note } = body

    const db = await getDb()

    const order: Order = {
      restaurantId,
      tableId,
      status: 'PENDING',
      total_amount: parseFloat(total_amount),
      client_note: client_note || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const orderResult = await db.collection<Order>('orders').insertOne(order)
    const orderId = orderResult.insertedId.toString()

    // Insert order items
    const orderItems = items.map((item: any) => ({
      orderId,
      productId: item.product_id,
      quantity: item.quantity,
      price: item.price,
      note: item.note || null,
      createdAt: new Date(),
    }))

    await db.collection<OrderItem>('order_items').insertMany(orderItems)

    return NextResponse.json({ order: { ...order, id: orderId } })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const staff = await getCurrentStaff()
    if (!staff) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { orderId, status, accepted_by } = await request.json()

    const db = await getDb()
    const updateData: any = {
      status,
      updatedAt: new Date(),
    }

    if (status === 'ACCEPTED' && accepted_by) {
      updateData.accepted_by = accepted_by
      updateData.accepted_at = new Date()
    }

    if (status === 'SERVED') {
      updateData.served_at = new Date()
    }

    await db.collection<Order>('orders').updateOne(
      { _id: new ObjectId(orderId) },
      { $set: updateData }
    )

    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

