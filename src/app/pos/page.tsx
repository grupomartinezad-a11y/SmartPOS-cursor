'use client'

import { useState, useEffect } from 'react'
import Layout from '@/components/layout/Layout'
import { useProducts } from '@/hooks/useProducts'
import { useInventory } from '@/hooks/useInventory'
import { useCompany } from '@/hooks/useCompany'
import { useStores } from '@/hooks/useStores'
import { Product } from '@/types/database'

interface CartItem {
  product: Product
  qty: number
  discount: number
  subtotal: number
  customPrice?: number
}

interface PaymentMethod {
  id: string
  name: string
  icon: string
  type: 'cash' | 'card' | 'transfer'
  enabled: boolean
}

export default function PosPage() {
  const { products, loading: productsLoading } = useProducts()
  const { processSale: processInventorySale } = useInventory()
  const { company } = useCompany()
  const { stores } = useStores()
  const [searchTerm, setSearchTerm] = useState('')
  const [cart, setCart] = useState<CartItem[]>([])
  const [bcvRate, setBcvRate] = useState(36.58)
  const [loading, setLoading] = useState(false)
  const [searchFocused, setSearchFocused] = useState(false)
  const [selectedPayment, setSelectedPayment] = useState<PaymentMethod | null>(null)
  const [paymentAmount, setPaymentAmount] = useState(0)
  const [changeAmount, setChangeAmount] = useState(0)
  const [filterCategory, setFilterCategory] = useState('all')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list')
  const [bcvLoading, setBcvLoading] = useState(false)
  const [bcvEditing, setBcvEditing] = useState(false)
  const [selectedStore, setSelectedStore] = useState<string>('')
  const [saleSuccess, setSaleSuccess] = useState(false)
  const [saleError, setSaleError] = useState<string | null>(null)

  const paymentMethods: PaymentMethod[] = [
    { id: 'cash', name: 'Efectivo', icon: '💵', type: 'cash', enabled: true },
    { id: 'card', name: 'Tarjeta', icon: '💳', type: 'card', enabled: true },
    { id: 'transfer', name: 'Transf.', icon: '📱', type: 'transfer', enabled: true }
  ]

  useEffect(() => {
    // Fetch BCV rate
    fetchBcvRate()
    
    // Set default store if available
    if (stores.length > 0 && !selectedStore) {
      setSelectedStore(stores[0].id)
    }
  }, [stores, selectedStore])

  const fetchBcvRate = async () => {
    setBcvLoading(true)
    try {
      // Simulate API call to BCV
      await new Promise(resolve => setTimeout(resolve, 1000))
      // In real app, this would be: const response = await fetch('https://api.bcv.org.ve/api/exchange')
      setBcvRate(36.58) // Mock rate
    } catch (error) {
      console.error('Error fetching BCV rate:', error)
    } finally {
      setBcvLoading(false)
    }
  }

  const formatUsd = (amount: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amount)
  }

  const formatBs = (amount: number): string => {
    return new Intl.NumberFormat('es-VE', {
      style: 'currency',
      currency: 'VES',
      minimumFractionDigits: 2
    }).format(amount * bcvRate)
  }

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.sku.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesSearch && product.active
  })

  const addToCart = (product: Product) => {
    // Check if we have a store selected
    if (!selectedStore) {
      alert('Por favor selecciona una tienda antes de agregar productos')
      return
    }

    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.product.id === product.id)
      
      if (existingItem) {
        return prevCart.map(item =>
          item.product.id === product.id
            ? { ...item, qty: item.qty + 1, subtotal: (item.qty + 1) * (item.customPrice || item.product.price_usd) - item.discount }
            : item
        )
      } else {
        return [...prevCart, {
          product,
          qty: 1,
          discount: 0,
          subtotal: item.customPrice || item.product.price_usd
        }]
      }
    })
  }

  const updateCartItemQuantity = (productId: string, newQty: number) => {
    if (newQty <= 0) {
      removeFromCart(productId)
      return
    }

    setCart(prevCart => prevCart.map(item =>
      item.product.id === productId
        ? { ...item, qty: newQty, subtotal: newQty * (item.customPrice || item.product.price_usd) - item.discount }
        : item
    ))
  }

  const updateCartItemPrice = (productId: string, newPrice: number) => {
    setCart(prevCart => prevCart.map(item =>
      item.product.id === productId
        ? { ...item, customPrice: newPrice, subtotal: item.qty * newPrice - item.discount }
        : item
    ))
  }

  const updateCartItemDiscount = (productId: string, newDiscount: number) => {
    setCart(prevCart => prevCart.map(item =>
      item.product.id === productId
        ? { ...item, discount: newDiscount, subtotal: item.qty * (item.customPrice || item.product.price_usd) - newDiscount }
        : item
    ))
  }

  const removeFromCart = (productId: string) => {
    setCart(prevCart => prevCart.filter(item => item.product.id !== productId))
  }

  const clearCart = () => {
    setCart([])
    setSelectedPayment(null)
    setPaymentAmount(0)
    setChangeAmount(0)
  }

  const calculateTotals = () => {
    const subtotal = cart.reduce((sum, item) => sum + item.subtotal, 0)
    const total = subtotal
    return { subtotal, total }
  }

  const handlePaymentMethodSelect = (method: PaymentMethod) => {
    setSelectedPayment(method)
    if (method.type === 'cash') {
      setPaymentAmount(calculateTotals().total)
    } else {
      setPaymentAmount(0)
    }
  }

  const calculateChange = () => {
    if (!selectedPayment || selectedPayment.type !== 'cash') return 0
    return paymentAmount - calculateTotals().total
  }

  const processSale = async () => {
    if (!selectedStore) {
      setSaleError('Debes seleccionar una tienda')
      return
    }

    if (cart.length === 0) {
      setSaleError('El carrito está vacío')
      return
    }

    if (!selectedPayment) {
      setSaleError('Debes seleccionar un método de pago')
      return
    }

    if (selectedPayment.type === 'cash' && paymentAmount < calculateTotals().total) {
      setSaleError('El monto pagado es insuficiente')
      return
    }

    try {
      setLoading(true)
      setSaleError(null)

      // Prepare sale items for inventory update
      const saleItems = cart.map(item => ({
        productId: item.product.id,
        quantity: item.qty
      }))

      // Process sale and update inventory
      await processSale(selectedStore, saleItems)

      // Show success message
      setSaleSuccess(true)
      
      // Clear cart and reset form
      clearCart()
      
      // Hide success message after 3 seconds
      setTimeout(() => {
        setSaleSuccess(false)
      }, 3000)

    } catch (error) {
      console.error('Error processing sale:', error)
      setSaleError(error instanceof Error ? error.message : 'Error al procesar la venta')
      
      // Hide error message after 5 seconds
      setTimeout(() => {
        setSaleError(null)
      }, 5000)
    } finally {
      setLoading(false)
    }
  }

  const { subtotal, total } = calculateTotals()
  const change = calculateChange()

  return (
    <Layout>
      <div className="min-h-screen bg-background">
        {/* Store Selection */}
        <div className="bg-card border-b border-border p-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-foreground">Punto de Venta</h1>
            <div className="flex items-center space-x-4">
              <select
                value={selectedStore}
                onChange={(e) => setSelectedStore(e.target.value)}
                className="px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Seleccionar Tienda</option>
                {stores.map(store => (
                  <option key={store.id} value={store.id}>{store.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Success/Error Messages */}
        {saleSuccess && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 mx-4 mt-4 rounded-lg">
            ✅ Venta procesada exitosamente. El inventario ha sido actualizado.
          </div>
        )}

        {saleError && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 mx-4 mt-4 rounded-lg">
            ❌ {saleError}
          </div>
        )}

        <div className="flex flex-col lg:flex-row h-[calc(100vh-120px)]">
          {/* Product List Section */}
          <div className="flex-1 lg:w-1/2 p-4 border-b lg:border-b-0 lg:border-r border-border">
            <div className="space-y-4">
              {/* Search Bar */}
              <div className="relative">
                <input
                  type="text"
                  placeholder="Buscar productos por nombre o SKU..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setSearchFocused(false)}
                  className="w-full px-4 py-3 text-lg bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                />
                <span className="absolute right-4 top-1/2 transform -translate-y-1/2 text-muted-foreground">
                  🔍
                </span>
              </div>

              {/* View Mode Toggle */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-2 rounded-lg transition-colors ${
                      viewMode === 'list' ? 'bg-blue-500 text-white' : 'bg-accent text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    📋 Lista
                  </button>
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-2 rounded-lg transition-colors ${
                      viewMode === 'grid' ? 'bg-blue-500 text-white' : 'bg-accent text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    🗂️ Grid
                  </button>
                </div>
                <span className="text-sm text-muted-foreground">
                  {filteredProducts.length} productos
                </span>
              </div>

              {/* Products List/Grid */}
              <div className="overflow-y-auto h-[calc(100vh-300px)]">
                {viewMode === 'list' ? (
                  <div className="space-y-2">
                    {filteredProducts.map((product) => (
                      <div
                        key={product.id}
                        onClick={() => addToCart(product)}
                        className="flex items-center justify-between p-3 bg-card border border-border rounded-lg hover:bg-accent/20 cursor-pointer transition-colors"
                      >
                        <div className="flex-1">
                          <h3 className="font-medium text-foreground">{product.name}</h3>
                          <p className="text-sm text-muted-foreground">SKU: {product.sku}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-green-500">{formatUsd(product.price_usd)}</p>
                          <button className="mt-1 px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 transition-colors">
                            Agregar
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {filteredProducts.map((product) => (
                      <div
                        key={product.id}
                        onClick={() => addToCart(product)}
                        className="p-3 bg-card border border-border rounded-lg hover:bg-accent/20 cursor-pointer transition-colors text-center"
                      >
                        <h3 className="font-medium text-foreground text-sm mb-2">{product.name}</h3>
                        <p className="text-xs text-muted-foreground mb-2">SKU: {product.sku}</p>
                        <p className="font-bold text-green-500 mb-2">{formatUsd(product.price_usd)}</p>
                        <button className="w-full px-2 py-1 bg-blue-500 text-white rounded text-xs hover:bg-blue-600 transition-colors">
                          Agregar
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Cart Section */}
          <div className="flex-1 lg:w-1/4 p-4 border-b lg:border-b-0 lg:border-r border-border">
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-foreground">Carrito</h2>
              
              <div className="overflow-y-auto max-h-[calc(100vh-12rem)] space-y-2">
                {cart.map((item) => (
                  <div key={item.product.id} className="bg-card border border-border rounded-lg p-3">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-medium text-foreground text-sm">{item.product.name}</h3>
                      <button
                        onClick={() => removeFromCart(item.product.id)}
                        className="text-red-500 hover:text-red-700"
                      >
                        🗑️
                      </button>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Cantidad:</span>
                        <span className="text-sm font-bold bg-accent px-2 py-0.5 rounded-lg">{item.qty}</span>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Precio:</span>
                        <input
                          type="number"
                          step="0.01"
                          value={item.customPrice || item.product.price_usd}
                          onChange={(e) => updateCartItemPrice(item.product.id, parseFloat(e.target.value) || 0)}
                          className="text-sm font-bold bg-blue-50 dark:bg-blue-900/20 px-2 py-1 rounded-lg border border-blue-200 dark:border-blue-700 text-blue-600 dark:text-blue-400 w-20 text-right"
                        />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Subtotal:</span>
                        <span className="text-sm font-bold text-green-500">{formatUsd(item.subtotal)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {cart.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <span className="text-4xl mb-2 block">🛒</span>
                  <p>El carrito está vacío</p>
                </div>
              )}
            </div>
          </div>

          {/* Payment Section */}
          <div className="flex-1 lg:w-1/4 p-4">
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-foreground">Pago</h2>
              
              {/* BCV Rate */}
              <div className="bg-card border border-border rounded-lg p-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Tasa BCV:</span>
                  {bcvEditing ? (
                    <div className="flex items-center space-x-2">
                      <input
                        type="number"
                        step="0.01"
                        value={bcvRate}
                        onChange={(e) => setBcvRate(parseFloat(e.target.value) || 0)}
                        className="text-sm font-bold bg-blue-50 dark:bg-blue-900/20 px-2 py-1 rounded-lg border border-blue-200 dark:border-blue-700 text-blue-600 dark:text-blue-400 w-20 text-right"
                      />
                      <button
                        onClick={() => setBcvEditing(false)}
                        className="text-sm text-green-500 hover:text-green-700"
                      >
                        ✅
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-bold">{bcvRate}</span>
                      <button
                        onClick={() => setBcvEditing(true)}
                        className="text-sm text-blue-500 hover:text-blue-700"
                      >
                        ✏️
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Payment Methods */}
              <div className="space-y-2">
                <h3 className="font-medium text-foreground">Método de Pago:</h3>
                {paymentMethods.map((method) => (
                  <button
                    key={method.id}
                    onClick={() => handlePaymentMethodSelect(method)}
                    className={`w-full p-3 border rounded-lg transition-colors flex items-center space-x-3 ${
                      selectedPayment?.id === method.id
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                        : 'border-border hover:bg-accent/20'
                    }`}
                  >
                    <span className="text-xl">{method.icon}</span>
                    <span className="font-medium">{method.name}</span>
                  </button>
                ))}
              </div>

              {/* Payment Amount (for cash) */}
              {selectedPayment?.type === 'cash' && (
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-foreground">
                    Monto Pagado:
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              )}

              {/* Summary */}
              <div className="bg-card border border-border rounded-lg p-4 space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal:</span>
                  <span className="font-medium">{formatUsd(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total USD:</span>
                  <span className="font-bold text-lg">{formatUsd(total)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Bs:</span>
                  <span className="font-bold text-lg">{formatBs(total)}</span>
                </div>
                
                {selectedPayment?.type === 'cash' && change !== 0 && (
                  <div className="flex justify-between pt-2 border-t border-border">
                    <span className="text-muted-foreground">Cambio:</span>
                    <span className={`font-bold ${change > 0 ? 'text-green-500' : 'text-red-500'}`}>
                      {formatUsd(Math.abs(change))}
                    </span>
                  </div>
                )}
              </div>

              {/* Complete Sale Button */}
              <button
                onClick={processSale}
                disabled={loading || cart.length === 0 || !selectedPayment || !selectedStore}
                className="w-full bg-green-500 hover:bg-green-600 disabled:opacity-50 text-white py-4 rounded-xl font-bold text-lg transition-colors flex items-center justify-center space-x-2"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                    <span>Procesando...</span>
                  </>
                ) : (
                  <>
                    <span>💳</span>
                    <span>Completar Venta</span>
                  </>
                )}
              </button>

              {/* Clear Cart Button */}
              <button
                onClick={clearCart}
                disabled={cart.length === 0}
                className="w-full bg-gray-500 hover:bg-gray-600 disabled:opacity-50 text-white py-2 rounded-lg transition-colors"
              >
                Limpiar Carrito
              </button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}


