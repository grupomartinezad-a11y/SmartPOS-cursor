'use client'

import { useProducts } from '@/hooks/useProducts'
import { useInventory } from '@/hooks/useInventory'
import { useStores } from '@/hooks/useStores'
import { motion } from 'framer-motion'
import { useState } from 'react'

export default function AdvancedStats() {
  const { products } = useProducts()
  const { inventoryStats, allAlerts } = useInventory()
  const { stores } = useStores()
  const [selectedPeriod, setSelectedPeriod] = useState<'7d' | '30d' | '90d'>('30d')

  // Calculate product stats from products array
  const productStats = {
    total: products.length,
    active: products.filter(p => p.active).length,
    inactive: products.filter(p => !p.active).length
  }

  // Ensure inventoryStats has default values
  const safeInventoryStats = {
    totalValue: inventoryStats?.totalValue || 0,
    lowStockItems: inventoryStats?.lowStockItems || 0,
    outOfStockItems: inventoryStats?.outOfStockItems || 0,
    totalMovements: inventoryStats?.totalMovements || 0
  }

  // Ensure allAlerts has default values
  const safeAllAlerts = allAlerts || []

  const stats = [
    {
      title: 'Productos Totales',
      value: productStats.total,
      change: '+12%',
      changeType: 'positive',
      icon: '📦',
      color: 'text-blue-500',
      bgColor: 'bg-blue-50 dark:bg-blue-900/20'
    },
    {
      title: 'Productos Activos',
      value: productStats.active,
      change: '+8%',
      changeType: 'positive',
      icon: '✅',
      color: 'text-green-500',
      bgColor: 'bg-green-50 dark:bg-green-900/20'
    },
    {
      title: 'Valor Total Inventario',
      value: `$${safeInventoryStats.totalValue.toLocaleString()}`,
      change: '+15%',
      changeType: 'positive',
      icon: '💰',
      color: 'text-yellow-500',
      bgColor: 'bg-yellow-50 dark:bg-yellow-900/20'
    },
    {
      title: 'Stock Bajo',
      value: safeInventoryStats.lowStockItems,
      change: '-5%',
      changeType: 'negative',
      icon: '⚠️',
      color: 'text-red-500',
      bgColor: 'bg-red-50 dark:bg-red-900/20'
    },
    {
      title: 'Tiendas Activas',
      value: stores.length,
      change: '+2',
      changeType: 'positive',
      icon: '🏪',
      color: 'text-purple-500',
      bgColor: 'bg-purple-50 dark:bg-purple-900/20'
    },
    {
      title: 'Movimientos (30d)',
      value: safeInventoryStats.totalMovements,
      change: '+23%',
      changeType: 'positive',
      icon: '📊',
      color: 'text-indigo-500',
      bgColor: 'bg-indigo-50 dark:bg-indigo-900/20'
    }
  ]

  const alertStats = {
    critical: safeAllAlerts.filter(alert => alert.type === 'out_of_stock').length,
    warning: safeAllAlerts.filter(alert => alert.type === 'low_stock').length,
    info: safeAllAlerts.filter(alert => alert.type === 'overstock').length
  }

  return (
    <div className="space-y-6">
      {/* Period Selector */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-foreground">Estadísticas Avanzadas</h2>
        <div className="flex items-center space-x-2">
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value as '7d' | '30d' | '90d')}
            className="px-3 py-1 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="7d">Últimos 7 días</option>
            <option value="30d">Últimos 30 días</option>
            <option value="90d">Últimos 90 días</option>
          </select>
        </div>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`${stat.bgColor} border border-border rounded-xl p-6 hover:shadow-lg transition-all duration-200`}
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`w-12 h-12 ${stat.bgColor} rounded-lg flex items-center justify-center`}>
                <span className="text-2xl">{stat.icon}</span>
              </div>
              <div className="text-right">
                <span className={`text-sm font-medium ${
                  stat.changeType === 'positive' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {stat.change}
                </span>
                <p className="text-xs text-muted-foreground">vs mes anterior</p>
              </div>
            </div>
            
            <div>
              <p className="text-sm text-muted-foreground mb-1">{stat.title}</p>
              <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Alerts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Alert Summary */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-card border border-border rounded-xl p-6"
        >
          <h3 className="text-lg font-semibold text-foreground mb-4">Alertas de Inventario</h3>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
              <div className="flex items-center space-x-3">
                <span className="text-2xl">🔴</span>
                <div>
                  <p className="font-medium text-red-800 dark:text-red-200">Críticas</p>
                  <p className="text-sm text-red-600 dark:text-red-300">Productos agotados</p>
                </div>
              </div>
              <span className="text-2xl font-bold text-red-600 dark:text-red-400">
                {alertStats.critical}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
              <div className="flex items-center space-x-3">
                <span className="text-2xl">🟡</span>
                <div>
                  <p className="font-medium text-yellow-800 dark:text-yellow-200">Advertencias</p>
                  <p className="text-sm text-yellow-600 dark:text-yellow-300">Stock bajo</p>
                </div>
              </div>
              <span className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
                {alertStats.warning}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <div className="flex items-center space-x-3">
                <span className="text-2xl">🔵</span>
                <div>
                  <p className="font-medium text-blue-800 dark:text-blue-200">Información</p>
                  <p className="text-sm text-blue-600 dark:text-blue-300">Sobrestock</p>
                </div>
              </div>
              <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                {alertStats.info}
              </span>
            </div>
          </div>
        </motion.div>

        {/* Performance Metrics */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.7 }}
          className="bg-card border border-border rounded-xl p-6"
        >
          <h3 className="text-lg font-semibold text-foreground mb-4">Métricas de Rendimiento</h3>
          
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Rotación de Inventario</span>
                <span className="text-sm font-medium text-foreground">85%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-green-500 h-2 rounded-full" style={{ width: '85%' }}></div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Precisión de Inventario</span>
                <span className="text-sm font-medium text-foreground">92%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-blue-500 h-2 rounded-full" style={{ width: '92%' }}></div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Tiempo de Reposición</span>
                <span className="text-sm font-medium text-foreground">3.2 días</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-yellow-500 h-2 rounded-full" style={{ width: '65%' }}></div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Eficiencia de Almacén</span>
                <span className="text-sm font-medium text-foreground">78%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-purple-500 h-2 rounded-full" style={{ width: '78%' }}></div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="bg-card border border-border rounded-xl p-6"
      >
        <h3 className="text-lg font-semibold text-foreground mb-4">Acciones Rápidas</h3>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button className="flex flex-col items-center space-y-2 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors">
            <span className="text-2xl">➕</span>
            <span className="text-sm font-medium text-foreground">Nuevo Producto</span>
          </button>
          
          <button className="flex flex-col items-center space-y-2 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/40 transition-colors">
            <span className="text-2xl">🔄</span>
            <span className="text-sm font-medium text-foreground">Transferir Stock</span>
          </button>
          
          <button className="flex flex-col items-center space-y-2 p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg hover:bg-yellow-100 dark:hover:bg-yellow-900/40 transition-colors">
            <span className="text-2xl">📊</span>
            <span className="text-sm font-medium text-foreground">Generar Reporte</span>
          </button>
          
          <button className="flex flex-col items-center space-y-2 p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg hover:bg-purple-100 dark:hover:bg-purple-900/40 transition-colors">
            <span className="text-2xl">⚙️</span>
            <span className="text-sm font-medium text-foreground">Configuración</span>
          </button>
        </div>
      </motion.div>
    </div>
  )
}
