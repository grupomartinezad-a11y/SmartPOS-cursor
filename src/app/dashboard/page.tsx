'use client'

import { useState } from 'react'
import Layout from '@/components/layout/Layout'
import AdvancedStats from '@/components/dashboard/AdvancedStats'
import InventoryAlerts from '@/components/alerts/InventoryAlerts'
import AdvancedReports from '@/components/reports/AdvancedReports'

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<'overview' | 'alerts' | 'reports'>('overview')

  const tabs = [
    { id: 'overview', name: 'Resumen', icon: '📊' },
    { id: 'alerts', name: 'Alertas', icon: '⚠️' },
    { id: 'reports', name: 'Reportes', icon: '📈' }
  ]

  return (
    <Layout>
      <div className="container mx-auto p-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">Vista general de tu negocio</p>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center space-x-1 bg-card border border-border rounded-lg p-1 mb-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-all duration-200 ${
                activeTab === tab.id
                  ? 'bg-blue-500 text-white shadow-lg'
                  : 'text-muted-foreground hover:text-foreground hover:bg-accent'
              }`}
            >
              <span>{tab.icon}</span>
              <span className="font-medium">{tab.name}</span>
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="space-y-6">
          {activeTab === 'overview' && <AdvancedStats />}
          {activeTab === 'alerts' && <InventoryAlerts />}
          {activeTab === 'reports' && <AdvancedReports />}
        </div>
      </div>
    </Layout>
  )
}


