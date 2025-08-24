'use client'

import { useInventory } from '@/hooks/useInventory'
import { useProducts } from '@/hooks/useProducts'
import { useStores } from '@/hooks/useStores'
import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect } from 'react'

export default function InventoryAlerts() {
  const { inventoryAlerts } = useInventory()
  const { products } = useProducts()
  const { stores } = useStores()
  const [showAll, setShowAll] = useState(false)
  const [dismissedAlerts, setDismissedAlerts] = useState<Set<string>>(new Set())

  // Get product name by ID
  const getProductName = (productId: string) => {
    return products.find(p => p.id === productId)?.name || 'Producto desconocido'
  }

  // Get store name by ID
  const getStoreName = (storeId: string) => {
    return stores.find(s => s.id === storeId)?.name || 'Tienda desconocida'
  }

  // Filter alerts based on showAll setting
  const visibleAlerts = showAll 
    ? inventoryAlerts.filter(alert => !dismissedAlerts.has(alert.productId + alert.storeId))
    : inventoryAlerts
        .filter(alert => !dismissedAlerts.has(alert.productId + alert.storeId))
        .slice(0, 5)

  // Dismiss alert
  const dismissAlert = (alert: any) => {
    setDismissedAlerts(prev => new Set(prev).add(alert.productId + alert.storeId))
  }

  // Get alert icon and color
  const getAlertStyle = (type: string) => {
    switch (type) {
      case 'out_of_stock':
        return {
          icon: '🔴',
          bgColor: 'bg-red-50 dark:bg-red-900/20',
          borderColor: 'border-red-200 dark:border-red-800',
          textColor: 'text-red-800 dark:text-red-200',
          priority: 'Alta'
        }
      case 'low_stock':
        return {
          icon: '🟡',
          bgColor: 'bg-yellow-50 dark:bg-yellow-900/20',
          borderColor: 'border-yellow-200 dark:border-yellow-800',
          textColor: 'text-yellow-800 dark:text-yellow-200',
          priority: 'Media'
        }
      case 'overstock':
        return {
          icon: '🔵',
          bgColor: 'bg-blue-50 dark:bg-blue-900/20',
          borderColor: 'border-blue-200 dark:border-blue-800',
          textColor: 'text-blue-800 dark:text-blue-200',
          priority: 'Baja'
        }
      default:
        return {
          icon: '⚪',
          bgColor: 'bg-gray-50 dark:bg-gray-900/20',
          borderColor: 'border-gray-200 dark:border-gray-800',
          textColor: 'text-gray-800 dark:text-gray-200',
          priority: 'Info'
        }
    }
  }

  if (visibleAlerts.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card border border-border rounded-xl p-6"
      >
        <div className="text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">✅</span>
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-2">¡Todo en orden!</h3>
          <p className="text-muted-foreground">No hay alertas de inventario pendientes</p>
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card border border-border rounded-xl p-6"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <h3 className="text-lg font-semibold text-foreground">Alertas de Inventario</h3>
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
            {visibleAlerts.length}
          </span>
        </div>
        
        {inventoryAlerts.length > 5 && (
          <button
            onClick={() => setShowAll(!showAll)}
            className="text-sm text-blue-500 hover:text-blue-600 transition-colors"
          >
            {showAll ? 'Mostrar menos' : `Ver todas (${inventoryAlerts.length})`}
          </button>
        )}
      </div>

      <div className="space-y-3">
        <AnimatePresence>
          {visibleAlerts.map((alert, index) => {
            const style = getAlertStyle(alert.type)
            
            return (
              <motion.div
                key={alert.productId + alert.storeId}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ delay: index * 0.1 }}
                className={`${style.bgColor} ${style.borderColor} border rounded-lg p-4 relative`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3">
                    <span className="text-xl">{style.icon}</span>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <h4 className="font-medium text-foreground">
                          {getProductName(alert.productId)}
                        </h4>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${style.bgColor} ${style.textColor}`}>
                          {style.priority}
                        </span>
                      </div>
                      <p className={`text-sm ${style.textColor}`}>
                        {alert.message}
                      </p>
                      <div className="flex items-center space-x-4 mt-2 text-xs text-muted-foreground">
                        <span>Stock actual: {alert.currentQty}</span>
                        <span>Mínimo: {alert.minQty}</span>
                        <span>Tienda: {getStoreName(alert.storeId)}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => dismissAlert(alert)}
                      className="p-1 text-muted-foreground hover:text-foreground transition-colors"
                      title="Descartar alerta"
                    >
                      ✕
                    </button>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="flex items-center space-x-2 mt-3 pt-3 border-t border-current border-opacity-20">
                  {alert.type === 'out_of_stock' && (
                    <>
                      <button className="px-3 py-1 bg-red-500 hover:bg-red-600 text-white text-xs rounded transition-colors">
                        Reabastecer
                      </button>
                      <button className="px-3 py-1 bg-gray-500 hover:bg-gray-600 text-white text-xs rounded transition-colors">
                        Transferir
                      </button>
                    </>
                  )}
                  
                  {alert.type === 'low_stock' && (
                    <>
                      <button className="px-3 py-1 bg-yellow-500 hover:bg-yellow-600 text-white text-xs rounded transition-colors">
                        Revisar
                      </button>
                      <button className="px-3 py-1 bg-gray-500 hover:bg-gray-600 text-white text-xs rounded transition-colors">
                        Notificar
                      </button>
                    </>
                  )}
                  
                  {alert.type === 'overstock' && (
                    <>
                      <button className="px-3 py-1 bg-blue-500 hover:bg-blue-600 text-white text-xs rounded transition-colors">
                        Transferir
                      </button>
                      <button className="px-3 py-1 bg-gray-500 hover:bg-gray-600 text-white text-xs rounded transition-colors">
                        Ajustar
                      </button>
                    </>
                  )}
                </div>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>

      {/* Summary */}
      <div className="mt-4 pt-4 border-t border-border">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-2xl font-bold text-red-500">
              {inventoryAlerts.filter(a => a.type === 'out_of_stock').length}
            </p>
            <p className="text-xs text-muted-foreground">Críticas</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-yellow-500">
              {inventoryAlerts.filter(a => a.type === 'low_stock').length}
            </p>
            <p className="text-xs text-muted-foreground">Advertencias</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-blue-500">
              {inventoryAlerts.filter(a => a.type === 'overstock').length}
            </p>
            <p className="text-xs text-muted-foreground">Información</p>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

