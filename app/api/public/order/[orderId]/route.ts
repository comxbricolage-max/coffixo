import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { ObjectId } from 'mongodb'
import { Order, Table, OrderItem, Product } from '@/lib/models'

export async function GET(
  request: NextRequest,
  { params }: { params: { orderId: string } }
) {
  try {
    const { orderId } = params

    const db = await getDb()

    const order = await db.collection<Order>('orders').findOne({
      _id: new ObjectId(orderId),
    })

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    const table = await db.collection<Table>('tables').findOne({
      _id: new ObjectId(order.tableId),
    })

    const orderItems = await db.collection<OrderItem>('order_items')
      .find({ orderId })
      .toArray()

    const itemsWithProducts = await Promise.all(
      orderItems.map(async (item) => {
        const product = await db.collection<Product>('products').findOne({
          _id: new ObjectId(item.productId),
        })
        return {
          ...item,
          products: product ? { name: product.name, price: product.price } : null,
        }
      })
    )

    return NextResponse.json({
      order: { ...order, id: order._id!.toString() },
      table,
      orderItems: itemsWithProducts,
    })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

