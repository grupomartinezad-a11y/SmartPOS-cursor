'use client'

import { useState, useEffect, useCallback } from 'react'
import { useSupabase } from './useSupabase'
import { useCompany } from './useCompany'
import { useStores } from './useStores'
import { Product } from '@/types/database'

export interface StoreQuantity {
  storeId: string
  quantity: number
}

export function useProducts() {
  const { supabase } = useSupabase()
  const { company } = useCompany()
  const { stores } = useStores()
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Fetch all products for the company
  const fetchProducts = useCallback(async () => {
    if (!company) return

    try {
      setLoading(true)
      setError(null)

      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('company_id', company.id)
        .order('name')

      if (error) {
        console.error('Supabase error:', error)
        throw error
      }

      setProducts(data || [])
    } catch (err) {
      console.error('Error fetching products:', err)
      setError(err instanceof Error ? err.message : 'Error al cargar los productos')
    } finally {
      setLoading(false)
    }
  }, [company, supabase])

  // Create inventory entries for specific stores with individual quantities
  const createInventoryForStores = async (productId: string, storeQuantities: StoreQuantity[]) => {
    if (!company || storeQuantities.length === 0) return

    try {
      const inventoryEntries = storeQuantities.map(({ storeId, quantity }) => ({
        company_id: company.id,
        store_id: storeId,
        product_id: productId,
        qty: quantity,
        min_qty: 0
      }))

      const { error } = await supabase
        .from('inventories')
        .insert(inventoryEntries)

      if (error) {
        console.error('Error creating inventory entries:', error)
        throw error
      }

      console.log(`Created inventory entries for ${storeQuantities.length} stores`)
    } catch (err) {
      console.error('Error creating inventory for stores:', err)
      throw err
    }
  }

  // Create a new product with individual store quantities
  const createProduct = async (productData: {
    sku: string
    name: string
    price_usd: number
    tax_rate?: number
    active?: boolean
    storeQuantities: StoreQuantity[]
  }) => {
    if (!company) {
      throw new Error('No hay empresa seleccionada')
    }

    try {
      setError(null)

      // Validate required fields
      if (!productData.sku.trim()) {
        throw new Error('El SKU es obligatorio')
      }
      if (!productData.name.trim()) {
        throw new Error('El nombre es obligatorio')
      }
      if (productData.price_usd <= 0) {
        throw new Error('El precio debe ser mayor a 0')
      }

      const newProduct = {
        company_id: company.id,
        sku: productData.sku.trim(),
        name: productData.name.trim(),
        price_usd: productData.price_usd,
        tax_rate: productData.tax_rate || 0,
        active: productData.active !== false
      }

      console.log('Creating product:', newProduct)
      console.log('Store quantities:', productData.storeQuantities)

      // Optimistic update - add product immediately to UI
      const optimisticProduct: Product = {
        id: `temp-${Date.now()}`, // Temporary ID
        ...newProduct,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
      
      setProducts(prev => [...prev, optimisticProduct])

      // Actual API call to create product
      const { data, error } = await supabase
        .from('products')
        .insert(newProduct)
        .select()
        .single()

      if (error) {
        console.error('Supabase error:', error)
        // Remove optimistic update on error
        setProducts(prev => prev.filter(p => p.id !== optimisticProduct.id))
        
        if (error.code === '23505') {
          throw new Error('Ya existe un producto con este SKU')
        }
        throw error
      }

      console.log('Product created successfully:', data)
      
      // Create inventory entries for specified stores with individual quantities
      try {
        await createInventoryForStores(data.id, productData.storeQuantities)
        console.log('Inventory created for stores with individual quantities')
      } catch (inventoryError) {
        console.error('Error creating inventory, but product was created:', inventoryError)
        // Don't throw error here, product was created successfully
      }
      
      // Replace optimistic product with real one
      setProducts(prev => prev.map(p => p.id === optimisticProduct.id ? data : p))
      
      return data
    } catch (err) {
      console.error('Error creating product:', err)
      const errorMessage = err instanceof Error ? err.message : 'Error al crear el producto'
      setError(errorMessage)
      throw new Error(errorMessage)
    }
  }

  // Update an existing product with optimistic update
  const updateProduct = async (productId: string, productData: {
    sku?: string
    name?: string
    price_usd?: number
    tax_rate?: number
    active?: boolean
  }) => {
    try {
      setError(null)

      // Optimistic update
      setProducts(prev => prev.map(product => 
        product.id === productId 
          ? { ...product, ...productData, updated_at: new Date().toISOString() }
          : product
      ))

      const { data, error } = await supabase
        .from('products')
        .update(productData)
        .eq('id', productId)
        .select()
        .single()

      if (error) {
        console.error('Supabase error:', error)
        // Revert optimistic update on error
        await fetchProducts()
        throw error
      }

      // Update with real data
      setProducts(prev => prev.map(product => product.id === productId ? data : product))
      return data
    } catch (err) {
      console.error('Error updating product:', err)
      const errorMessage = err instanceof Error ? err.message : 'Error al actualizar el producto'
      setError(errorMessage)
      throw new Error(errorMessage)
    }
  }

  // Delete a product with optimistic update
  const deleteProduct = async (productId: string) => {
    try {
      setError(null)

      // Optimistic update - remove immediately from UI
      setProducts(prev => prev.filter(product => product.id !== productId))

      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', productId)

      if (error) {
        console.error('Supabase error:', error)
        // Revert optimistic update on error
        await fetchProducts()
        throw error
      }
    } catch (err) {
      console.error('Error deleting product:', err)
      const errorMessage = err instanceof Error ? err.message : 'Error al eliminar el producto'
      setError(errorMessage)
      throw new Error(errorMessage)
    }
  }

  // Get a single product by ID
  const getProduct = async (productId: string) => {
    try {
      setError(null)

      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('id', productId)
        .single()

      if (error) {
        console.error('Supabase error:', error)
        throw error
      }

      return data
    } catch (err) {
      console.error('Error fetching product:', err)
      const errorMessage = err instanceof Error ? err.message : 'Error al cargar el producto'
      setError(errorMessage)
      throw new Error(errorMessage)
    }
  }

  // Toggle product active status with optimistic update
  const toggleProductStatus = async (productId: string) => {
    try {
      const product = products.find(p => p.id === productId)
      if (!product) {
        throw new Error('Producto no encontrado')
      }

      // Optimistic update
      setProducts(prev => prev.map(p => 
        p.id === productId 
          ? { ...p, active: !p.active, updated_at: new Date().toISOString() }
          : p
      ))

      await updateProduct(productId, { active: !product.active })
    } catch (err) {
      console.error('Error toggling product status:', err)
      // Revert optimistic update on error
      await fetchProducts()
      throw err
    }
  }

  // Clear error
  const clearError = () => {
    setError(null)
  }

  // Fetch products when company changes
  useEffect(() => {
    if (company) {
      fetchProducts()
    }
  }, [company, fetchProducts])

  return {
    products,
    loading,
    error,
    fetchProducts,
    createProduct,
    updateProduct,
    deleteProduct,
    getProduct,
    toggleProductStatus,
    clearError
  }
}
