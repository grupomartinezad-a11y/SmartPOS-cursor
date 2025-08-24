'use client'

import { useStores } from '@/hooks/useStores'
import { useCompany } from '@/hooks/useCompany'
import { motion } from 'framer-motion'

export default function StoreStats() {
  const { stores, loading } = useStores()
  const { company } = useCompany()

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-card border border-border rounded-lg p-6">
            <div className="animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-8 bg-gray-200 rounded w-1/2"></div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  const stats = [
    {
      title: 'Total de Tiendas',
      value: stores.length,
      icon: '🏪',
      color: 'text-blue-500'
    },
    {
      title: 'Tiendas Activas',
      value: stores.length, // All stores are active by default
      icon: '✅',
      color: 'text-green-500'
    },
    {
      title: 'Empresa',
      value: company?.name || 'N/A',
      icon: '🏢',
      color: 'text-purple-500'
    }
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      {stats.map((stat, index) => (
        <motion.div
          key={stat.title}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          className="bg-card border border-border rounded-lg p-6 hover:shadow-md transition-all duration-200"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">{stat.title}</p>
              <p className={`text-2xl font-bold ${stat.color}`}>
                {typeof stat.value === 'number' ? stat.value.toLocaleString() : stat.value}
              </p>
            </div>
            <div className="text-3xl">{stat.icon}</div>
          </div>
        </motion.div>
      ))}
    </div>
  )
}

