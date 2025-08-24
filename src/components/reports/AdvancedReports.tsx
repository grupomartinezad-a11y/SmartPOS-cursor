'use client'

import { useProducts } from '@/hooks/useProducts'
import { useInventory } from '@/hooks/useInventory'
import { useStores } from '@/hooks/useStores'
import { motion } from 'framer-motion'
import { useState, useMemo } from 'react'

export default function AdvancedReports() {
  const { products, productStats } = useProducts()
  const { inventory, inventoryStats, movements } = useInventory()
  const { stores } = useStores()
  const [selectedReport, setSelectedReport] = useState<'inventory' | 'products' | 'movements' | 'performance'>('inventory')
  const [selectedPeriod, setSelectedPeriod] = useState<'7d' | '30d' | '90d' | '1y'>('30d')

  // Mock data for charts (in real app, this would come from API)
  const mockChartData = {
    inventory: {
      labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'],
      datasets: [
        {
          label: 'Valor Total',
          data: [12000, 15000, 18000, 16000, 22000, 25000],
          borderColor: '#3B82F6',
          backgroundColor: 'rgba(59, 130, 246, 0.1)'
        },
        {
          label: 'Productos',
          data: [150, 180, 200, 190, 250, 280],
          borderColor: '#10B981',
          backgroundColor: 'rgba(16, 185, 129, 0.1)'
        }
      ]
    },
    movements: {
      labels: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
      datasets: [
        {
          label: 'Entradas',
          data: [12, 15, 8, 20, 18, 10, 5],
          backgroundColor: '#10B981'
        },
        {
          label: 'Salidas',
          data: [8, 12, 6, 15, 14, 8, 3],
          backgroundColor: '#EF4444'
        },
        {
          label: 'Transferencias',
          data: [3, 5, 2, 8, 6, 4, 1],
          backgroundColor: '#3B82F6'
        }
      ]
    }
  }

  // Calculate top products by value
  const topProductsByValue = useMemo(() => {
    return products
      .map(product => ({
        ...product,
        totalValue: inventory
          .filter(inv => inv.product_id === product.id)
          .reduce((sum, inv) => sum + (inv.qty * product.price_usd), 0)
      }))
      .sort((a, b) => b.totalValue - a.totalValue)
      .slice(0, 10)
  }, [products, inventory])

  // Calculate top stores by inventory value
  const topStoresByValue = useMemo(() => {
    return stores.map(store => {
      const storeInventory = inventory.filter(inv => inv.store_id === store.id)
      const totalValue = storeInventory.reduce((sum, inv) => {
        const product = products.find(p => p.id === inv.product_id)
        return sum + (inv.qty * (product?.price_usd || 0))
      }, 0)
      
      return {
        ...store,
        totalValue,
        productCount: storeInventory.length
      }
    }).sort((a, b) => b.totalValue - a.totalValue)
  }, [stores, inventory, products])

  // Calculate movement statistics
  const movementStats = useMemo(() => {
    const recentMovements = movements.slice(0, 100) // Last 100 movements
    const ins = recentMovements.filter(m => m.type === 'IN').length
    const outs = recentMovements.filter(m => m.type === 'OUT').length
    const transfers = recentMovements.filter(m => m.type === 'TRANSFER').length
    const adjustments = recentMovements.filter(m => m.type === 'ADJUST').length

    return { ins, outs, transfers, adjustments, total: recentMovements.length }
  }, [movements])

  const reports = [
    {
      id: 'inventory',
      name: 'Inventario',
      icon: '📦',
      description: 'Análisis de stock y valor'
    },
    {
      id: 'products',
      name: 'Productos',
      icon: '🏷️',
      description: 'Rendimiento de productos'
    },
    {
      id: 'movements',
      name: 'Movimientos',
      icon: '🔄',
      description: 'Actividad de inventario'
    },
    {
      id: 'performance',
      name: 'Rendimiento',
      icon: '📊',
      description: 'Métricas de eficiencia'
    }
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Reportes Avanzados</h1>
          <p className="text-muted-foreground">Análisis detallado de tu negocio</p>
        </div>
        
        <div className="flex items-center space-x-4">
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value as '7d' | '30d' | '90d' | '1y')}
            className="px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="7d">Últimos 7 días</option>
            <option value="30d">Últimos 30 días</option>
            <option value="90d">Últimos 90 días</option>
            <option value="1y">Último año</option>
          </select>
          
          <button className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors flex items-center space-x-2">
            <span>📄</span>
            <span>Exportar</span>
          </button>
        </div>
      </div>

      {/* Report Selector */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {reports.map((report) => (
          <button
            key={report.id}
            onClick={() => setSelectedReport(report.id as any)}
            className={`p-4 rounded-lg border transition-all duration-200 text-left ${
              selectedReport === report.id
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                : 'border-border hover:border-blue-300'
            }`}
          >
            <div className="flex items-center space-x-3">
              <span className="text-2xl">{report.icon}</span>
              <div>
                <h3 className="font-semibold text-foreground">{report.name}</h3>
                <p className="text-xs text-muted-foreground">{report.description}</p>
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Report Content */}
      <div className="bg-card border border-border rounded-xl p-6">
        {selectedReport === 'inventory' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            <h2 className="text-xl font-semibold text-foreground">Reporte de Inventario</h2>
            
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Valor Total</p>
                    <p className="text-2xl font-bold text-blue-600">
                      ${inventoryStats.totalValue.toLocaleString()}
                    </p>
                  </div>
                  <span className="text-2xl">💰</span>
                </div>
              </div>
              
              <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Productos</p>
                    <p className="text-2xl font-bold text-green-600">
                      {inventoryStats.totalProducts}
                    </p>
                  </div>
                  <span className="text-2xl">📦</span>
                </div>
              </div>
              
              <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Stock Bajo</p>
                    <p className="text-2xl font-bold text-yellow-600">
                      {inventoryStats.lowStockItems}
                    </p>
                  </div>
                  <span className="text-2xl">⚠️</span>
                </div>
              </div>
              
              <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Agotados</p>
                    <p className="text-2xl font-bold text-red-600">
                      {inventoryStats.outOfStockItems}
                    </p>
                  </div>
                  <span className="text-2xl">🔴</span>
                </div>
              </div>
            </div>

            {/* Top Products by Value */}
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-4">Top 10 Productos por Valor</h3>
              <div className="space-y-2">
                {topProductsByValue.map((product, index) => (
                  <div key={product.id} className="flex items-center justify-between p-3 bg-accent/20 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <span className="text-sm font-medium text-muted-foreground">#{index + 1}</span>
                      <div>
                        <p className="font-medium text-foreground">{product.name}</p>
                        <p className="text-sm text-muted-foreground">{product.sku}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-green-600">
                        ${product.totalValue.toLocaleString()}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        ${product.price_usd} c/u
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {selectedReport === 'products' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            <h2 className="text-xl font-semibold text-foreground">Reporte de Productos</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-card border border-border rounded-lg p-4">
                <h3 className="font-semibold text-foreground mb-3">Distribución por Estado</h3>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Activos</span>
                    <span className="font-semibold text-green-600">{productStats.active}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Inactivos</span>
                    <span className="font-semibold text-red-600">{productStats.inactive}</span>
                  </div>
                </div>
              </div>
              
              <div className="bg-card border border-border rounded-lg p-4">
                <h3 className="font-semibold text-foreground mb-3">Precios</h3>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Promedio</span>
                    <span className="font-semibold text-blue-600">
                      ${productStats.averagePrice.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Valor Total</span>
                    <span className="font-semibold text-green-600">
                      ${productStats.totalValue.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="bg-card border border-border rounded-lg p-4">
                <h3 className="font-semibold text-foreground mb-3">Categorías</h3>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Electrónicos</span>
                    <span className="font-semibold text-purple-600">45%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Accesorios</span>
                    <span className="font-semibold text-orange-600">30%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Otros</span>
                    <span className="font-semibold text-gray-600">25%</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {selectedReport === 'movements' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            <h2 className="text-xl font-semibold text-foreground">Reporte de Movimientos</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Entradas</p>
                    <p className="text-2xl font-bold text-green-600">{movementStats.ins}</p>
                  </div>
                  <span className="text-2xl">📥</span>
                </div>
              </div>
              
              <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Salidas</p>
                    <p className="text-2xl font-bold text-red-600">{movementStats.outs}</p>
                  </div>
                  <span className="text-2xl">📤</span>
                </div>
              </div>
              
              <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Transferencias</p>
                    <p className="text-2xl font-bold text-blue-600">{movementStats.transfers}</p>
                  </div>
                  <span className="text-2xl">🔄</span>
                </div>
              </div>
              
              <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Ajustes</p>
                    <p className="text-2xl font-bold text-yellow-600">{movementStats.adjustments}</p>
                  </div>
                  <span className="text-2xl">📝</span>
                </div>
              </div>
            </div>

            {/* Recent Movements */}
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-4">Movimientos Recientes</h3>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {movements.slice(0, 10).map((movement) => (
                  <div key={movement.id} className="flex items-center justify-between p-3 bg-accent/20 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <span className={`text-sm px-2 py-1 rounded-full ${
                        movement.type === 'IN' ? 'bg-green-100 text-green-800' :
                        movement.type === 'OUT' ? 'bg-red-100 text-red-800' :
                        movement.type === 'TRANSFER' ? 'bg-blue-100 text-blue-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {movement.type}
                      </span>
                      <div>
                        <p className="font-medium text-foreground">{movement.reason}</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(movement.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-foreground">{movement.qty} unidades</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {selectedReport === 'performance' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            <h2 className="text-xl font-semibold text-foreground">Reporte de Rendimiento</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-card border border-border rounded-lg p-4">
                <h3 className="font-semibold text-foreground mb-4">Top Tiendas por Valor</h3>
                <div className="space-y-3">
                  {topStoresByValue.map((store, index) => (
                    <div key={store.id} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <span className="text-sm font-medium text-muted-foreground">#{index + 1}</span>
                        <div>
                          <p className="font-medium text-foreground">{store.name}</p>
                          <p className="text-sm text-muted-foreground">{store.productCount} productos</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-green-600">
                          ${store.totalValue.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="bg-card border border-border rounded-lg p-4">
                <h3 className="font-semibold text-foreground mb-4">Métricas de Eficiencia</h3>
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-muted-foreground">Rotación de Inventario</span>
                      <span className="text-sm font-medium text-foreground">85%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-green-500 h-2 rounded-full" style={{ width: '85%' }}></div>
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-muted-foreground">Precisión de Inventario</span>
                      <span className="text-sm font-medium text-foreground">92%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-blue-500 h-2 rounded-full" style={{ width: '92%' }}></div>
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-muted-foreground">Tiempo de Reposición</span>
                      <span className="text-sm font-medium text-foreground">3.2 días</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-yellow-500 h-2 rounded-full" style={{ width: '65%' }}></div>
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-muted-foreground">Eficiencia de Almacén</span>
                      <span className="text-sm font-medium text-foreground">78%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-purple-500 h-2 rounded-full" style={{ width: '78%' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  )
}

