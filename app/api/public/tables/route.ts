import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { ObjectId } from 'mongodb'
import { Table } from '@/lib/models'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const restaurantId = searchParams.get('restaurantId')
    const tableNumber = searchParams.get('tableNumber')
    const isComptoir = searchParams.get('isComptoir') === 'true'

    if (!restaurantId) {
      return NextResponse.json({ error: 'restaurantId is required' }, { status: 400 })
    }

    const db = await getDb()
    const query: any = { restaurantId }

    if (isComptoir) {
      query.is_comptoir = true
    } else if (tableNumber) {
      query.table_number = parseInt(tableNumber)
      query.is_comptoir = false
    }

    const table = await db.collection<Table>('tables').findOne(query)

    if (!table) {
      return NextResponse.json({ error: 'Table not found' }, { status: 404 })
    }

    return NextResponse.json({
      table: { ...table, id: table._id!.toString() },
    })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

