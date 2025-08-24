'use client'

import { useState, useEffect } from 'react'
import { useInventory } from '@/hooks/useInventory'
import { useStores } from '@/hooks/useStores'
import { motion, AnimatePresence } from 'framer-motion'
import { ProductInventorySummary } from '@/hooks/useInventory'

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

interface MinQuantityFormData {
  storeId: string
  productId: string
  minQuantity: number
}

export default function ProductInventoryManager() {
  const { 
    productSummaries, 
    allAlerts, 
    inventoryStats, 
    loading, 
    error,
    updateInventoryQuantity,
    transferInventory,
    setMinimumQuantity,
    clearError 
  } = useInventory()
  const { stores } = useStores()
  
  const [showTransferForm, setShowTransferForm] = useState(false)
  const [showAdjustForm, setShowAdjustForm] = useState(false)
  const [showMinQuantityForm, setShowMinQuantityForm] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<ProductInventorySummary | null>(null)
  const [expandedProduct, setExpandedProduct] = useState<string | null>(null)
  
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
  
  const [minQuantityData, setMinQuantityData] = useState<MinQuantityFormData>({
    storeId: '',
    productId: '',
    minQuantity: 0
  })
  
  const [submitting, setSubmitting] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [filterLowStock, setFilterLowStock] = useState(false)
  const [filterOutOfStock, setFilterOutOfStock] = useState(false)
  const [selectedStore, setSelectedStore] = useState<string>('all')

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
    } finally {
      setSubmitting(false)
    }
  }

  const handleSetMinQuantity = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!minQuantityData.storeId || !minQuantityData.productId || minQuantityData.minQuantity < 0) {
      alert('Por favor completa todos los campos correctamente')
      return
    }

    try {
      setSubmitting(true)
      setSuccessMessage('')
      clearError()
      
      await setMinimumQuantity(
        minQuantityData.storeId,
        minQuantityData.productId,
        minQuantityData.minQuantity
      )
      
      setSuccessMessage(`Cantidad mínima establecida: ${minQuantityData.minQuantity} unidades`)
      setShowMinQuantityForm(false)
      setMinQuantityData({
        storeId: '',
        productId: '',
        minQuantity: 0
      })
    } catch (error) {
      console.error('Error setting minimum quantity:', error)
    } finally {
      setSubmitting(false)
    }
  }

  const openTransferForm = (product: ProductInventorySummary) => {
    setSelectedProduct(product)
    setTransferData(prev => ({
      ...prev,
      productId: product.product.id
    }))
    setShowTransferForm(true)
  }

  const openAdjustForm = (product: ProductInventorySummary, storeId: string) => {
    setSelectedProduct(product)
    const storeQuantity = product.storeQuantities.find(sq => sq.storeId === storeId)
    setAdjustData(prev => ({
      ...prev,
      productId: product.product.id,
      storeId,
      newQuantity: storeQuantity?.quantity || 0
    }))
    setShowAdjustForm(true)
  }

  const openMinQuantityForm = (product: ProductInventorySummary, storeId: string) => {
    setSelectedProduct(product)
    const storeQuantity = product.storeQuantities.find(sq => sq.storeId === storeId)
    setMinQuantityData(prev => ({
      ...prev,
      productId: product.product.id,
      storeId,
      minQuantity: storeQuantity?.minQuantity || 0
    }))
    setShowMinQuantityForm(true)
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amount)
  }

  const getStockStatusColor = (status: 'ok' | 'low' | 'out') => {
    switch (status) {
      case 'ok': return 'bg-green-100 text-green-800'
      case 'low': return 'bg-yellow-100 text-yellow-800'
      case 'out': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStockStatusText = (status: 'ok' | 'low' | 'out') => {
    switch (status) {
      case 'ok': return 'OK'
      case 'low': return 'Bajo'
      case 'out': return 'Agotado'
      default: return 'Desconocido'
    }
  }

  if (loading && productSummaries.length === 0) {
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
          <h1 className="text-2xl font-bold text-foreground">Gestión de Inventario por Productos</h1>
          <p className="text-muted-foreground">Administra el inventario agrupado por productos</p>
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
              <p className="text-2xl font-bold text-red-500">{inventoryStats.lowStockProducts}</p>
            </div>
            <span className="text-2xl">⚠️</span>
          </div>
        </div>
        
        <div className="bg-card border border-border rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Agotados</p>
              <p className="text-2xl font-bold text-orange-500">{inventoryStats.outOfStockProducts}</p>
            </div>
            <span className="text-2xl">🔴</span>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-card border border-border rounded-lg p-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0 md:space-x-4">
          <div className="flex items-center space-x-4">
            <input
              type="text"
              placeholder="Buscar productos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            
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
        </div>
      </div>

      {/* Product Inventory List */}
      <div className="space-y-4">
        {productSummaries.length === 0 ? (
          <div className="bg-card border border-border rounded-lg p-8 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">📦</span>
            </div>
            <p className="text-muted-foreground">No se encontraron productos en el inventario</p>
            <p className="text-sm text-muted-foreground">Ajusta tu búsqueda o agrega productos</p>
          </div>
        ) : (
          productSummaries.map((productSummary) => (
            <motion.div
              key={productSummary.product.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-card border border-border rounded-lg overflow-hidden"
            >
              {/* Product Header */}
              <div className="p-4 border-b border-border">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3">
                      <h3 className="text-lg font-semibold text-foreground">
                        {productSummary.product.name}
                      </h3>
                      <span className="text-sm text-muted-foreground">
                        SKU: {productSummary.product.sku}
                      </span>
                      <span className="text-sm font-medium text-green-500">
                        {formatCurrency(productSummary.product.price_usd)}
                      </span>
                    </div>
                    <div className="flex items-center space-x-4 mt-2">
                      <span className="text-sm text-muted-foreground">
                        Total: {productSummary.totalQuantity} unidades
                      </span>
                      <span className="text-sm font-medium text-green-500">
                        Valor: {formatCurrency(productSummary.totalValue)}
                      </span>
                      {productSummary.alerts.length > 0 && (
                        <span className="text-sm font-medium text-red-500">
                          {productSummary.alerts.length} alerta(s)
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => openTransferForm(productSummary)}
                      className="p-2 text-blue-500 hover:bg-blue-50 rounded transition-colors"
                      title="Transferir"
                    >
                      🔄
                    </button>
                    <button
                      onClick={() => setExpandedProduct(
                        expandedProduct === productSummary.product.id ? null : productSummary.product.id
                      )}
                      className="p-2 text-purple-500 hover:bg-purple-50 rounded transition-colors"
                      title="Ver detalles"
                    >
                      {expandedProduct === productSummary.product.id ? '📉' : '📊'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Store Quantities (Expanded) */}
              <AnimatePresence>
                {expandedProduct === productSummary.product.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="border-t border-border"
                  >
                    <div className="p-4">
                      <h4 className="font-medium text-foreground mb-3">Cantidades por Tienda</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {productSummary.storeQuantities.map((storeQty) => (
                          <div key={storeQty.storeId} className="bg-accent/20 p-3 rounded-lg border">
                            <div className="flex items-center justify-between mb-2">
                              <span className="font-medium text-foreground">{storeQty.storeName}</span>
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStockStatusColor(storeQty.status)}`}>
                                {getStockStatusText(storeQty.status)}
                              </span>
                            </div>
                            <div className="space-y-2">
                              <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Cantidad:</span>
                                <span className="font-medium">{storeQty.quantity}</span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Mínimo:</span>
                                <span className="font-medium">{storeQty.minQuantity}</span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Valor:</span>
                                <span className="font-medium text-green-500">
                                  {formatCurrency(storeQty.quantity * productSummary.product.price_usd)}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center space-x-2 mt-3">
                              <button
                                onClick={() => openAdjustForm(productSummary, storeQty.storeId)}
                                className="flex-1 bg-blue-500 hover:bg-blue-600 text-white px-2 py-1 rounded text-xs transition-colors"
                              >
                                Ajustar
                              </button>
                              <button
                                onClick={() => openMinQuantityForm(productSummary, storeQty.storeId)}
                                className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white px-2 py-1 rounded text-xs transition-colors"
                              >
                                Mínimo
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))
        )}
      </div>

      {/* Transfer Form */}
      <AnimatePresence>
        {showTransferForm && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          >
            <div className="bg-card border border-border rounded-lg p-6 w-full max-w-md mx-4">
              <h2 className="text-xl font-semibold mb-4">Transferir Inventario</h2>
              
              <form onSubmit={handleTransfer} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Producto
                  </label>
                  <input
                    type="text"
                    value={selectedProduct?.product.name || ''}
                    disabled
                    className="w-full px-3 py-2 bg-gray-100 border border-border rounded-lg"
                  />
                </div>
                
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
                    className="flex-1 bg-blue-500 hover:bg-blue-600 disabled:opacity-50 text-white px-4 py-2 rounded-lg transition-colors"
                  >
                    {submitting ? 'Transferiendo...' : 'Transferir'}
                  </button>
                  
                  <button
                    type="button"
                    onClick={() => setShowTransferForm(false)}
                    className="flex-1 px-4 py-2 border border-border rounded-lg hover:bg-accent transition-colors"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            </div>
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
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          >
            <div className="bg-card border border-border rounded-lg p-6 w-full max-w-md mx-4">
              <h2 className="text-xl font-semibold mb-4">Ajustar Inventario</h2>
              
              <form onSubmit={handleAdjust} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Producto
                  </label>
                  <input
                    type="text"
                    value={selectedProduct?.product.name || ''}
                    disabled
                    className="w-full px-3 py-2 bg-gray-100 border border-border rounded-lg"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Tienda
                  </label>
                  <input
                    type="text"
                    value={stores.find(s => s.id === adjustData.storeId)?.name || ''}
                    disabled
                    className="w-full px-3 py-2 bg-gray-100 border border-border rounded-lg"
                  />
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
                
                <div className="flex items-center space-x-3 pt-4">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 bg-green-500 hover:bg-green-600 disabled:opacity-50 text-white px-4 py-2 rounded-lg transition-colors"
                  >
                    {submitting ? 'Ajustando...' : 'Ajustar'}
                  </button>
                  
                  <button
                    type="button"
                    onClick={() => setShowAdjustForm(false)}
                    className="flex-1 px-4 py-2 border border-border rounded-lg hover:bg-accent transition-colors"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Min Quantity Form */}
      <AnimatePresence>
        {showMinQuantityForm && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          >
            <div className="bg-card border border-border rounded-lg p-6 w-full max-w-md mx-4">
              <h2 className="text-xl font-semibold mb-4">Establecer Cantidad Mínima</h2>
              
              <form onSubmit={handleSetMinQuantity} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Producto
                  </label>
                  <input
                    type="text"
                    value={selectedProduct?.product.name || ''}
                    disabled
                    className="w-full px-3 py-2 bg-gray-100 border border-border rounded-lg"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Tienda
                  </label>
                  <input
                    type="text"
                    value={stores.find(s => s.id === minQuantityData.storeId)?.name || ''}
                    disabled
                    className="w-full px-3 py-2 bg-gray-100 border border-border rounded-lg"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Cantidad Mínima *
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={minQuantityData.minQuantity}
                    onChange={(e) => setMinQuantityData(prev => ({ ...prev, minQuantity: parseInt(e.target.value) || 0 }))}
                    className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                
                <div className="flex items-center space-x-3 pt-4">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 bg-yellow-500 hover:bg-yellow-600 disabled:opacity-50 text-white px-4 py-2 rounded-lg transition-colors"
                  >
                    {submitting ? 'Estableciendo...' : 'Establecer'}
                  </button>
                  
                  <button
                    type="button"
                    onClick={() => setShowMinQuantityForm(false)}
                    className="flex-1 px-4 py-2 border border-border rounded-lg hover:bg-accent transition-colors"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

