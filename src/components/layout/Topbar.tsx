'use client'

import { useState } from 'react'
import { useSession } from '@/hooks/useSession'
import { useCompany } from '@/hooks/useCompany'
import { useStores } from '@/hooks/useStores'
import { useStore } from '@/contexts/StoreContext'
import NotificationCenter from '@/components/notifications/NotificationCenter'

export default function Topbar() {
  const { user } = useSession()
  const { userProfile } = useCompany()
  const { stores } = useStores()
  const { selectedStore, setSelectedStore, availableStores, isAllStores } = useStore()
  const [showStoreDropdown, setShowStoreDropdown] = useState(false)
  const [showUserDropdown, setShowUserDropdown] = useState(false)

  const handleStoreChange = (storeId: string) => {
    setSelectedStore(storeId)
    setShowStoreDropdown(false)
  }

  const getStoreName = (storeId: string) => {
    if (storeId === 'all') return 'Todas las Tiendas'
    return stores.find(s => s.id === storeId)?.name || 'Tienda Desconocida'
  }

  return (
    <div className="bg-card border-b border-border px-4 py-3 flex items-center justify-between">
      {/* Left Section */}
      <div className="flex items-center space-x-4">
        {/* Store Selector */}
        <div className="relative">
          <button
            onClick={() => setShowStoreDropdown(!showStoreDropdown)}
            className="flex items-center space-x-2 px-3 py-2 bg-background border border-border rounded-lg hover:bg-accent transition-colors"
          >
            <span className="text-sm">🏪</span>
            <span className="text-sm font-medium text-foreground">
              {getStoreName(selectedStore)}
            </span>
            <span className="text-xs text-muted-foreground">▼</span>
          </button>

          {showStoreDropdown && (
            <div className="absolute top-full left-0 mt-1 w-64 bg-card border border-border rounded-lg shadow-lg z-50">
              <div className="p-2">
                <div className="text-xs font-medium text-muted-foreground mb-2 px-2">
                  Seleccionar Tienda
                </div>
                {userProfile?.role === 'admin' && (
                  <button
                    onClick={() => handleStoreChange('all')}
                    className={`w-full text-left px-2 py-2 rounded text-sm transition-colors ${
                      selectedStore === 'all'
                        ? 'bg-blue-500 text-white'
                        : 'hover:bg-accent text-foreground'
                    }`}
                  >
                    <span className="mr-2">🏢</span>
                    Todas las Tiendas
                  </button>
                )}
                {availableStores.map(store => (
                  <button
                    key={store.id}
                    onClick={() => handleStoreChange(store.id)}
                    className={`w-full text-left px-2 py-2 rounded text-sm transition-colors ${
                      selectedStore === store.id
                        ? 'bg-blue-500 text-white'
                        : 'hover:bg-accent text-foreground'
                    }`}
                  >
                    <span className="mr-2">🏪</span>
                    {store.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Global Search */}
        <button className="flex items-center space-x-2 px-3 py-2 bg-background border border-border rounded-lg hover:bg-accent transition-colors">
          <span className="text-sm">🔍</span>
          <span className="text-sm text-muted-foreground">Buscar...</span>
          <span className="text-xs bg-accent px-1.5 py-0.5 rounded">⌘K</span>
        </button>
      </div>

      {/* Right Section */}
      <div className="flex items-center space-x-4">
        {/* Notification Center */}
        <NotificationCenter />

        {/* User Profile */}
        <div className="relative">
          <button
            onClick={() => setShowUserDropdown(!showUserDropdown)}
            className="flex items-center space-x-2 px-3 py-2 bg-background border border-border rounded-lg hover:bg-accent transition-colors"
          >
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
              {user?.email?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="text-left">
              <p className="text-sm font-medium text-foreground">
                {userProfile?.name || user?.email || 'Usuario'}
              </p>
              <p className="text-xs text-muted-foreground">
                {userProfile?.role === 'admin' ? 'Administrador' : 'Empleado'}
              </p>
            </div>
            <span className="text-xs text-muted-foreground">▼</span>
          </button>

          {showUserDropdown && (
            <div className="absolute top-full right-0 mt-1 w-48 bg-card border border-border rounded-lg shadow-lg z-50">
              <div className="p-2">
                <div className="px-2 py-1 text-xs font-medium text-muted-foreground">
                  Cuenta
                </div>
                <button className="w-full text-left px-2 py-2 rounded text-sm hover:bg-accent transition-colors">
                  <span className="mr-2">👤</span>
                  Perfil
                </button>
                <button className="w-full text-left px-2 py-2 rounded text-sm hover:bg-accent transition-colors">
                  <span className="mr-2">⚙️</span>
                  Configuración
                </button>
                <div className="border-t border-border my-1"></div>
                <button className="w-full text-left px-2 py-2 rounded text-sm hover:bg-accent transition-colors">
                  <span className="mr-2">❓</span>
                  Ayuda
                </button>
                <button className="w-full text-left px-2 py-2 rounded text-sm hover:bg-accent transition-colors text-red-500 hover:text-red-600">
                  <span className="mr-2">🚪</span>
                  Cerrar Sesión
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Backdrop for dropdowns */}
      {(showStoreDropdown || showUserDropdown) && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => {
            setShowStoreDropdown(false)
            setShowUserDropdown(false)
          }}
        />
      )}
    </div>
  )
}
