export type UserRole = 'admin' | 'manager' | 'cashier'
export type InventoryMovementType = 'IN' | 'OUT' | 'TRANSFER' | 'ADJUST'
export type SaleStatus = 'pending' | 'completed' | 'cancelled'

export interface Company {
  id: string
  name: string
  settings: Record<string, any>
  created_at: string
  updated_at: string
}

export interface UserProfile {
  id: string
  user_id: string
  company_id: string
  role: UserRole
  assigned_store_ids: string[]
  created_at: string
  updated_at: string
}

export interface Store {
  id: string
  company_id: string
  name: string
  address: string
  created_at: string
  updated_at: string
}

export interface Product {
  id: string
  company_id: string
  sku: string
  name: string
  price_usd: number
  tax_rate: number
  active: boolean
  created_at: string
  updated_at: string
}

export interface StoreQuantity {
  storeId: string
  quantity: number
}

export interface Inventory {
  id: string
  company_id: string
  store_id: string
  product_id: string
  qty: number
  min_qty: number
  created_at: string
  updated_at: string
}

export interface InventoryMovement {
  id: string
  company_id: string
  type: InventoryMovementType
  product_id: string
  qty: number
  store_from?: string
  store_to?: string
  reason: string
  user_id: string
  created_at: string
}

export interface BcvRate {
  id: string
  fetched_at: string
  rate: number
}

export interface Sale {
  id: string
  company_id: string
  store_id: string
  cashier_id: string
  total_usd: number
  total_bs: number
  bcv_rate_used: number
  status: SaleStatus
  created_at: string
  updated_at: string
}

export interface SaleItem {
  id: string
  sale_id: string
  product_id: string
  qty: number
  price_usd: number
  discount_usd: number
  subtotal_usd: number
  created_at: string
}

export interface CashClosure {
  id: string
  company_id: string
  store_id: string
  user_id: string
  period_start: string
  period_end: string
  totals_usd: number
  totals_bs: number
  diff: number
  created_at: string
}

// Database schema types
export interface Database {
  public: {
    Tables: {
      companies: {
        Row: Company
        Insert: Omit<Company, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Company, 'id' | 'created_at' | 'updated_at'>>
      }
      users_profiles: {
        Row: UserProfile
        Insert: Omit<UserProfile, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<UserProfile, 'id' | 'created_at' | 'updated_at'>>
      }
      stores: {
        Row: Store
        Insert: Omit<Store, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Store, 'id' | 'created_at' | 'updated_at'>>
      }
      products: {
        Row: Product
        Insert: Omit<Product, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Product, 'id' | 'created_at' | 'updated_at'>>
      }
      inventories: {
        Row: Inventory
        Insert: Omit<Inventory, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Inventory, 'id' | 'created_at' | 'updated_at'>>
      }
      inventory_movements: {
        Row: InventoryMovement
        Insert: Omit<InventoryMovement, 'id' | 'created_at'>
        Update: Partial<Omit<InventoryMovement, 'id' | 'created_at'>>
      }
      bcv_rates: {
        Row: BcvRate
        Insert: Omit<BcvRate, 'id'>
        Update: Partial<Omit<BcvRate, 'id'>>
      }
      sales: {
        Row: Sale
        Insert: Omit<Sale, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Sale, 'id' | 'created_at' | 'updated_at'>>
      }
      sale_items: {
        Row: SaleItem
        Insert: Omit<SaleItem, 'id' | 'created_at'>
        Update: Partial<Omit<SaleItem, 'id' | 'created_at'>>
      }
      cash_closures: {
        Row: CashClosure
        Insert: Omit<CashClosure, 'id' | 'created_at'>
        Update: Partial<Omit<CashClosure, 'id' | 'created_at'>>
      }
    }
  }
}


