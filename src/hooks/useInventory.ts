'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import { useSupabase } from './useSupabase'
import { useCompany } from './useCompany'
import { useSession } from './useSession'
import { Inventory, InventoryMovement, Product } from '@/types/database'

export interface ProductInventorySummary {
  product: Product
  totalQuantity: number
  totalValue: number
  storeQuantities: {
    storeId: string
    storeName: string
    quantity: number
    minQuantity: number
    status: 'ok' | 'low' | 'out'
  }[]
  alerts: {
    type: 'low_stock' | 'out_of_stock'
    storeId: string
    storeName: string
    currentQty: number
    minQty: number
  }[]
}

export interface InventoryFilters {
  search: string
  lowStock: boolean
  outOfStock: boolean
  storeId: string
  category: string
}

export interface InventoryStats {
  totalProducts: number
  totalValue: number
  totalQuantity: number
  lowStockProducts: number
  outOfStockProducts: number
  storesWithIssues: number
  averageStock: number
}

export function useInventory() {
  const { supabase } = useSupabase()
  const { company } = useCompany()
  const { session } = useSession()
  const [inventory, setInventory] = useState<Inventory[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [movements, setMovements] = useState<InventoryMovement[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filters, setFilters] = useState<InventoryFilters>({
    search: '',
    lowStock: false,
    outOfStock: false,
    storeId: 'all',
    category: 'all'
  })

  // Fetch all inventory data with product and store information
  const fetchInventoryData = useCallback(async () => {
    if (!company) return

    try {
      setLoading(true)
      setError(null)

      console.log('Fetching complete inventory data for company:', company.id)

      // Fetch inventory with product and store details
      const { data: inventoryData, error: inventoryError } = await supabase
        .from('inventories')
        .select(`
          *,
          products (
            id,
            name,
            sku,
            price_usd,
            tax_rate,
            active
          ),
          stores (
            id,
            name
          )
        `)
        .eq('company_id', company.id)

      if (inventoryError) {
        console.error('Error fetching inventory:', inventoryError)
        throw inventoryError
      }

      // Fetch products separately for better management
      const { data: productsData, error: productsError } = await supabase
        .from('products')
        .select('*')
        .eq('company_id', company.id)
        .eq('active', true)

      if (productsError) {
        console.error('Error fetching products:', productsError)
        throw productsError
      }

      // Fetch recent movements
      const { data: movementsData, error: movementsError } = await supabase
        .from('inventory_movements')
        .select(`
          *,
          products (
            id,
            name,
            sku
          )
        `)
        .eq('company_id', company.id)
        .order('created_at', { ascending: false })
        .limit(100)

      if (movementsError) {
        console.error('Error fetching movements:', movementsError)
        throw movementsError
      }

      console.log('Inventory data loaded:', {
        inventory: inventoryData?.length || 0,
        products: productsData?.length || 0,
        movements: movementsData?.length || 0
      })

      setInventory(inventoryData || [])
      setProducts(productsData || [])
      setMovements(movementsData || [])
    } catch (err) {
      console.error('Error fetching inventory data:', err)
      setError(err instanceof Error ? err.message : 'Error al cargar el inventario')
    } finally {
      setLoading(false)
    }
  }, [company, supabase])

  // Get product inventory summary grouped by product
  const getProductInventorySummary = useCallback((productId?: string): ProductInventorySummary[] => {
    const summaries: ProductInventorySummary[] = []
    
    // Group inventory by product
    const productGroups = new Map<string, Inventory[]>()
    
    inventory.forEach(inv => {
      if (!productGroups.has(inv.product_id)) {
        productGroups.set(inv.product_id, [])
      }
      productGroups.get(inv.product_id)!.push(inv)
    })

    // Create summary for each product
    productGroups.forEach((storeInventories, productId) => {
      const product = products.find(p => p.id === productId)
      if (!product) return

      const storeQuantities = storeInventories.map(inv => {
        const store = inv.stores as any
        const status = inv.qty === 0 ? 'out' : inv.qty <= inv.min_qty ? 'low' : 'ok'
        
        return {
          storeId: inv.store_id,
          storeName: store?.name || 'Tienda desconocida',
          quantity: inv.qty,
          minQuantity: inv.min_qty,
          status
        }
      })

      const totalQuantity = storeQuantities.reduce((sum, sq) => sum + sq.quantity, 0)
      const totalValue = totalQuantity * product.price_usd

      const alerts = storeQuantities
        .filter(sq => sq.status !== 'ok')
        .map(sq => ({
          type: sq.status === 'out' ? 'out_of_stock' as const : 'low_stock' as const,
          storeId: sq.storeId,
          storeName: sq.storeName,
          currentQty: sq.quantity,
          minQty: sq.minQuantity
        }))

      summaries.push({
        product,
        totalQuantity,
        totalValue,
        storeQuantities,
        alerts
      })
    })

    // Filter by specific product if provided
    if (productId) {
      return summaries.filter(summary => summary.product.id === productId)
    }

    return summaries
  }, [inventory, products])

  // Update inventory quantity for a specific store and product
  const updateInventoryQuantity = async (
    storeId: string,
    productId: string,
    newQuantity: number,
    reason: string = 'Ajuste manual'
  ) => {
    if (!company) throw new Error('No hay empresa seleccionada')
    if (!session?.user) throw new Error('Usuario no autenticado')
    if (newQuantity < 0) throw new Error('La cantidad no puede ser negativa')

    try {
      setError(null)

      console.log('Updating inventory quantity:', { storeId, productId, newQuantity, reason })

      // Find existing inventory record
      const existingInventory = inventory.find(
        inv => inv.store_id === storeId && inv.product_id === productId
      )

      if (existingInventory) {
        // Update existing inventory
        const { data, error } = await supabase
          .from('inventories')
          .update({ 
            qty: newQuantity,
            updated_at: new Date().toISOString()
          })
          .eq('id', existingInventory.id)
          .select()
          .single()

        if (error) throw error

        // Record movement
        const quantityChange = newQuantity - existingInventory.qty
        if (quantityChange !== 0) {
          await recordMovement({
            type: quantityChange > 0 ? 'IN' : 'OUT',
            product_id: productId,
            qty: Math.abs(quantityChange),
            store_from: quantityChange < 0 ? storeId : undefined,
            store_to: quantityChange > 0 ? storeId : undefined,
            reason: quantityChange > 0 ? 'Ajuste de entrada' : 'Ajuste de salida',
            user_id: session.user.id
          })
        }

        // Update local state
        setInventory(prev => prev.map(inv => 
          inv.id === existingInventory.id ? data : inv
        ))
      } else {
        // Create new inventory record
        const { data, error } = await supabase
          .from('inventories')
          .insert({
            company_id: company.id,
            store_id: storeId,
            product_id: productId,
            qty: newQuantity,
            min_qty: 0
          })
          .select()
          .single()

        if (error) throw error

        // Record movement
        if (newQuantity > 0) {
          await recordMovement({
            type: 'IN',
            product_id: productId,
            qty: newQuantity,
            store_to: storeId,
            reason: 'Inventario inicial',
            user_id: session.user.id
          })
        }

        // Update local state
        setInventory(prev => [...prev, data])
      }

      console.log('Inventory quantity updated successfully')
    } catch (err) {
      console.error('Error updating inventory quantity:', err)
      const errorMessage = err instanceof Error ? err.message : 'Error al actualizar el inventario'
      setError(errorMessage)
      throw new Error(errorMessage)
    }
  }

  // Transfer inventory between stores
  const transferInventory = async (
    fromStoreId: string,
    toStoreId: string,
    productId: string,
    quantity: number,
    reason: string = 'Transferencia entre tiendas'
  ) => {
    if (!company) throw new Error('No hay empresa seleccionada')
    if (!session?.user) throw new Error('Usuario no autenticado')
    if (fromStoreId === toStoreId) throw new Error('Las tiendas de origen y destino deben ser diferentes')
    if (quantity <= 0) throw new Error('La cantidad debe ser mayor a 0')

    try {
      setError(null)

      console.log('Transferring inventory:', { fromStoreId, toStoreId, productId, quantity, reason })

      // Check source store inventory
      const sourceInventory = inventory.find(
        inv => inv.store_id === fromStoreId && inv.product_id === productId
      )

      if (!sourceInventory || sourceInventory.qty < quantity) {
        throw new Error('Inventario insuficiente en la tienda de origen')
      }

      // Update source store (decrease quantity)
      await updateInventoryQuantity(fromStoreId, productId, sourceInventory.qty - quantity, reason)

      // Update destination store (increase quantity)
      const destInventory = inventory.find(
        inv => inv.store_id === toStoreId && inv.product_id === productId
      )

      if (destInventory) {
        await updateInventoryQuantity(toStoreId, productId, destInventory.qty + quantity, reason)
      } else {
        await updateInventoryQuantity(toStoreId, productId, quantity, reason)
      }

      // Record transfer movement
      await recordMovement({
        type: 'TRANSFER',
        product_id: productId,
        qty: quantity,
        store_from: fromStoreId,
        store_to: toStoreId,
        reason,
        user_id: session.user.id
      })

      console.log('Inventory transfer completed successfully')
    } catch (err) {
      console.error('Error transferring inventory:', err)
      const errorMessage = err instanceof Error ? err.message : 'Error al transferir inventario'
      setError(errorMessage)
      throw new Error(errorMessage)
    }
  }

  // Process sale and update inventory (called from POS)
  const processSale = async (
    storeId: string,
    saleItems: { productId: string; quantity: number }[]
  ) => {
    if (!company) throw new Error('No hay empresa seleccionada')
    if (!session?.user) throw new Error('Usuario no autenticado')

    try {
      setError(null)

      console.log('Processing sale and updating inventory:', { storeId, saleItems })

      // Validate inventory for all items
      for (const item of saleItems) {
        const storeInventory = inventory.find(
          inv => inv.store_id === storeId && inv.product_id === item.productId
        )

        if (!storeInventory || storeInventory.qty < item.quantity) {
          throw new Error(`Inventario insuficiente para el producto ${item.productId}`)
        }
      }

      // Update inventory for all items
      for (const item of saleItems) {
        const storeInventory = inventory.find(
          inv => inv.store_id === storeId && inv.product_id === item.productId
        )

        if (storeInventory) {
          await updateInventoryQuantity(
            storeId,
            item.productId,
            storeInventory.qty - item.quantity,
            'Venta realizada'
          )
        }
      }

      console.log('Sale processed and inventory updated successfully')
    } catch (err) {
      console.error('Error processing sale:', err)
      const errorMessage = err instanceof Error ? err.message : 'Error al procesar la venta'
      setError(errorMessage)
      throw new Error(errorMessage)
    }
  }

  // Record inventory movement
  const recordMovement = async (movementData: {
    type: 'IN' | 'OUT' | 'TRANSFER' | 'ADJUST'
    product_id: string
    qty: number
    store_from?: string
    store_to?: string
    reason: string
    user_id: string
  }) => {
    if (!company) throw new Error('No hay empresa seleccionada')

    try {
      console.log('Recording movement:', movementData)

      const { error } = await supabase
        .from('inventory_movements')
        .insert({
          company_id: company.id,
          ...movementData
        })

      if (error) throw error

      console.log('Movement recorded successfully')

      // Refresh movements
      await fetchInventoryData()
    } catch (err) {
      console.error('Error recording movement:', err)
      throw err
    }
  }

  // Set minimum quantity for a product in a store
  const setMinimumQuantity = async (
    storeId: string,
    productId: string,
    minQuantity: number
  ) => {
    if (!company) throw new Error('No hay empresa seleccionada')
    if (minQuantity < 0) throw new Error('La cantidad mínima no puede ser negativa')

    try {
      setError(null)

      const existingInventory = inventory.find(
        inv => inv.store_id === storeId && inv.product_id === productId
      )

      if (existingInventory) {
        const { error } = await supabase
          .from('inventories')
          .update({ min_qty: minQuantity })
          .eq('id', existingInventory.id)

        if (error) throw error

        setInventory(prev => prev.map(inv => 
          inv.id === existingInventory.id 
            ? { ...inv, min_qty: minQuantity }
            : inv
        ))
      } else {
        // Create new inventory record with minimum quantity
        await updateInventoryQuantity(storeId, productId, 0, 'Configuración inicial')
        await setMinimumQuantity(storeId, productId, minQuantity)
      }

      console.log('Minimum quantity set successfully')
    } catch (err) {
      console.error('Error setting minimum quantity:', err)
      const errorMessage = err instanceof Error ? err.message : 'Error al establecer cantidad mínima'
      setError(errorMessage)
      throw new Error(errorMessage)
    }
  }

  // Get inventory statistics
  const inventoryStats = useMemo((): InventoryStats => {
    const productSummaries = getProductInventorySummary()
    
    const totalProducts = productSummaries.length
    const totalValue = productSummaries.reduce((sum, ps) => sum + ps.totalValue, 0)
    const totalQuantity = productSummaries.reduce((sum, ps) => sum + ps.totalQuantity, 0)
    const lowStockProducts = productSummaries.filter(ps => ps.alerts.some(a => a.type === 'low_stock')).length
    const outOfStockProducts = productSummaries.filter(ps => ps.alerts.some(a => a.type === 'out_of_stock')).length
    
    const storesWithIssues = new Set(
      productSummaries.flatMap(ps => ps.alerts.map(a => a.storeId))
    ).size

    const averageStock = totalProducts > 0 ? totalQuantity / totalProducts : 0

    return {
      totalProducts,
      totalValue,
      totalQuantity,
      lowStockProducts,
      outOfStockProducts,
      storesWithIssues,
      averageStock
    }
  }, [getProductInventorySummary])

  // Get filtered product summaries
  const filteredProductSummaries = useMemo(() => {
    let summaries = getProductInventorySummary()

    // Apply filters
    if (filters.search) {
      const searchLower = filters.search.toLowerCase()
      summaries = summaries.filter(ps => 
        ps.product.name.toLowerCase().includes(searchLower) ||
        ps.product.sku.toLowerCase().includes(searchLower)
      )
    }

    if (filters.lowStock) {
      summaries = summaries.filter(ps => 
        ps.alerts.some(a => a.type === 'low_stock')
      )
    }

    if (filters.outOfStock) {
      summaries = summaries.filter(ps => 
        ps.alerts.some(a => a.type === 'out_of_stock')
      )
    }

    if (filters.storeId !== 'all') {
      summaries = summaries.filter(ps => 
        ps.storeQuantities.some(sq => sq.storeId === filters.storeId)
      )
    }

    return summaries
  }, [getProductInventorySummary, filters])

  // Get all alerts across all products
  const allAlerts = useMemo(() => {
    return getProductInventorySummary().flatMap(ps => ps.alerts)
  }, [getProductInventorySummary])

  // Update filters
  const updateFilters = (newFilters: Partial<InventoryFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }))
  }

  // Reset filters
  const resetFilters = () => {
    setFilters({
      search: '',
      lowStock: false,
      outOfStock: false,
      storeId: 'all',
      category: 'all'
    })
  }

  // Clear error
  const clearError = () => {
    setError(null)
  }

  // Fetch data when company changes
  useEffect(() => {
    if (company) {
      fetchInventoryData()
    }
  }, [company, fetchInventoryData])

  return {
    // Data
    inventory,
    products,
    movements,
    productSummaries: filteredProductSummaries,
    allProductSummaries: getProductInventorySummary(),
    allAlerts,
    inventoryStats,
    
    // State
    loading,
    error,
    filters,
    
    // Actions
    fetchInventoryData,
    updateInventoryQuantity,
    transferInventory,
    processSale,
    setMinimumQuantity,
    recordMovement,
    updateFilters,
    resetFilters,
    clearError,
    
    // Utilities
    getProductInventorySummary
  }
}
