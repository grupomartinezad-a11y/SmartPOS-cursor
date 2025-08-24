'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { useStores } from '@/hooks/useStores'
import { useCompany } from '@/hooks/useCompany'
import { Store } from '@/types/database'

interface StoreContextType {
  selectedStore: string
  setSelectedStore: (storeId: string) => void
  selectedStoreData: Store | null
  availableStores: Store[]
  isAllStores: boolean
}

const StoreContext = createContext<StoreContextType | undefined>(undefined)

export function StoreProvider({ children }: { children: ReactNode }) {
  const { stores } = useStores()
  const { userProfile } = useCompany()
  const [selectedStore, setSelectedStore] = useState<string>('all')

  // Filter stores based on user role
  const availableStores = userProfile?.role === 'admin' 
    ? stores 
    : stores.filter(store => userProfile?.assigned_store_ids?.includes(store.id))

  const selectedStoreData = stores.find(store => store.id === selectedStore) || null
  const isAllStores = selectedStore === 'all'

  // Set initial store selection
  useEffect(() => {
    if (stores.length > 0 && selectedStore === 'all') {
      // If user is admin, default to 'all stores', otherwise to first assigned store
      if (userProfile?.role === 'admin') {
        setSelectedStore('all')
      } else if (userProfile?.assigned_store_ids?.length > 0) {
        const firstAssignedStore = stores.find(store => 
          userProfile.assigned_store_ids.includes(store.id)
        )
        if (firstAssignedStore) {
          setSelectedStore(firstAssignedStore.id)
        }
      }
    }
  }, [stores, userProfile])

  const value = {
    selectedStore,
    setSelectedStore,
    selectedStoreData,
    availableStores,
    isAllStores
  }

  return (
    <StoreContext.Provider value={value}>
      {children}
    </StoreContext.Provider>
  )
}

export function useStore() {
  const context = useContext(StoreContext)
  if (context === undefined) {
    throw new Error('useStore must be used within a StoreProvider')
  }
  return context
}

