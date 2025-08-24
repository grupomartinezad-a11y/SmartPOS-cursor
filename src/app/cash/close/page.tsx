'use client'

import { useState, useEffect } from 'react'
import Layout from '@/components/layout/Layout'

interface CashCount {
  denomination: string
  count: number
  subtotal: number
}

interface CashClosure {
  id: string
  store_id: string
  store_name: string
  user_id: string
  user_name: string
  opening_amount: number
  closing_amount: number
  expected_amount: number
  difference: number
  cash_count: CashCount[]
  notes: string
  status: 'open' | 'closed' | 'verified'
  created_at: string
  closed_at?: string
}

interface Store {
  id: string
  name: string
  address: string
}

export default function CashClosePage() {
  const [stores, setStores] = useState<Store[]>([])
  const [selectedStore, setSelectedStore] = useState('')
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [showClosureForm, setShowClosureForm] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const [closures, setClosures] = useState<CashClosure[]>([])
  const [currentClosure, setCurrentClosure] = useState<CashClosure | null>(null)
  const [cashCount, setCashCount] = useState<CashCount[]>([
    { denomination: '100', count: 0, subtotal: 0 },
    { denomination: '50', count: 0, subtotal: 0 },
    { denomination: '20', count: 0, subtotal: 0 },
    { denomination: '10', count: 0, subtotal: 0 },
    { denomination: '5', count: 0, subtotal: 0 },
    { denomination: '2', count: 0, subtotal: 0 },
    { denomination: '1', count: 0, subtotal: 0 },
    { denomination: '0.50', count: 0, subtotal: 0 },
    { denomination: '0.25', count: 0, subtotal: 0 },
    { denomination: '0.10', count: 0, subtotal: 0 },
    { denomination: '0.05', count: 0, subtotal: 0 },
    { denomination: '0.01', count: 0, subtotal: 0 }
  ])
  const [notes, setNotes] = useState('')
  const [openingAmount, setOpeningAmount] = useState(0)
  const [expectedAmount, setExpectedAmount] = useState(0)
  const [bcvRate, setBcvRate] = useState(35.50)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setFetching(true)
    try {
      // Simulate API calls
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      const mockStores: Store[] = [
        { id: 'store1', name: 'Tienda Centro', address: 'Av. Principal, Centro' },
        { id: 'store2', name: 'Tienda Norte', address: 'Calle Norte, Zona Norte' },
        { id: 'store3', name: 'Tienda Sur', address: 'Boulevard Sur, Zona Sur' }
      ]
      
      const mockClosures: CashClosure[] = [
        {
          id: '1',
          store_id: 'store1',
          store_name: 'Tienda Centro',
          user_id: 'user1',
          user_name: 'Juan Pérez',
          opening_amount: 500,
          closing_amount: 12450.75,
          expected_amount: 12450.75,
          difference: 0,
          cash_count: [
            { denomination: '100', count: 120, subtotal: 12000 },
            { denomination: '50', count: 8, subtotal: 400 },
            { denomination: '20', count: 2, subtotal: 40 },
            { denomination: '10', count: 1, subtotal: 10 },
            { denomination: '5', count: 0, subtotal: 0 },
            { denomination: '2', count: 0, subtotal: 0 },
            { denomination: '1', count: 0, subtotal: 0 },
            { denomination: '0.50', count: 1, subtotal: 0.50 },
            { denomination: '0.25', count: 1, subtotal: 0.25 },
            { denomination: '0.10', count: 0, subtotal: 0 },
            { denomination: '0.05', count: 0, subtotal: 0 },
            { denomination: '0.01', count: 0, subtotal: 0 }
          ],
          notes: 'Cierre normal del día',
          status: 'closed',
          created_at: '2024-01-15T08:00:00Z',
          closed_at: '2024-01-15T18:00:00Z'
        },
        {
          id: '2',
          store_id: 'store2',
          store_name: 'Tienda Norte',
          user_id: 'user2',
          user_name: 'María García',
          opening_amount: 300,
          closing_amount: 5670.50,
          expected_amount: 5670.50,
          difference: 0,
          cash_count: [
            { denomination: '100', count: 55, subtotal: 5500 },
            { denomination: '50', count: 3, subtotal: 150 },
            { denomination: '20', count: 1, subtotal: 20 },
            { denomination: '10', count: 0, subtotal: 0 },
            { denomination: '5', count: 0, subtotal: 0 },
            { denomination: '2', count: 0, subtotal: 0 },
            { denomination: '1', count: 0, subtotal: 0 },
            { denomination: '0.50', count: 1, subtotal: 0.50 },
            { denomination: '0.25', count: 0, subtotal: 0 },
            { denomination: '0.10', count: 0, subtotal: 0 },
            { denomination: '0.05', count: 0, subtotal: 0 },
            { denomination: '0.01', count: 0, subtotal: 0 }
          ],
          notes: 'Cierre con ventas normales',
          status: 'closed',
          created_at: '2024-01-15T08:00:00Z',
          closed_at: '2024-01-15T17:30:00Z'
        }
      ]
      
      setStores(mockStores)
      setClosures(mockClosures)
      setSelectedStore(mockStores[0]?.id || '')
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setFetching(false)
    }
  }

  const updateCashCount = (index: number, count: number) => {
    const newCashCount = [...cashCount]
    newCashCount[index].count = count
    newCashCount[index].subtotal = count * parseFloat(newCashCount[index].denomination)
    setCashCount(newCashCount)
  }

  const getTotalCount = () => {
    return cashCount.reduce((sum, item) => sum + item.subtotal, 0)
  }

  const getDifference = () => {
    return getTotalCount() - expectedAmount
  }

  const getDifferenceStatus = () => {
    const diff = getDifference()
    if (Math.abs(diff) < 0.01) return { status: 'perfect', label: 'Perfecto', color: 'green' }
    if (Math.abs(diff) < 1) return { status: 'minor', label: 'Diferencia Menor', color: 'yellow' }
    return { status: 'major', label: 'Diferencia Mayor', color: 'red' }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amount)
  }

  const formatBs = (amount: number) => {
    return new Intl.NumberFormat('es-VE', {
      style: 'currency',
      currency: 'VES',
      minimumFractionDigits: 2
    }).format(amount * bcvRate)
  }

  const handleStartClosure = () => {
    if (!selectedStore) {
      alert('Por favor selecciona una tienda')
      return
    }
    setCurrentClosure({
      id: Date.now().toString(),
      store_id: selectedStore,
      store_name: stores.find(s => s.id === selectedStore)?.name || '',
      user_id: 'current-user',
      user_name: 'Usuario Actual',
      opening_amount: openingAmount,
      closing_amount: 0,
      expected_amount: expectedAmount,
      difference: 0,
      cash_count: cashCount,
      notes: notes,
      status: 'open',
      created_at: new Date().toISOString()
    })
    setShowClosureForm(true)
  }

  const handleCompleteClosure = async () => {
    if (!currentClosure) return

    setLoading(true)
    try {
      const totalCount = getTotalCount()
      const difference = getDifference()
      
      const completedClosure: CashClosure = {
        ...currentClosure,
        closing_amount: totalCount,
        difference: difference,
        cash_count: cashCount,
        notes: notes,
        status: 'closed',
        closed_at: new Date().toISOString()
      }

      setClosures(prev => [completedClosure, ...prev])
      setShowClosureForm(false)
      setCurrentClosure(null)
      resetForm()
      
      alert('Cierre de caja completado exitosamente')
    } catch (error) {
      console.error('Error completing closure:', error)
      alert('Error al completar el cierre')
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setCashCount(cashCount.map(item => ({ ...item, count: 0, subtotal: 0 })))
    setNotes('')
    setOpeningAmount(0)
    setExpectedAmount(0)
  }

  const exportClosure = (closure: CashClosure) => {
    const data = {
      id: closure.id,
      store: closure.store_name,
      user: closure.user_name,
      opening: closure.opening_amount,
      closing: closure.closing_amount,
      expected: closure.expected_amount,
      difference: closure.difference,
      cash_count: closure.cash_count,
      notes: closure.notes,
      created: closure.created_at,
      closed: closure.closed_at
    }
    
    const csvContent = `Cierre de Caja - ${closure.store_name}\n` +
      `Fecha: ${new Date(closure.closed_at || '').toLocaleDateString()}\n` +
      `Usuario: ${closure.user_name}\n\n` +
      `Apertura: ${formatCurrency(closure.opening_amount)}\n` +
      `Cierre: ${formatCurrency(closure.closing_amount)}\n` +
      `Esperado: ${formatCurrency(closure.expected_amount)}\n` +
      `Diferencia: ${formatCurrency(closure.difference)}\n\n` +
      `Conteo de Efectivo:\n` +
      closure.cash_count.map(item => 
        `$${item.denomination}: ${item.count} x $${item.denomination} = ${formatCurrency(item.subtotal)}`
      ).join('\n') + '\n\n' +
      `Notas: ${closure.notes}`
    
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `cierre_caja_${closure.store_name}_${new Date(closure.closed_at || '').toISOString().split('T')[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const getClosureStats = () => {
    const today = new Date().toDateString()
    const todayClosures = closures.filter(c => 
      new Date(c.created_at).toDateString() === today
    )
    
    return {
      total: closures.length,
      today: todayClosures.length,
      totalAmount: closures.reduce((sum, c) => sum + c.closing_amount, 0),
      todayAmount: todayClosures.reduce((sum, c) => sum + c.closing_amount, 0)
    }
  }

  const stats = getClosureStats()

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Cierres de Caja</h1>
            <p className="text-muted-foreground">Control y gestión de cierres de caja</p>
          </div>
          
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="bg-purple-500 hover:bg-purple-600 text-white px-6 py-3 rounded-2xl font-medium transition-all duration-200 flex items-center space-x-2 shadow-lg hover:shadow-xl"
            >
              <span>📋</span>
              <span>{showHistory ? 'Ocultar' : 'Ver'} Historial</span>
            </button>
            
            <button
              onClick={handleStartClosure}
              className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-2xl font-medium transition-all duration-200 flex items-center space-x-2 shadow-lg hover:shadow-xl"
            >
              <span>💰</span>
              <span>Nuevo Cierre</span>
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-card p-6 rounded-2xl border shadow-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Cierres</p>
                <p className="text-2xl font-bold text-foreground">{stats.total}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-2xl">
                <span className="text-2xl">📊</span>
              </div>
            </div>
          </div>

          <div className="bg-card p-6 rounded-2xl border shadow-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Cierres Hoy</p>
                <p className="text-2xl font-bold text-green-500">{stats.today}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-2xl">
                <span className="text-2xl">✅</span>
              </div>
            </div>
          </div>

          <div className="bg-card p-6 rounded-2xl border shadow-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Recaudado</p>
                <p className="text-2xl font-bold text-purple-500">{formatCurrency(stats.totalAmount)}</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-2xl">
                <span className="text-2xl">💵</span>
              </div>
            </div>
          </div>

          <div className="bg-card p-6 rounded-2xl border shadow-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Hoy Recaudado</p>
                <p className="text-2xl font-bold text-orange-500">{formatCurrency(stats.todayAmount)}</p>
              </div>
              <div className="p-3 bg-orange-100 rounded-2xl">
                <span className="text-2xl">📈</span>
              </div>
            </div>
          </div>
        </div>

        {/* Store Selection */}
        <div className="bg-card p-6 rounded-2xl border shadow-md">
          <div className="flex items-center space-x-4">
            <label className="text-sm font-medium text-foreground">Tienda:</label>
            <select
              value={selectedStore}
              onChange={(e) => setSelectedStore(e.target.value)}
              className="px-4 py-2 bg-background border border-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200"
            >
              <option value="">Seleccionar tienda</option>
              {stores.map(store => (
                <option key={store.id} value={store.id}>{store.name}</option>
              ))}
            </select>
            
            <div className="text-sm text-muted-foreground">
              Tasa BCV: {bcvRate}
            </div>
          </div>
        </div>

        {/* Closure Form */}
        {showClosureForm && (
          <div className="bg-card p-6 rounded-2xl border shadow-md">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-foreground">Cierre de Caja - {currentClosure?.store_name}</h3>
              <button
                onClick={() => setShowClosureForm(false)}
                className="p-2 rounded-2xl hover:bg-accent transition-colors"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left Column - Cash Count */}
              <div>
                <h4 className="text-md font-semibold text-foreground mb-4">Conteo de Efectivo</h4>
                <div className="space-y-3">
                  {cashCount.map((item, index) => (
                    <div key={index} className="flex items-center space-x-4 p-3 bg-accent/20 rounded-2xl">
                      <div className="w-16 text-center">
                        <span className="text-lg font-bold text-foreground">${item.denomination}</span>
                      </div>
                      <div className="flex-1">
                        <input
                          type="number"
                          min="0"
                          value={item.count}
                          onChange={(e) => updateCashCount(index, parseInt(e.target.value) || 0)}
                          className="w-full px-3 py-2 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200"
                          placeholder="0"
                        />
                      </div>
                      <div className="w-24 text-right">
                        <span className="text-sm font-semibold text-green-500">
                          {formatCurrency(item.subtotal)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column - Summary */}
              <div className="space-y-6">
                <div>
                  <h4 className="text-md font-semibold text-foreground mb-4">Resumen</h4>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center p-3 bg-accent/20 rounded-2xl">
                      <span className="text-sm font-medium text-foreground">Total Contado:</span>
                      <span className="text-lg font-bold text-green-500">{formatCurrency(getTotalCount())}</span>
                    </div>
                    
                    <div className="flex justify-between items-center p-3 bg-accent/20 rounded-2xl">
                      <span className="text-sm font-medium text-foreground">Total Bs:</span>
                      <span className="text-lg font-bold text-blue-500">{formatBs(getTotalCount())}</span>
                    </div>

                    <div className="flex justify-between items-center p-3 bg-accent/20 rounded-2xl">
                      <span className="text-sm font-medium text-foreground">Esperado:</span>
                      <input
                        type="number"
                        step="0.01"
                        value={expectedAmount}
                        onChange={(e) => setExpectedAmount(parseFloat(e.target.value) || 0)}
                        className="text-lg font-bold text-foreground bg-transparent border-none outline-none text-right"
                        placeholder="0.00"
                      />
                    </div>

                    <div className={`flex justify-between items-center p-3 rounded-2xl ${
                      getDifferenceStatus().color === 'green' ? 'bg-green-100' :
                      getDifferenceStatus().color === 'yellow' ? 'bg-yellow-100' :
                      'bg-red-100'
                    }`}>
                      <span className="text-sm font-medium text-foreground">Diferencia:</span>
                      <span className={`text-lg font-bold ${
                        getDifferenceStatus().color === 'green' ? 'text-green-600' :
                        getDifferenceStatus().color === 'yellow' ? 'text-yellow-600' :
                        'text-red-600'
                      }`}>
                        {formatCurrency(getDifference())}
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-md font-semibold text-foreground mb-4">Configuración</h4>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">Monto de Apertura</label>
                      <input
                        type="number"
                        step="0.01"
                        value={openingAmount}
                        onChange={(e) => setOpeningAmount(parseFloat(e.target.value) || 0)}
                        className="w-full px-4 py-3 bg-background border border-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200"
                        placeholder="0.00"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">Notas</label>
                      <textarea
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="w-full px-4 py-3 bg-background border border-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 resize-none"
                        rows={3}
                        placeholder="Observaciones del cierre..."
                      />
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleCompleteClosure}
                  disabled={loading}
                  className="w-full bg-green-500 hover:bg-green-600 text-white py-3 rounded-2xl font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                      <span>Completando...</span>
                    </>
                  ) : (
                    <>
                      <span>✅</span>
                      <span>Completar Cierre</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* History */}
        {showHistory && (
          <div className="bg-card p-6 rounded-2xl border shadow-md">
            <h3 className="text-lg font-semibold text-foreground mb-6">Historial de Cierres</h3>
            
            {fetching ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-500 border-t-transparent mx-auto mb-4"></div>
                <p className="text-muted-foreground">Cargando historial...</p>
              </div>
            ) : (
              <div className="space-y-4">
                {closures.map((closure) => (
                  <div key={closure.id} className="p-4 bg-accent/20 rounded-2xl">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h4 className="font-semibold text-foreground">{closure.store_name}</h4>
                        <p className="text-sm text-muted-foreground">
                          {new Date(closure.closed_at || closure.created_at).toLocaleDateString()} - {closure.user_name}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          closure.status === 'closed' ? 'bg-green-100 text-green-800' :
                          closure.status === 'open' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {closure.status === 'closed' ? 'Cerrado' :
                           closure.status === 'open' ? 'Abierto' : 'Verificado'}
                        </span>
                        <button
                          onClick={() => exportClosure(closure)}
                          className="p-2 rounded-2xl hover:bg-blue-100 text-blue-500 hover:text-blue-600 transition-colors"
                          title="Exportar"
                        >
                          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                        </button>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Apertura:</span>
                        <p className="font-medium text-foreground">{formatCurrency(closure.opening_amount)}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Cierre:</span>
                        <p className="font-medium text-green-500">{formatCurrency(closure.closing_amount)}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Esperado:</span>
                        <p className="font-medium text-foreground">{formatCurrency(closure.expected_amount)}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Diferencia:</span>
                        <p className={`font-medium ${
                          Math.abs(closure.difference) < 0.01 ? 'text-green-500' :
                          Math.abs(closure.difference) < 1 ? 'text-yellow-500' : 'text-red-500'
                        }`}>
                          {formatCurrency(closure.difference)}
                        </p>
                      </div>
                    </div>
                    
                    {closure.notes && (
                      <div className="mt-3 pt-3 border-t border-border">
                        <p className="text-sm text-muted-foreground">{closure.notes}</p>
                      </div>
                    )}
                  </div>
                ))}
                
                {closures.length === 0 && (
                  <div className="text-center py-8">
                    <span className="text-4xl mb-4 block">📋</span>
                    <p className="text-muted-foreground">No hay cierres registrados</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  )
}
