'use client'

import { useState, useEffect } from 'react'
import { useInventory } from '@/hooks/useInventory'
import { useStores } from '@/hooks/useStores'
import { useProducts } from '@/hooks/useProducts'
import { useSession } from '@/hooks/useSession'
import { Inventory, InventoryMovement } from '@/types/database'
import { motion, AnimatePresence } from 'framer-motion'

interface TransferFormData {
  fromStore: string
  toStore: string
  productId: string
  quantity: number
  reason: string
}

interface AdjustFormData {
  storeId: string
  productId: string
  newQuantity: number
  reason: string
}

export default function InventoryManager() {
  const { 
    inventory, 
    movements, 
    loading, 
    error, 
    inventoryStats, 
    inventoryAlerts,
    updateInventoryQuantity, 
    transferInventory,
    clearError 
  } = useInventory()
  const { stores } = useStores()
  const { products } = useProducts()
  const { session } = useSession()
  
  const [showTransferForm, setShowTransferForm] = useState(false)
  const [showAdjustForm, setShowAdjustForm] = useState(false)
  const [transferData, setTransferData] = useState<TransferFormData>({
    fromStore: '',
    toStore: '',
    productId: '',
    quantity: 0,
    reason: ''
  })
  const [adjustData, setAdjustData] = useState<AdjustFormData>({
    storeId: '',
    productId: '',
    newQuantity: 0,
    reason: ''
  })
  const [submitting, setSubmitting] = useState(false)
  const [selectedStore, setSelectedStore] = useState<string>('all')
  const [viewMode, setViewMode] = useState<'inventory' | 'movements'>('inventory')
  const [successMessage, setSuccessMessage] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [filterLowStock, setFilterLowStock] = useState(false)
  const [filterOutOfStock, setFilterOutOfStock] = useState(false)

  // Clear error when component mounts or error changes
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        clearError()
      }, 5000)
      return () => clearTimeout(timer)
    }
  }, [error, clearError])

  // Clear success message after 3 seconds
  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => {
        setSuccessMessage('')
      }, 3000)
      return () => clearTimeout(timer)
    }
  }, [successMessage])

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!transferData.fromStore || !transferData.toStore || !transferData.productId || transferData.quantity <= 0) {
      alert('Por favor completa todos los campos correctamente')
      return
    }

    if (transferData.fromStore === transferData.toStore) {
      alert('Las tiendas de origen y destino deben ser diferentes')
      return
    }

    try {
      setSubmitting(true)
      setSuccessMessage('')
      clearError()
      
      await transferInventory(
        transferData.fromStore,
        transferData.toStore,
        transferData.productId,
        transferData.quantity,
        transferData.reason
      )
      
      setSuccessMessage(`Transferencia completada: ${transferData.quantity} unidades`)
      setShowTransferForm(false)
      setTransferData({
        fromStore: '',
        toStore: '',
        productId: '',
        quantity: 0,
        reason: ''
      })
    } catch (error) {
      console.error('Error transferring inventory:', error)
      // Error is already handled in the hook
    } finally {
      setSubmitting(false)
    }
  }

  const handleAdjust = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!adjustData.storeId || !adjustData.productId || adjustData.newQuantity < 0) {
      alert('Por favor completa todos los campos correctamente')
      return
    }

    try {
      setSubmitting(true)
      setSuccessMessage('')
      clearError()
      
      await updateInventoryQuantity(
        adjustData.storeId,
        adjustData.productId,
        adjustData.newQuantity,
        adjustData.reason
      )
      
      setSuccessMessage(`Inventario ajustado: ${adjustData.newQuantity} unidades`)
      setShowAdjustForm(false)
      setAdjustData({
        storeId: '',
        productId: '',
        newQuantity: 0,
        reason: ''
      })
    } catch (error) {
      console.error('Error adjusting inventory:', error)
      // Error is already handled in the hook
    } finally {
      setSubmitting(false)
    }
  }

  // Filter inventory by store and other criteria
  const filteredInventory = inventory.filter(inv => {
    // Filter by store
    if (selectedStore !== 'all' && inv.store_id !== selectedStore) {
      return false
    }
    
    // Filter by search term
    if (searchTerm) {
      const product = products.find(p => p.id === inv.product_id)
      const store = stores.find(s => s.id === inv.store_id)
      const searchLower = searchTerm.toLowerCase()
      
      if (!product?.name.toLowerCase().includes(searchLower) && 
          !product?.sku.toLowerCase().includes(searchLower) &&
          !store?.name.toLowerCase().includes(searchLower)) {
        return false
      }
    }
    
    // Filter by low stock
    if (filterLowStock && inv.qty > inv.min_qty) {
      return false
    }
    
    // Filter by out of stock
    if (filterOutOfStock && inv.qty > 0) {
      return false
    }
    
    return true
  })

  // Get low stock items
  const lowStockItems = filteredInventory.filter(inv => inv.qty <= inv.min_qty)

  // Get product name by ID
  const getProductName = (productId: string) => {
    return products.find(p => p.id === productId)?.name || 'Producto desconocido'
  }

  // Get product SKU by ID
  const getProductSku = (productId: string) => {
    return products.find(p => p.id === productId)?.sku || 'N/A'
  }

  // Get store name by ID
  const getStoreName = (storeId: string) => {
    return stores.find(s => s.id === storeId)?.name || 'Tienda desconocida'
  }

  // Get stock status
  const getStockStatus = (qty: number, minQty: number) => {
    if (qty === 0) return { status: 'Agotado', color: 'bg-red-100 text-red-800' }
    if (qty <= minQty) return { status: 'Crítico', color: 'bg-red-100 text-red-800' }
    if (qty <= minQty * 2) return { status: 'Bajo', color: 'bg-yellow-100 text-yellow-800' }
    return { status: 'OK', color: 'bg-green-100 text-green-800' }
  }

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amount)
  }

  if (loading && inventory.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-500 border-t-transparent"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Gestión de Inventario</h1>
          <p className="text-muted-foreground">Administra el inventario de tus tiendas</p>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowTransferForm(true)}
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition-colors flex items-center space-x-2"
          >
            <span>🔄</span>
            <span>Transferir</span>
          </button>
          <button
            onClick={() => setShowAdjustForm(true)}
            className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg transition-colors flex items-center space-x-2"
          >
            <span>📝</span>
            <span>Ajustar</span>
          </button>
        </div>
      </div>

      {/* Success Message */}
      <AnimatePresence>
        {successMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg"
          >
            ✅ {successMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error Display */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg"
          >
            ❌ {error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-card border border-border rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Productos</p>
              <p className="text-2xl font-bold text-foreground">{inventoryStats.totalProducts}</p>
            </div>
            <span className="text-2xl">📦</span>
          </div>
        </div>
        
        <div className="bg-card border border-border rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Valor Total</p>
              <p className="text-2xl font-bold text-green-500">{formatCurrency(inventoryStats.totalValue)}</p>
            </div>
            <span className="text-2xl">💰</span>
          </div>
        </div>
        
        <div className="bg-card border border-border rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Stock Bajo</p>
              <p className="text-2xl font-bold text-red-500">{inventoryStats.lowStockItems}</p>
            </div>
            <span className="text-2xl">⚠️</span>
          </div>
        </div>
        
        <div className="bg-card border border-border rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Movimientos</p>
              <p className="text-2xl font-bold text-foreground">{inventoryStats.totalMovements}</p>
            </div>
            <span className="text-2xl">📊</span>
          </div>
        </div>
      </div>

      {/* Inventory Alerts */}
      {inventoryAlerts.length > 0 && (
        <div className="bg-card border border-border rounded-lg p-4">
          <h3 className="text-lg font-semibold mb-3">Alertas de Inventario ({inventoryAlerts.length})</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {inventoryAlerts.slice(0, 6).map((alert, index) => (
              <div key={index} className={`p-3 rounded-lg border ${
                alert.type === 'out_of_stock' ? 'bg-red-50 border-red-200' :
                alert.type === 'low_stock' ? 'bg-yellow-50 border-yellow-200' :
                'bg-blue-50 border-blue-200'
              }`}>
                <div className="flex items-center space-x-2">
                  <span className={`text-lg ${
                    alert.type === 'out_of_stock' ? 'text-red-500' :
                    alert.type === 'low_stock' ? 'text-yellow-500' :
                    'text-blue-500'
                  }`}>
                    {alert.type === 'out_of_stock' ? '🔴' : alert.type === 'low_stock' ? '🟡' : '🔵'}
                  </span>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{alert.message}</p>
                    <p className="text-xs text-muted-foreground">
                      {alert.currentQty} / {alert.minQty} unidades
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Controls */}
      <div className="bg-card border border-border rounded-lg p-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0 md:space-x-4">
          <div className="flex items-center space-x-4">
            <select
              value={selectedStore}
              onChange={(e) => setSelectedStore(e.target.value)}
              className="px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Todas las Tiendas</option>
              {stores.map(store => (
                <option key={store.id} value={store.id}>{store.name}</option>
              ))}
            </select>
            
            <input
              type="text"
              placeholder="Buscar productos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            
            <div className="flex items-center space-x-2">
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={filterLowStock}
                  onChange={(e) => setFilterLowStock(e.target.checked)}
                  className="rounded border-border"
                />
                <span className="text-sm">Stock Bajo</span>
              </label>
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={filterOutOfStock}
                  onChange={(e) => setFilterOutOfStock(e.target.checked)}
                  className="rounded border-border"
                />
                <span className="text-sm">Agotados</span>
              </label>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setViewMode('inventory')}
              className={`px-3 py-2 rounded-lg transition-colors ${
                viewMode === 'inventory' ? 'bg-blue-500 text-white' : 'bg-accent text-muted-foreground hover:text-foreground'
              }`}
            >
              Inventario
            </button>
            <button
              onClick={() => setViewMode('movements')}
              className={`px-3 py-2 rounded-lg transition-colors ${
                viewMode === 'movements' ? 'bg-blue-500 text-white' : 'bg-accent text-muted-foreground hover:text-foreground'
              }`}
            >
              Movimientos
            </button>
          </div>
        </div>
      </div>

      {/* Transfer Form */}
      <AnimatePresence>
        {showTransferForm && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-card border border-border rounded-lg p-6"
          >
            <h2 className="text-xl font-semibold mb-4">Transferir Inventario</h2>
            
            <form onSubmit={handleTransfer} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Tienda Origen *
                  </label>
                  <select
                    value={transferData.fromStore}
                    onChange={(e) => setTransferData(prev => ({ ...prev, fromStore: e.target.value }))}
                    className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Seleccionar tienda</option>
                    {stores.map(store => (
                      <option key={store.id} value={store.id}>{store.name}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Tienda Destino *
                  </label>
                  <select
                    value={transferData.toStore}
                    onChange={(e) => setTransferData(prev => ({ ...prev, toStore: e.target.value }))}
                    className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Seleccionar tienda</option>
                    {stores.map(store => (
                      <option key={store.id} value={store.id}>{store.name}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Producto *
                  </label>
                  <select
                    value={transferData.productId}
                    onChange={(e) => setTransferData(prev => ({ ...prev, productId: e.target.value }))}
                    className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Seleccionar producto</option>
                    {products.map(product => (
                      <option key={product.id} value={product.id}>{product.name}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Cantidad *
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={transferData.quantity}
                    onChange={(e) => setTransferData(prev => ({ ...prev, quantity: parseInt(e.target.value) || 0 }))}
                    className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Razón
                </label>
                <input
                  type="text"
                  value={transferData.reason}
                  onChange={(e) => setTransferData(prev => ({ ...prev, reason: e.target.value }))}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Transferencia entre tiendas"
                />
              </div>
              
              <div className="flex items-center space-x-3 pt-4">
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-blue-500 hover:bg-blue-600 disabled:opacity-50 text-white px-4 py-2 rounded-lg transition-colors flex items-center space-x-2"
                >
                  {submitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                      <span>Transferiendo...</span>
                    </>
                  ) : (
                    <>
                      <span>🔄</span>
                      <span>Transferir</span>
                    </>
                  )}
                </button>
                
                <button
                  type="button"
                  onClick={() => setShowTransferForm(false)}
                  className="px-4 py-2 border border-border rounded-lg hover:bg-accent transition-colors"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Adjust Form */}
      <AnimatePresence>
        {showAdjustForm && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-card border border-border rounded-lg p-6"
          >
            <h2 className="text-xl font-semibold mb-4">Ajustar Inventario</h2>
            
            <form onSubmit={handleAdjust} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Tienda *
                  </label>
                  <select
                    value={adjustData.storeId}
                    onChange={(e) => setAdjustData(prev => ({ ...prev, storeId: e.target.value }))}
                    className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Seleccionar tienda</option>
                    {stores.map(store => (
                      <option key={store.id} value={store.id}>{store.name}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Producto *
                  </label>
                  <select
                    value={adjustData.productId}
                    onChange={(e) => setAdjustData(prev => ({ ...prev, productId: e.target.value }))}
                    className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Seleccionar producto</option>
                    {products.map(product => (
                      <option key={product.id} value={product.id}>{product.name}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Nueva Cantidad *
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={adjustData.newQuantity}
                    onChange={(e) => setAdjustData(prev => ({ ...prev, newQuantity: parseInt(e.target.value) || 0 }))}
                    className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Razón
                  </label>
                  <input
                    type="text"
                    value={adjustData.reason}
                    onChange={(e) => setAdjustData(prev => ({ ...prev, reason: e.target.value }))}
                    className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Ajuste manual"
                  />
                </div>
              </div>
              
              <div className="flex items-center space-x-3 pt-4">
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-green-500 hover:bg-green-600 disabled:opacity-50 text-white px-4 py-2 rounded-lg transition-colors flex items-center space-x-2"
                >
                  {submitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                      <span>Ajustando...</span>
                    </>
                  ) : (
                    <>
                      <span>📝</span>
                      <span>Ajustar</span>
                    </>
                  )}
                </button>
                
                <button
                  type="button"
                  onClick={() => setShowAdjustForm(false)}
                  className="px-4 py-2 border border-border rounded-lg hover:bg-accent transition-colors"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Content */}
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <div className="p-4 border-b border-border">
          <h3 className="text-lg font-semibold">
            {viewMode === 'inventory' ? 'Inventario' : 'Movimientos'} 
            ({viewMode === 'inventory' ? filteredInventory.length : movements.length})
          </h3>
        </div>
        
        {viewMode === 'inventory' ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-accent/20">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-foreground">Producto</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-foreground">SKU</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-foreground">Tienda</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-foreground">Cantidad</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-foreground">Stock Mínimo</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-foreground">Estado</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-foreground">Valor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredInventory.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                      No se encontraron productos en el inventario
                    </td>
                  </tr>
                ) : (
                  filteredInventory.map((item) => {
                    const product = products.find(p => p.id === item.product_id)
                    const stockStatus = getStockStatus(item.qty, item.min_qty)
                    const itemValue = (product?.price_usd || 0) * item.qty
                    
                    return (
                      <tr key={item.id} className="hover:bg-accent/20">
                        <td className="px-4 py-3 text-sm font-medium">
                          {getProductName(item.product_id)}
                        </td>
                        <td className="px-4 py-3 text-sm text-muted-foreground">
                          {getProductSku(item.product_id)}
                        </td>
                        <td className="px-4 py-3 text-sm">
                          {getStoreName(item.store_id)}
                        </td>
                        <td className="px-4 py-3 text-sm font-medium">
                          {item.qty}
                        </td>
                        <td className="px-4 py-3 text-sm">
                          {item.min_qty}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${stockStatus.color}`}>
                            {stockStatus.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm font-medium text-green-500">
                          {formatCurrency(itemValue)}
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-accent/20">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-foreground">Fecha</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-foreground">Tipo</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-foreground">Producto</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-foreground">Cantidad</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-foreground">Origen</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-foreground">Destino</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-foreground">Razón</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {movements.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                      No hay movimientos registrados
                    </td>
                  </tr>
                ) : (
                  movements.map((movement) => (
                    <tr key={movement.id} className="hover:bg-accent/20">
                      <td className="px-4 py-3 text-sm">
                        {new Date(movement.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                          movement.type === 'IN' ? 'bg-green-100 text-green-800' :
                          movement.type === 'OUT' ? 'bg-red-100 text-red-800' :
                          movement.type === 'TRANSFER' ? 'bg-blue-100 text-blue-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {movement.type}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm font-medium">
                        {getProductName(movement.product_id)}
                      </td>
                      <td className="px-4 py-3 text-sm font-medium">
                        {movement.qty}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {movement.store_from ? getStoreName(movement.store_from) : '-'}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {movement.store_to ? getStoreName(movement.store_to) : '-'}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {movement.reason}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
