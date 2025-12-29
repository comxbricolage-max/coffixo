// MongoDB Document Types
import { ObjectId } from 'mongodb'

export interface Restaurant {
  _id?: ObjectId | string
  name: string
  logo_url?: string
  primary_color: string
  number_of_tables: number
  server_approval_enabled: boolean
  createdAt: Date
  updatedAt: Date
}

export interface Staff {
  _id?: ObjectId | string
  restaurantId: string
  email: string
  password: string // hashed
  name: string
  role: 'OWNER' | 'SERVEUR' | 'CAISSE'
  pin_code?: string | null
  createdAt: Date
  updatedAt: Date
}

export interface Table {
  _id?: ObjectId | string
  restaurantId: string
  table_number: number
  qr_code_data: string
  is_comptoir: boolean
  createdAt: Date
}

export interface Category {
  _id?: ObjectId | string
  restaurantId: string
  name: string
  display_order: number
  createdAt: Date
  updatedAt: Date
}

export interface Product {
  _id?: ObjectId | string
  restaurantId: string
  categoryId: string
  name: string
  price: number
  image_url?: string
  is_active: boolean
  display_order: number
  createdAt: Date
  updatedAt: Date
}

export type OrderStatus = 'PENDING' | 'ACCEPTED' | 'IN_PREPARATION' | 'READY' | 'SERVED'

export interface Order {
  _id?: ObjectId | string
  restaurantId: string
  tableId: string | ObjectId
  status: OrderStatus
  total_amount: number
  client_note?: string | null
  accepted_by?: string | null
  accepted_at?: Date | null
  served_at?: Date | null
  createdAt: Date
  updatedAt: Date
}

export interface OrderItem {
  _id?: ObjectId | string
  orderId: string
  productId: string | ObjectId
  quantity: number
  price: number
  note?: string
  createdAt: Date
}

export interface StockItem {
  _id?: ObjectId | string
  restaurantId: string
  name: string
  quantity: number
  minimum_threshold: number
  unit: string
  createdAt: Date
  updatedAt: Date
}

