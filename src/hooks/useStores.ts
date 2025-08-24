import { useState, useEffect } from 'react'
import { useSupabase } from './useSupabase'
import { useCompany } from './useCompany'
import { Store } from '@/types/database'

export function useStores() {
  const { supabase } = useSupabase()
  const { company } = useCompany()
  const [stores, setStores] = useState<Store[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Fetch all stores for the company
  const fetchStores = async () => {
    if (!company) return

    try {
      setLoading(true)
      setError(null)

      const { data, error } = await supabase
        .from('stores')
        .select('*')
        .eq('company_id', company.id)
        .order('name')

      if (error) throw error

      setStores(data || [])
    } catch (err) {
      console.error('Error fetching stores:', err)
      setError(err instanceof Error ? err.message : 'Error al cargar las tiendas')
    } finally {
      setLoading(false)
    }
  }

  // Create a new store
  const createStore = async (storeData: { name: string; address?: string }) => {
    if (!company) throw new Error('No hay empresa seleccionada')

    try {
      setError(null)

      const { data, error } = await supabase
        .from('stores')
        .insert({
          company_id: company.id,
          name: storeData.name,
          address: storeData.address || null
        })
        .select()
        .single()

      if (error) throw error

      setStores(prev => [...prev, data])
      return data
    } catch (err) {
      console.error('Error creating store:', err)
      const errorMessage = err instanceof Error ? err.message : 'Error al crear la tienda'
      setError(errorMessage)
      throw new Error(errorMessage)
    }
  }

  // Update an existing store
  const updateStore = async (storeId: string, storeData: { name: string; address?: string }) => {
    try {
      setError(null)

      const { data, error } = await supabase
        .from('stores')
        .update({
          name: storeData.name,
          address: storeData.address || null
        })
        .eq('id', storeId)
        .select()
        .single()

      if (error) throw error

      setStores(prev => prev.map(store => store.id === storeId ? data : store))
      return data
    } catch (err) {
      console.error('Error updating store:', err)
      const errorMessage = err instanceof Error ? err.message : 'Error al actualizar la tienda'
      setError(errorMessage)
      throw new Error(errorMessage)
    }
  }

  // Delete a store
  const deleteStore = async (storeId: string) => {
    try {
      setError(null)

      const { error } = await supabase
        .from('stores')
        .delete()
        .eq('id', storeId)

      if (error) throw error

      setStores(prev => prev.filter(store => store.id !== storeId))
    } catch (err) {
      console.error('Error deleting store:', err)
      const errorMessage = err instanceof Error ? err.message : 'Error al eliminar la tienda'
      setError(errorMessage)
      throw new Error(errorMessage)
    }
  }

  // Get a single store by ID
  const getStore = async (storeId: string) => {
    try {
      setError(null)

      const { data, error } = await supabase
        .from('stores')
        .select('*')
        .eq('id', storeId)
        .single()

      if (error) throw error

      return data
    } catch (err) {
      console.error('Error fetching store:', err)
      const errorMessage = err instanceof Error ? err.message : 'Error al cargar la tienda'
      setError(errorMessage)
      throw new Error(errorMessage)
    }
  }

  // Fetch stores when company changes
  useEffect(() => {
    if (company) {
      fetchStores()
    }
  }, [company])

  return {
    stores,
    loading,
    error,
    fetchStores,
    createStore,
    updateStore,
    deleteStore,
    getStore
  }
}

