import { getDb } from './mongodb'
import { Staff } from './models'
import bcrypt from 'bcryptjs'
import { ObjectId } from 'mongodb'
import { getSession } from './session'

export interface StaffUser {
  id: string
  restaurant_id: string
  role: 'OWNER' | 'SERVEUR' | 'CAISSE'
  name: string
  email: string
}

export async function getCurrentStaff(): Promise<StaffUser | null> {
  const sessionId = await getSession()
  if (!sessionId) {
    return null
  }
  return getStaffById(sessionId)
}

export async function verifyStaff(email: string, password: string): Promise<StaffUser | null> {
  const db = await getDb()
  const staff = await db.collection<Staff>('staff').findOne({ email })

  if (!staff) {
    return null
  }

  const isValid = await bcrypt.compare(password, staff.password)
  if (!isValid) {
    return null
  }

  return {
    id: typeof staff._id === 'string' ? staff._id : staff._id!.toString(),
    restaurant_id: staff.restaurantId,
    role: staff.role,
    name: staff.name,
    email: staff.email,
  }
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10)
}

export async function getStaffById(staffId: string): Promise<StaffUser | null> {
  const db = await getDb()
  const staff = await db.collection<Staff>('staff').findOne({ _id: new ObjectId(staffId) })

  if (!staff) {
    return null
  }

  return {
    id: typeof staff._id === 'string' ? staff._id : staff._id!.toString(),
    restaurant_id: staff.restaurantId,
    role: staff.role,
    name: staff.name,
    email: staff.email,
  }
}
