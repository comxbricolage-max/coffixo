import { NextResponse } from 'next/server'
import { getCurrentStaff } from '@/lib/auth'

export async function GET() {
  const staff = await getCurrentStaff()
  return NextResponse.json({ staff })
}

