import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import { hashPassword } from '@/lib/auth'
import { Restaurant, Staff, Table } from '@/lib/models'
import { ObjectId } from 'mongodb'

export async function POST(request: NextRequest) {
  try {
    const { name, email, password, restaurantName } = await request.json()

    if (!name || !email || !password || !restaurantName) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      )
    }

    const db = await getDb()

    // Check if email already exists
    const existingStaff = await db.collection<Staff>('staff').findOne({ email })
    if (existingStaff) {
      return NextResponse.json(
        { error: 'Email already registered' },
        { status: 400 }
      )
    }

    // Create restaurant
    const restaurant: Restaurant = {
      name: restaurantName,
      primary_color: '#3B82F6',
      number_of_tables: 0,
      server_approval_enabled: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const restaurantResult = await db.collection<Restaurant>('restaurants').insertOne(restaurant)
    const restaurantId = restaurantResult.insertedId.toString()

    // Create staff (owner)
    const hashedPassword = await hashPassword(password)
    const staff: Staff = {
      restaurantId,
      email,
      password: hashedPassword,
      name,
      role: 'OWNER',
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const staffResult = await db.collection<Staff>('staff').insertOne(staff)
    const staffId = staffResult.insertedId.toString()

    // Create comptoir table
    const qrData = JSON.stringify({
      restaurant_id: restaurantId,
      table_number: 0,
      is_comptoir: true,
    })

    const table: Table = {
      restaurantId,
      table_number: 0,
      qr_code_data: qrData,
      is_comptoir: true,
      createdAt: new Date(),
    }

    await db.collection<Table>('tables').insertOne(table)

    return NextResponse.json({
      success: true,
      staffId,
      restaurantId,
    })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Signup failed' },
      { status: 500 }
    )
  }
}

