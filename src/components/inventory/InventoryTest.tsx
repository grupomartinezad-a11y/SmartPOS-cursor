'use client'

import { useState, useEffect } from 'react'
import { useInventory } from '@/hooks/useInventory'
import { useCompany } from '@/hooks/useCompany'
import { useStores } from '@/hooks/useStores'
import { useProducts } from '@/hooks/useProducts'
import { useSession } from '@/hooks/useSession'

export default function InventoryTest() {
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
  const { company, userProfile } = useCompany()
  const { stores } = useStores()
  const { products } = useProducts()
  const { session } = useSession()
  
  const [testData, setTestData] = useState({
    storeId: '',
    productId: '',
    quantity: 10,
    reason: 'Prueba de inventario'
  })
  const [transferData, setTransferData] = useState({
    fromStore: '',
    toStore: '',
    productId: '',
    quantity: 5,
    reason: 'Transferencia de prueba'
  })
  const [submitting, setSubmitting] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  // Initialize test data when stores and products are available
  useEffect(() => {
    if (stores.length > 0 && products.length > 0) {
      setTestData(prev => ({
        ...prev,
        storeId: stores[0].id,
        productId: products[0].id
      }))
      setTransferData(prev => ({
        ...prev,
        fromStore: stores[0].id,
        toStore: stores.length > 1 ? stores[1].id : stores[0].id,
        productId: products[0].id
      }))
    }
  }, [stores, products])

  const handleUpdateInventory = async () => {
    try {
      setSubmitting(true)
      setSuccessMessage('')
      clearError()
      
      console.log('Updating inventory:', testData)
      await updateInventoryQuantity(
        testData.storeId,
        testData.productId,
        testData.quantity,
        testData.reason
      )
      
      setSuccessMessage(`Inventario actualizado exitosamente: ${testData.quantity} unidades`)
      
      // Clear success message after 3 seconds
      setTimeout(() => {
        setSuccessMessage('')
      }, 3000)
      
    } catch (error) {
      console.error('Error updating inventory:', error)
    } finally {
      setSubmitting(false)
    }
  }

  const handleTransfer = async () => {
    try {
      setSubmitting(true)
      setSuccessMessage('')
      clearError()
      
      console.log('Transferring inventory:', transferData)
      await transferInventory(
        transferData.fromStore,
        transferData.toStore,
        transferData.productId,
        transferData.quantity,
        transferData.reason
      )
      
      setSuccessMessage(`Transferencia completada: ${transferData.quantity} unidades`)
      
      // Clear success message after 3 seconds
      setTimeout(() => {
        setSuccessMessage('')
      }, 3000)
      
    } catch (error) {
      console.error('Error transferring inventory:', error)
    } finally {
      setSubmitting(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amount)
  }

  const getProductName = (productId: string) => {
    return products.find(p => p.id === productId)?.name || 'Producto desconocido'
  }

  const getStoreName = (storeId: string) => {
    return stores.find(s => s.id === storeId)?.name || 'Tienda desconocida'
  }

  return (
    <div className="p-6 bg-card border border-border rounded-lg space-y-6">
      <h2 className="text-xl font-bold">Prueba de Gestión de Inventario</h2>
      
      {/* Context Information */}
      <div className="bg-accent/20 p-4 rounded-lg">
        <h3 className="font-semibold mb-2">Información de Contexto:</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <strong>Company:</strong> {company ? `${company.name} (${company.id})` : 'No encontrada'}
          </div>
          <div>
            <strong>User Profile:</strong> {userProfile ? `${userProfile.role} (${userProfile.id})` : 'No encontrado'}
          </div>
          <div>
            <strong>Session:</strong> {session ? 'Activa' : 'No activa'}
          </div>
          <div>
            <strong>Stores:</strong> {stores.length} tienda(s)
          </div>
          <div>
            <strong>Products:</strong> {products.length} producto(s)
          </div>
          <div>
            <strong>Inventory Items:</strong> {inventory.length} item(s)
          </div>
          <div>
            <strong>Movements:</strong> {movements.length} movimiento(s)
          </div>
          <div>
            <strong>Loading:</strong> {loading ? 'Sí' : 'No'}
          </div>
        </div>
        {error && (
          <div className="mt-2 p-2 bg-red-50 border border-red-200 text-red-700 rounded text-sm">
            <strong>Error:</strong> {error}
          </div>
        )}
      </div>

      {/* Success Message */}
      {successMessage && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
          ✅ {successMessage}
        </div>
      )}

      {/* Inventory Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-accent/20 p-3 rounded-lg">
          <div className="text-sm text-muted-foreground">Total Productos</div>
          <div className="text-xl font-bold">{inventoryStats.totalProducts}</div>
        </div>
        <div className="bg-accent/20 p-3 rounded-lg">
          <div className="text-sm text-muted-foreground">Valor Total</div>
          <div className="text-xl font-bold text-green-500">{formatCurrency(inventoryStats.totalValue)}</div>
        </div>
        <div className="bg-accent/20 p-3 rounded-lg">
          <div className="text-sm text-muted-foreground">Stock Bajo</div>
          <div className="text-xl font-bold text-red-500">{inventoryStats.lowStockItems}</div>
        </div>
        <div className="bg-accent/20 p-3 rounded-lg">
          <div className="text-sm text-muted-foreground">Agotados</div>
          <div className="text-xl font-bold text-orange-500">{inventoryStats.outOfStockItems}</div>
        </div>
      </div>

      {/* Test Forms */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Update Inventory Form */}
        <div className="bg-accent/20 p-4 rounded-lg">
          <h3 className="font-semibold mb-3">Actualizar Inventario</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-xs text-muted-foreground mb-1">Tienda:</label>
              <select
                value={testData.storeId}
                onChange={(e) => setTestData(prev => ({ ...prev, storeId: e.target.value }))}
                className="w-full px-2 py-1 bg-background border border-border rounded text-xs"
              >
                <option value="">Seleccionar tienda</option>
                {stores.map(store => (
                  <option key={store.id} value={store.id}>{store.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-muted-foreground mb-1">Producto:</label>
              <select
                value={testData.productId}
                onChange={(e) => setTestData(prev => ({ ...prev, productId: e.target.value }))}
                className="w-full px-2 py-1 bg-background border border-border rounded text-xs"
              >
                <option value="">Seleccionar producto</option>
                {products.map(product => (
                  <option key={product.id} value={product.id}>{product.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-muted-foreground mb-1">Cantidad:</label>
              <input
                type="number"
                min="0"
                value={testData.quantity}
                onChange={(e) => setTestData(prev => ({ ...prev, quantity: parseInt(e.target.value) || 0 }))}
                className="w-full px-2 py-1 bg-background border border-border rounded text-xs"
              />
            </div>
            <div>
              <label className="block text-xs text-muted-foreground mb-1">Razón:</label>
              <input
                type="text"
                value={testData.reason}
                onChange={(e) => setTestData(prev => ({ ...prev, reason: e.target.value }))}
                className="w-full px-2 py-1 bg-background border border-border rounded text-xs"
              />
            </div>
            <button
              onClick={handleUpdateInventory}
              disabled={submitting || !testData.storeId || !testData.productId}
              className="w-full bg-blue-500 hover:bg-blue-600 disabled:opacity-50 text-white px-3 py-2 rounded text-sm transition-colors"
            >
              {submitting ? 'Actualizando...' : 'Actualizar Inventario'}
            </button>
          </div>
        </div>

        {/* Transfer Inventory Form */}
        <div className="bg-accent/20 p-4 rounded-lg">
          <h3 className="font-semibold mb-3">Transferir Inventario</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-xs text-muted-foreground mb-1">Tienda Origen:</label>
              <select
                value={transferData.fromStore}
                onChange={(e) => setTransferData(prev => ({ ...prev, fromStore: e.target.value }))}
                className="w-full px-2 py-1 bg-background border border-border rounded text-xs"
              >
                <option value="">Seleccionar tienda</option>
                {stores.map(store => (
                  <option key={store.id} value={store.id}>{store.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-muted-foreground mb-1">Tienda Destino:</label>
              <select
                value={transferData.toStore}
                onChange={(e) => setTransferData(prev => ({ ...prev, toStore: e.target.value }))}
                className="w-full px-2 py-1 bg-background border border-border rounded text-xs"
              >
                <option value="">Seleccionar tienda</option>
                {stores.map(store => (
                  <option key={store.id} value={store.id}>{store.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-muted-foreground mb-1">Producto:</label>
              <select
                value={transferData.productId}
                onChange={(e) => setTransferData(prev => ({ ...prev, productId: e.target.value }))}
                className="w-full px-2 py-1 bg-background border border-border rounded text-xs"
              >
                <option value="">Seleccionar producto</option>
                {products.map(product => (
                  <option key={product.id} value={product.id}>{product.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-muted-foreground mb-1">Cantidad:</label>
              <input
                type="number"
                min="1"
                value={transferData.quantity}
                onChange={(e) => setTransferData(prev => ({ ...prev, quantity: parseInt(e.target.value) || 0 }))}
                className="w-full px-2 py-1 bg-background border border-border rounded text-xs"
              />
            </div>
            <div>
              <label className="block text-xs text-muted-foreground mb-1">Razón:</label>
              <input
                type="text"
                value={transferData.reason}
                onChange={(e) => setTransferData(prev => ({ ...prev, reason: e.target.value }))}
                className="w-full px-2 py-1 bg-background border border-border rounded text-xs"
              />
            </div>
            <button
              onClick={handleTransfer}
              disabled={submitting || !transferData.fromStore || !transferData.toStore || !transferData.productId || transferData.fromStore === transferData.toStore}
              className="w-full bg-green-500 hover:bg-green-600 disabled:opacity-50 text-white px-3 py-2 rounded text-sm transition-colors"
            >
              {submitting ? 'Transferiendo...' : 'Transferir Inventario'}
            </button>
          </div>
        </div>
      </div>

      {/* Inventory Alerts */}
      {inventoryAlerts.length > 0 && (
        <div className="bg-accent/20 p-4 rounded-lg">
          <h3 className="font-semibold mb-3">Alertas de Inventario ({inventoryAlerts.length})</h3>
          <div className="space-y-2 max-h-40 overflow-y-auto">
            {inventoryAlerts.map((alert, index) => (
              <div key={index} className={`p-2 rounded text-sm ${
                alert.type === 'out_of_stock' ? 'bg-red-50 border border-red-200 text-red-700' :
                alert.type === 'low_stock' ? 'bg-yellow-50 border border-yellow-200 text-yellow-700' :
                'bg-blue-50 border border-blue-200 text-blue-700'
              }`}>
                <strong>{alert.type === 'out_of_stock' ? '🔴' : alert.type === 'low_stock' ? '🟡' : '🔵'}</strong> {alert.message}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Current Inventory */}
      <div className="bg-accent/20 p-4 rounded-lg">
        <h3 className="font-semibold mb-3">Inventario Actual ({inventory.length} items)</h3>
        <div className="max-h-60 overflow-y-auto space-y-2">
          {inventory.length === 0 ? (
            <p className="text-sm text-muted-foreground">No hay inventario registrado</p>
          ) : (
            inventory.map((item) => (
              <div key={item.id} className="p-2 bg-background rounded border text-sm">
                <div className="flex justify-between items-center">
                  <div>
                    <strong>{getProductName(item.product_id)}</strong> - {getStoreName(item.store_id)}
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 rounded text-xs ${
                      item.qty <= item.min_qty ? 'bg-red-100 text-red-800' :
                      item.qty <= item.min_qty * 2 ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {item.qty} unidades
                    </span>
                    <span className="text-xs text-muted-foreground">min: {item.min_qty}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Recent Movements */}
      <div className="bg-accent/20 p-4 rounded-lg">
        <h3 className="font-semibold mb-3">Movimientos Recientes ({movements.length})</h3>
        <div className="max-h-60 overflow-y-auto space-y-2">
          {movements.length === 0 ? (
            <p className="text-sm text-muted-foreground">No hay movimientos registrados</p>
          ) : (
            movements.slice(0, 10).map((movement) => (
              <div key={movement.id} className="p-2 bg-background rounded border text-sm">
                <div className="flex justify-between items-center">
                  <div>
                    <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${
                      movement.type === 'IN' ? 'bg-green-100 text-green-800' :
                      movement.type === 'OUT' ? 'bg-red-100 text-red-800' :
                      movement.type === 'TRANSFER' ? 'bg-blue-100 text-blue-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {movement.type}
                    </span>
                    <span className="ml-2">{getProductName(movement.product_id)}</span>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">{movement.qty} unidades</div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(movement.created_at).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                {movement.reason && (
                  <div className="text-xs text-muted-foreground mt-1">
                    {movement.reason}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

