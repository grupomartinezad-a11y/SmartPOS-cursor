'use client'

import { useState, useEffect } from 'react'
import Layout from '@/components/layout/Layout'

interface KPI {
  title: string
  value: string
  change: number
  changeType: 'increase' | 'decrease' | 'neutral'
  icon: string
  color: string
  trend: 'up' | 'down' | 'stable'
}

interface TopProduct {
  name: string
  sales: number
  revenue: number
  growth: number
  category: string
}

interface StoreSales {
  name: string
  sales: number
  revenue: number
  growth: number
  transactions: number
}

interface SalesData {
  date: string
  sales: number
  revenue: number
  transactions: number
}

export default function ReportsPage() {
  const [bcvRate, setBcvRate] = useState(35.50)
  const [loading, setLoading] = useState(true)
  const [period, setPeriod] = useState('today')
  const [kpis, setKpis] = useState<KPI[]>([])
  const [topProducts, setTopProducts] = useState<TopProduct[]>([])
  const [storeSales, setStoreSales] = useState<StoreSales[]>([])
  const [salesData, setSalesData] = useState<SalesData[]>([])
  const [selectedMetric, setSelectedMetric] = useState<'revenue' | 'sales' | 'transactions'>('revenue')
  const [exportFormat, setExportFormat] = useState<'csv' | 'pdf'>('csv')

  useEffect(() => {
    fetchReportData()
  }, [period])

  const fetchReportData = async () => {
    setLoading(true)
    try {
      // Simulate API calls with mock data
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // Mock KPI data
      const mockKpis: KPI[] = [
        {
          title: 'Ventas Hoy',
          value: '$12,450.75',
          change: 12.5,
          changeType: 'increase',
          icon: '💰',
          color: 'text-green-500',
          trend: 'up'
        },
        {
          title: 'Ticket Promedio',
          value: '$36.27',
          change: -2.1,
          changeType: 'decrease',
          icon: '🛒',
          color: 'text-blue-500',
          trend: 'down'
        },
        {
          title: 'Transacciones',
          value: '343',
          change: 8.3,
          changeType: 'increase',
          icon: '📊',
          color: 'text-purple-500',
          trend: 'up'
        },
        {
          title: 'Productos Vendidos',
          value: '1,247',
          change: 15.2,
          changeType: 'increase',
          icon: '📦',
          color: 'text-orange-500',
          trend: 'up'
        }
      ]
      
      setKpis(mockKpis)

      // Mock top products
      const mockTopProducts: TopProduct[] = [
        { name: 'Laptop HP Pavilion', sales: 89, revenue: 12450, growth: 23.5, category: 'Electrónicos' },
        { name: 'Mouse Inalámbrico Logitech', sales: 156, revenue: 2340, growth: 12.8, category: 'Accesorios' },
        { name: 'Teclado Mecánico RGB', sales: 67, revenue: 4020, growth: -5.2, category: 'Accesorios' },
        { name: 'Monitor 24" Samsung', sales: 34, revenue: 6800, growth: 45.1, category: 'Electrónicos' },
        { name: 'Auriculares Gaming', sales: 123, revenue: 3690, growth: 18.7, category: 'Accesorios' }
      ]
      
      setTopProducts(mockTopProducts)

      // Mock store sales
      const mockStoreSales: StoreSales[] = [
        { name: 'Tienda Centro', sales: 156, revenue: 5670, growth: 22.3, transactions: 89 },
        { name: 'Tienda Norte', sales: 98, revenue: 3450, growth: 8.7, transactions: 67 },
        { name: 'Tienda Sur', sales: 89, revenue: 3320, growth: -3.2, transactions: 54 }
      ]
      
      setStoreSales(mockStoreSales)

      // Mock sales data for chart
      const mockSalesData: SalesData[] = [
        { date: '00:00', sales: 12, revenue: 450, transactions: 8 },
        { date: '04:00', sales: 8, revenue: 320, transactions: 5 },
        { date: '08:00', sales: 25, revenue: 890, transactions: 18 },
        { date: '12:00', sales: 45, revenue: 1560, transactions: 32 },
        { date: '16:00', sales: 38, revenue: 1340, transactions: 28 },
        { date: '20:00', sales: 22, revenue: 780, transactions: 15 }
      ]
      
      setSalesData(mockSalesData)
    } catch (error) {
      console.error('Error fetching report data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getPeriodLabel = () => {
    switch (period) {
      case 'today': return 'Hoy'
      case 'week': return 'Esta Semana'
      case 'month': return 'Este Mes'
      case 'quarter': return 'Este Trimestre'
      default: return 'Hoy'
    }
  }

  const getMetricLabel = () => {
    switch (selectedMetric) {
      case 'revenue': return 'Ingresos'
      case 'sales': return 'Ventas'
      case 'transactions': return 'Transacciones'
      default: return 'Ingresos'
    }
  }

  const getMetricValue = (data: SalesData) => {
    switch (selectedMetric) {
      case 'revenue': return data.revenue
      case 'sales': return data.sales
      case 'transactions': return data.transactions
      default: return data.revenue
    }
  }

  const getMaxValue = () => {
    return Math.max(...salesData.map(getMetricValue))
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(amount)
  }

  const formatBs = (amount: number) => {
    return new Intl.NumberFormat('es-VE', {
      style: 'currency',
      currency: 'VES',
      minimumFractionDigits: 0
    }).format(amount * bcvRate)
  }

  const exportReport = () => {
    const data = {
      period: getPeriodLabel(),
      kpis: kpis,
      topProducts: topProducts,
      storeSales: storeSales,
      salesData: salesData
    }
    
    if (exportFormat === 'csv') {
      // Simulate CSV export
      const csvContent = `Periodo,${getPeriodLabel()}\n` +
        `Fecha Exportacion,${new Date().toLocaleString()}\n\n` +
        `KPIs\n` +
        kpis.map(kpi => `${kpi.title},${kpi.value},${kpi.change}%`).join('\n') + '\n\n' +
        `Top Productos\n` +
        topProducts.map(p => `${p.name},${p.sales},${formatCurrency(p.revenue)}`).join('\n')
      
      const blob = new Blob([csvContent], { type: 'text/csv' })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `reporte_${period}_${new Date().toISOString().split('T')[0]}.csv`
      a.click()
      window.URL.revokeObjectURL(url)
    } else {
      // Simulate PDF export
      alert('Exportación PDF simulada')
    }
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Reportes</h1>
            <p className="text-muted-foreground">Análisis y estadísticas de tu negocio</p>
          </div>
          
          <div className="flex items-center space-x-3">
            {/* Export Options */}
            <select
              value={exportFormat}
              onChange={(e) => setExportFormat(e.target.value as 'csv' | 'pdf')}
              className="px-4 py-2 bg-background border border-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200"
            >
              <option value="csv">CSV</option>
              <option value="pdf">PDF</option>
            </select>
            
            <button
              onClick={exportReport}
              className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-2xl font-medium transition-all duration-200 flex items-center space-x-2 shadow-lg hover:shadow-xl"
            >
              <span>📊</span>
              <span>Exportar</span>
            </button>
          </div>
        </div>

        {/* Period Selector */}
        <div className="flex items-center justify-center">
          <div className="flex items-center space-x-2 bg-card border border-border rounded-2xl p-1">
            {[
              { value: 'today', label: 'Hoy' },
              { value: 'week', label: 'Semana' },
              { value: 'month', label: 'Mes' },
              { value: 'quarter', label: 'Trimestre' }
            ].map((p) => (
              <button
                key={p.value}
                onClick={() => setPeriod(p.value)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                  period === p.value
                    ? 'bg-blue-500 text-white shadow-lg'
                    : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {kpis.map((kpi, index) => (
            <div key={index} className="bg-card p-6 rounded-2xl border shadow-md hover:shadow-lg transition-all duration-200">
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-2xl bg-${kpi.color.replace('text-', '')}/10`}>
                  <span className="text-2xl">{kpi.icon}</span>
                </div>
                <div className={`flex items-center space-x-1 text-sm ${
                  kpi.changeType === 'increase' ? 'text-green-500' : 
                  kpi.changeType === 'decrease' ? 'text-red-500' : 
                  'text-muted-foreground'
                }`}>
                  <span className={kpi.trend === 'up' ? 'text-green-500' : kpi.trend === 'down' ? 'text-red-500' : 'text-muted-foreground'}>
                    {kpi.trend === 'up' ? '↗' : kpi.trend === 'down' ? '↘' : '→'}
                  </span>
                  <span>{Math.abs(kpi.change)}%</span>
                </div>
              </div>
              <h3 className="text-2xl font-bold text-foreground mb-1">{kpi.value}</h3>
              <p className="text-sm text-muted-foreground">{kpi.title}</p>
            </div>
          ))}
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Sales Chart */}
          <div className="bg-card p-6 rounded-2xl border shadow-md">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-foreground">Ventas por Hora</h3>
              <select
                value={selectedMetric}
                onChange={(e) => setSelectedMetric(e.target.value as 'revenue' | 'sales' | 'transactions')}
                className="px-3 py-1 bg-background border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="revenue">Ingresos</option>
                <option value="sales">Ventas</option>
                <option value="transactions">Transacciones</option>
              </select>
            </div>
            
            {loading ? (
              <div className="h-64 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-500 border-t-transparent"></div>
              </div>
            ) : (
              <div className="space-y-4">
                {salesData.map((data, index) => {
                  const value = getMetricValue(data)
                  const maxValue = getMaxValue()
                  const percentage = maxValue > 0 ? (value / maxValue) * 100 : 0
                  
                  return (
                    <div key={index} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium text-foreground">{data.date}</span>
                        <span className="text-sm text-muted-foreground">
                          {selectedMetric === 'revenue' ? formatCurrency(value) :
                           selectedMetric === 'sales' ? value.toString() :
                           value.toString()}
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                        <div
                          className="bg-blue-500 h-3 rounded-full transition-all duration-500"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Store Performance */}
          <div className="bg-card p-6 rounded-2xl border shadow-md">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-foreground">Rendimiento por Tienda</h3>
              <span className="text-sm text-muted-foreground">💰 Ingresos</span>
            </div>
            
            {loading ? (
              <div className="h-64 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-500 border-t-transparent"></div>
              </div>
            ) : (
              <div className="space-y-6">
                {storeSales.map((store, index) => {
                  const maxRevenue = Math.max(...storeSales.map(s => s.revenue))
                  const percentage = maxRevenue > 0 ? (store.revenue / maxRevenue) * 100 : 0
                  
                  return (
                    <div key={index}>
                      <div className="flex justify-between items-center mb-2">
                        <h4 className="text-sm font-medium text-foreground">{store.name}</h4>
                        <div className="flex items-center space-x-2">
                          <span className="text-sm font-semibold text-green-500">
                            {formatCurrency(store.revenue)}
                          </span>
                          <span className={`text-xs ${
                            store.growth > 0 ? 'text-green-500' : store.growth < 0 ? 'text-red-500' : 'text-muted-foreground'
                          }`}>
                            {store.growth > 0 ? '+' : ''}{store.growth}%
                          </span>
                        </div>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div
                          className="bg-green-500 h-2 rounded-full transition-all duration-500"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <div className="flex justify-between items-center mt-1">
                        <span className="text-xs text-muted-foreground">
                          {store.transactions} transacciones
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {store.sales} productos
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {/* Top Products */}
        <div className="bg-card p-6 rounded-2xl border shadow-md">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-foreground">Top Productos</h3>
            <span className="text-sm text-muted-foreground">📈 Rendimiento</span>
          </div>
          
          {loading ? (
            <div className="h-64 flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-500 border-t-transparent"></div>
            </div>
          ) : (
            <div className="space-y-4">
              {topProducts.map((product, index) => (
                <div key={index} className="flex items-center space-x-4 p-4 bg-accent/20 rounded-2xl">
                  <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-foreground">{product.name}</h4>
                    <p className="text-sm text-muted-foreground">{product.category}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-green-500">
                      {formatCurrency(product.revenue)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {product.sales} vendidos
                    </p>
                  </div>
                  <div className="text-right">
                    <span className={`text-sm font-medium ${
                      product.growth > 0 ? 'text-green-500' : product.growth < 0 ? 'text-red-500' : 'text-muted-foreground'
                    }`}>
                      {product.growth > 0 ? '+' : ''}{product.growth}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Summary Card */}
        <div className="bg-card p-6 rounded-2xl border shadow-md">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-foreground">Resumen {getPeriodLabel()}</h3>
            <div className="text-sm text-muted-foreground">
              Tasa BCV: {bcvRate}
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <p className="text-2xl font-bold text-foreground">{formatCurrency(12450.75)}</p>
              <p className="text-sm text-muted-foreground">Total USD</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-foreground">{formatBs(12450.75)}</p>
              <p className="text-sm text-muted-foreground">Total Bs</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-foreground">343</p>
              <p className="text-sm text-muted-foreground">Transacciones</p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}
