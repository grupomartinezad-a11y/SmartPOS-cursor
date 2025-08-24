'use client'

import { useState } from 'react'
import { useInventory } from '@/hooks/useInventory'
import { useCompany } from '@/hooks/useCompany'
import { useStores } from '@/hooks/useStores'
import { useProducts } from '@/hooks/useProducts'
import { useSession } from '@/hooks/useSession'

export default function InventoryDebug() {
  const { 
    inventory, 
    movements, 
    loading, 
    error, 
    inventoryStats, 
    inventoryAlerts,
    fetchInventory,
    fetchMovements,
    clearError 
  } = useInventory()
  const { company, userProfile } = useCompany()
  const { stores } = useStores()
  const { products } = useProducts()
  const { session } = useSession()
  
  const [testResults, setTestResults] = useState<string[]>([])

  const addTestResult = (result: string) => {
    setTestResults(prev => [...prev, `${new Date().toLocaleTimeString()}: ${result}`])
  }

  const runTests = async () => {
    setTestResults([])
    addTestResult('Iniciando pruebas del sistema de inventario...')
    
    // Test 1: Verificar contexto
    addTestResult(`Company: ${company ? 'OK' : 'ERROR - No hay empresa'}`)
    addTestResult(`User Profile: ${userProfile ? 'OK' : 'ERROR - No hay perfil'}`)
    addTestResult(`Session: ${session ? 'OK' : 'ERROR - No hay sesión'}`)
    addTestResult(`Stores: ${stores.length} tiendas disponibles`)
    addTestResult(`Products: ${products.length} productos disponibles`)
    
    // Test 2: Verificar datos de inventario
    addTestResult(`Inventory Items: ${inventory.length} items`)
    addTestResult(`Movements: ${movements.length} movimientos`)
    addTestResult(`Loading: ${loading ? 'SÍ' : 'NO'}`)
    addTestResult(`Error: ${error || 'NINGUNO'}`)
    
    // Test 3: Verificar estadísticas
    addTestResult(`Stats - Total Products: ${inventoryStats.totalProducts}`)
    addTestResult(`Stats - Total Value: $${inventoryStats.totalValue}`)
    addTestResult(`Stats - Low Stock: ${inventoryStats.lowStockItems}`)
    addTestResult(`Stats - Out of Stock: ${inventoryStats.outOfStockItems}`)
    
    // Test 4: Verificar alertas
    addTestResult(`Alerts: ${inventoryAlerts.length} alertas`)
    inventoryAlerts.forEach((alert, index) => {
      addTestResult(`Alert ${index + 1}: ${alert.type} - ${alert.message}`)
    })
    
    // Test 5: Refrescar datos
    try {
      addTestResult('Refrescando datos de inventario...')
      await fetchInventory()
      addTestResult('✅ Inventario refrescado correctamente')
    } catch (err) {
      addTestResult(`❌ Error refrescando inventario: ${err}`)
    }
    
    try {
      addTestResult('Refrescando movimientos...')
      await fetchMovements()
      addTestResult('✅ Movimientos refrescados correctamente')
    } catch (err) {
      addTestResult(`❌ Error refrescando movimientos: ${err}`)
    }
    
    addTestResult('Pruebas completadas')
  }

  const clearResults = () => {
    setTestResults([])
  }

  const clearErrorHandler = () => {
    clearError()
    addTestResult('Error limpiado')
  }

  return (
    <div className="p-6 bg-card border border-border rounded-lg space-y-4">
      <h2 className="text-xl font-bold">Debug del Sistema de Inventario</h2>
      
      {/* Control Buttons */}
      <div className="flex items-center space-x-4">
        <button
          onClick={runTests}
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition-colors"
        >
          🔍 Ejecutar Pruebas
        </button>
        <button
          onClick={clearResults}
          className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg transition-colors"
        >
          🗑️ Limpiar Resultados
        </button>
        <button
          onClick={clearErrorHandler}
          className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition-colors"
        >
          ❌ Limpiar Error
        </button>
      </div>

      {/* Status Information */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-accent/20 p-3 rounded-lg">
          <div className="text-sm text-muted-foreground">Estado</div>
          <div className="text-lg font-bold">{loading ? '🔄 Cargando' : '✅ Listo'}</div>
        </div>
        <div className="bg-accent/20 p-3 rounded-lg">
          <div className="text-sm text-muted-foreground">Inventario</div>
          <div className="text-lg font-bold">{inventory.length} items</div>
        </div>
        <div className="bg-accent/20 p-3 rounded-lg">
          <div className="text-sm text-muted-foreground">Movimientos</div>
          <div className="text-lg font-bold">{movements.length}</div>
        </div>
        <div className="bg-accent/20 p-3 rounded-lg">
          <div className="text-sm text-muted-foreground">Alertas</div>
          <div className="text-lg font-bold">{inventoryAlerts.length}</div>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          <strong>Error:</strong> {error}
        </div>
      )}

      {/* Test Results */}
      <div className="bg-accent/20 p-4 rounded-lg">
        <h3 className="font-semibold mb-3">Resultados de las Pruebas ({testResults.length})</h3>
        <div className="max-h-60 overflow-y-auto space-y-1">
          {testResults.length === 0 ? (
            <p className="text-sm text-muted-foreground">No hay resultados de pruebas</p>
          ) : (
            testResults.map((result, index) => (
              <div key={index} className="text-sm p-2 bg-background rounded border">
                {result}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Raw Data */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Inventory Data */}
        <div className="bg-accent/20 p-4 rounded-lg">
          <h3 className="font-semibold mb-3">Datos de Inventario</h3>
          <div className="max-h-40 overflow-y-auto space-y-2">
            {inventory.length === 0 ? (
              <p className="text-sm text-muted-foreground">No hay datos de inventario</p>
            ) : (
              inventory.slice(0, 5).map((item) => (
                <div key={item.id} className="text-xs p-2 bg-background rounded border">
                  <div><strong>ID:</strong> {item.id}</div>
                  <div><strong>Store:</strong> {item.store_id}</div>
                  <div><strong>Product:</strong> {item.product_id}</div>
                  <div><strong>Qty:</strong> {item.qty}</div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Movements Data */}
        <div className="bg-accent/20 p-4 rounded-lg">
          <h3 className="font-semibold mb-3">Datos de Movimientos</h3>
          <div className="max-h-40 overflow-y-auto space-y-2">
            {movements.length === 0 ? (
              <p className="text-sm text-muted-foreground">No hay datos de movimientos</p>
            ) : (
              movements.slice(0, 5).map((movement) => (
                <div key={movement.id} className="text-xs p-2 bg-background rounded border">
                  <div><strong>ID:</strong> {movement.id}</div>
                  <div><strong>Type:</strong> {movement.type}</div>
                  <div><strong>Product:</strong> {movement.product_id}</div>
                  <div><strong>Qty:</strong> {movement.qty}</div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

