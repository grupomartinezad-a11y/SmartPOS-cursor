'use client'

import { useState, useEffect } from 'react'
import { useSupabase } from '@/hooks/useSupabase'
import { useCompany } from '@/hooks/useCompany'
import { useStores } from '@/hooks/useStores'
import { Product, Inventory } from '@/types/database'

interface ProductInventoryProps {
  product: Product
}

export default function ProductInventory({ product }: ProductInventoryProps) {
  const { supabase } = useSupabase()
  const { company } = useCompany()
  const { stores } = useStores()
  const [inventory, setInventory] = useState<Inventory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Fetch inventory for this product
  const fetchInventory = async () => {
    if (!company || !product) return

    try {
      setLoading(true)
      setError(null)

      const { data, error } = await supabase
        .from('inventories')
        .select(`
          *,
          stores (
            id,
            name
          )
        `)
        .eq('company_id', company.id)
        .eq('product_id', product.id)

      if (error) {
        console.error('Error fetching inventory:', error)
        throw error
      }

      setInventory(data || [])
    } catch (err) {
      console.error('Error fetching inventory:', err)
      setError(err instanceof Error ? err.message : 'Error al cargar el inventario')
    } finally {
      setLoading(false)
    }
  }

  // Update inventory quantity
  const updateInventoryQty = async (inventoryId: string, newQty: number) => {
    try {
      setError(null)

      const { data, error } = await supabase
        .from('inventories')
        .update({ qty: newQty })
        .eq('id', inventoryId)
        .select()
        .single()

      if (error) {
        console.error('Error updating inventory:', error)
        throw error
      }

      setInventory(prev => prev.map(inv => inv.id === inventoryId ? data : inv))
    } catch (err) {
      console.error('Error updating inventory:', err)
      setError(err instanceof Error ? err.message : 'Error al actualizar el inventario')
    }
  }

  // Get store name by ID
  const getStoreName = (storeId: string) => {
    return stores.find(s => s.id === storeId)?.name || 'Tienda desconocida'
  }

  // Get inventory for a specific store
  const getInventoryForStore = (storeId: string) => {
    return inventory.find(inv => inv.store_id === storeId)
  }

  useEffect(() => {
    if (product) {
      fetchInventory()
    }
  }, [product])

  if (loading) {
    return (
      <div className="p-4">
        <div className="animate-pulse space-y-2">
          <div className="h-4 bg-gray-200 rounded w-1/4"></div>
          <div className="space-y-1">
            {stores.map(store => (
              <div key={store.id} className="h-8 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-4">
      <h4 className="font-semibold text-foreground mb-3">Inventario por Tienda</h4>
      
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-lg mb-3 text-sm">
          ❌ {error}
        </div>
      )}

      <div className="space-y-2">
        {stores.map(store => {
          const storeInventory = getInventoryForStore(store.id)
          const qty = storeInventory?.qty || 0
          const minQty = storeInventory?.min_qty || 0

          return (
            <div key={store.id} className="flex items-center justify-between p-3 bg-accent/20 rounded-lg border">
              <div className="flex items-center space-x-3">
                <span className="w-3 h-3 bg-blue-500 rounded-full"></span>
                <div>
                  <p className="font-medium text-foreground text-sm">{store.name}</p>
                  <p className="text-xs text-muted-foreground">
                    Mínimo: {minQty} | Actual: {qty}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                  qty === 0 
                    ? 'bg-red-100 text-red-800' 
                    : qty <= minQty 
                    ? 'bg-yellow-100 text-yellow-800'
                    : 'bg-green-100 text-green-800'
                }`}>
                  {qty === 0 ? 'Agotado' : qty <= minQty ? 'Bajo' : 'OK'}
                </span>
                
                {storeInventory && (
                  <input
                    type="number"
                    min="0"
                    value={qty}
                    onChange={(e) => {
                      const newQty = parseInt(e.target.value) || 0
                      updateInventoryQty(storeInventory.id, newQty)
                    }}
                    className="w-16 px-2 py-1 text-sm bg-background border border-border rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                )}
              </div>
            </div>
          )
        })}
      </div>

      {inventory.length === 0 && stores.length > 0 && (
        <div className="text-center py-4">
          <p className="text-sm text-muted-foreground">No hay inventario registrado para este producto</p>
          <p className="text-xs text-muted-foreground">El inventario se creará automáticamente al crear el producto</p>
        </div>
      )}
    </div>
  )
}

