'use client'

import { useState, useEffect } from 'react'
import { useProducts } from '@/hooks/useProducts'
import { useStores } from '@/hooks/useStores'
import { Product, StoreQuantity } from '@/types/database'
import { motion, AnimatePresence } from 'framer-motion'
import ProductInventory from './ProductInventory'

interface ProductFormData {
  sku: string
  name: string
  price_usd: number
  tax_rate: number
  active: boolean
  storeQuantities: StoreQuantity[]
}

export default function ProductManager() {
  const { products, loading, error, createProduct, updateProduct, deleteProduct, toggleProductStatus, clearError } = useProducts()
  const { stores } = useStores()
  const [showForm, setShowForm] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [formData, setFormData] = useState<ProductFormData>({
    sku: '',
    name: '',
    price_usd: 0,
    tax_rate: 0,
    active: true,
    storeQuantities: []
  })
  const [submitting, setSubmitting] = useState(false)
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table')
  const [searchTerm, setSearchTerm] = useState('')
  const [filterActive, setFilterActive] = useState<'all' | 'active' | 'inactive'>('all')
  const [successMessage, setSuccessMessage] = useState<string>('')
  const [expandedProduct, setExpandedProduct] = useState<string | null>(null)

  // Initialize store quantities when stores change
  useEffect(() => {
    if (stores.length > 0 && !editingProduct) {
      setFormData(prev => ({
        ...prev,
        storeQuantities: stores.map(store => ({
          storeId: store.id,
          quantity: 0
        }))
      }))
    }
  }, [stores, editingProduct])

  // Clear error when component mounts or error changes
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        clearError()
      }, 5000)
      return () => clearTimeout(timer)
    }
  }, [error, clearError])

  // Clear success message after 3 seconds
  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => {
        setSuccessMessage('')
      }, 3000)
      return () => clearTimeout(timer)
    }
  }, [successMessage])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.sku.trim()) {
      alert('El SKU es obligatorio')
      return
    }

    if (!formData.name.trim()) {
      alert('El nombre es obligatorio')
      return
    }

    if (formData.price_usd <= 0) {
      alert('El precio debe ser mayor a 0')
      return
    }

    try {
      setSubmitting(true)
      setSuccessMessage('')
      
      if (editingProduct) {
        await updateProduct(editingProduct.id, formData)
        setSuccessMessage('Producto actualizado exitosamente')
      } else {
        await createProduct(formData)
        const totalQuantity = formData.storeQuantities.reduce((sum, sq) => sum + sq.quantity, 0)
        setSuccessMessage(`Producto creado exitosamente con ${totalQuantity} unidades distribuidas en ${stores.length} tienda(s)`)
      }
      
      handleCancel()
    } catch (error) {
      console.error('Error saving product:', error)
      // Error is already handled in the hook
    } finally {
      setSubmitting(false)
    }
  }

  const handleEdit = (product: Product) => {
    setEditingProduct(product)
    setFormData({
      sku: product.sku,
      name: product.name,
      price_usd: product.price_usd,
      tax_rate: product.tax_rate,
      active: product.active,
      storeQuantities: [] // Not editable for existing products
    })
    setShowForm(true)
  }

  const handleDelete = async (product: Product) => {
    if (!confirm(`¿Estás seguro de que quieres eliminar el producto "${product.name}"?`)) {
      return
    }

    try {
      await deleteProduct(product.id)
      setSuccessMessage('Producto eliminado exitosamente')
    } catch (error) {
      console.error('Error deleting product:', error)
      // Error is already handled in the hook
    }
  }

  const handleCancel = () => {
    setShowForm(false)
    setEditingProduct(null)
    setFormData({
      sku: '',
      name: '',
      price_usd: 0,
      tax_rate: 0,
      active: true,
      storeQuantities: []
    })
  }

  const handleAddNew = () => {
    setEditingProduct(null)
    setFormData({
      sku: '',
      name: '',
      price_usd: 0,
      tax_rate: 0,
      active: true,
      storeQuantities: stores.map(store => ({
        storeId: store.id,
        quantity: 0
      }))
    })
    setShowForm(true)
  }

  const updateStoreQuantity = (storeId: string, quantity: number) => {
    setFormData(prev => ({
      ...prev,
      storeQuantities: prev.storeQuantities.map(sq => 
        sq.storeId === storeId ? { ...sq, quantity } : sq
      )
    }))
  }

  const toggleProductExpansion = (productId: string) => {
    setExpandedProduct(expandedProduct === productId ? null : productId)
  }

  // Filter products
  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.sku.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = filterActive === 'all' || 
                         (filterActive === 'active' && product.active) ||
                         (filterActive === 'inactive' && !product.active)
    return matchesSearch && matchesFilter
  })

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amount)
  }

  if (loading && products.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-500 border-t-transparent"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Gestión de Productos</h1>
          <p className="text-muted-foreground">Administra los productos de tu empresa</p>
        </div>
        <button
          onClick={handleAddNew}
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition-colors flex items-center space-x-2"
        >
          <span>➕</span>
          <span>Nuevo Producto</span>
        </button>
      </div>

      {/* Success Message */}
      <AnimatePresence>
        {successMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg"
          >
            ✅ {successMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error Display */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg"
          >
            ❌ {error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Product Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-card border border-border rounded-lg p-6"
          >
            <h2 className="text-xl font-semibold mb-4">
              {editingProduct ? 'Editar Producto' : 'Nuevo Producto'}
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    SKU *
                  </label>
                  <input
                    type="text"
                    value={formData.sku}
                    onChange={(e) => setFormData(prev => ({ ...prev, sku: e.target.value }))}
                    className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Ej: PROD001"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Nombre *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Ej: Laptop HP Pavilion"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Precio USD *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.price_usd}
                    onChange={(e) => setFormData(prev => ({ ...prev, price_usd: parseFloat(e.target.value) || 0 }))}
                    className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="0.00"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Impuesto (%)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="100"
                    value={formData.tax_rate}
                    onChange={(e) => setFormData(prev => ({ ...prev, tax_rate: parseFloat(e.target.value) || 0 }))}
                    className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="16"
                  />
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="active"
                  checked={formData.active}
                  onChange={(e) => setFormData(prev => ({ ...prev, active: e.target.checked }))}
                  className="rounded border-border"
                />
                <label htmlFor="active" className="text-sm text-foreground">
                  Producto activo
                </label>
              </div>

              {/* Individual Store Quantities */}
              {!editingProduct && stores.length > 0 && (
                <div className="bg-accent/20 p-4 rounded-lg">
                  <h4 className="font-medium text-foreground mb-3">Cantidad inicial por tienda:</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {stores.map(store => {
                      const storeQuantity = formData.storeQuantities.find(sq => sq.storeId === store.id)
                      const quantity = storeQuantity?.quantity || 0
                      
                      return (
                        <div key={store.id} className="flex items-center space-x-3 p-3 bg-background rounded-lg border">
                          <div className="flex-1">
                            <label className="block text-sm font-medium text-foreground mb-1">
                              {store.name}
                            </label>
                            <input
                              type="number"
                              min="0"
                              value={quantity}
                              onChange={(e) => updateStoreQuantity(store.id, parseInt(e.target.value) || 0)}
                              className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                              placeholder="0"
                            />
                          </div>
                          <div className="text-right">
                            <span className="text-xs text-muted-foreground">unidades</span>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                  
                  <div className="mt-3 p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <p className="text-sm text-blue-700 dark:text-blue-300">
                      <strong>Total:</strong> {formData.storeQuantities.reduce((sum, sq) => sum + sq.quantity, 0)} unidades 
                      distribuidas en {stores.length} tienda(s)
                    </p>
                  </div>
                </div>
              )}
              
              <div className="flex items-center space-x-3 pt-4">
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-blue-500 hover:bg-blue-600 disabled:opacity-50 text-white px-4 py-2 rounded-lg transition-colors flex items-center space-x-2"
                >
                  {submitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                      <span>Guardando...</span>
                    </>
                  ) : (
                    <>
                      <span>✅</span>
                      <span>{editingProduct ? 'Actualizar' : 'Crear'}</span>
                    </>
                  )}
                </button>
                
                <button
                  type="button"
                  onClick={handleCancel}
                  className="px-4 py-2 border border-border rounded-lg hover:bg-accent transition-colors"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filters and Search */}
      <div className="bg-card border border-border rounded-lg p-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0 md:space-x-4">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <input
                type="text"
                placeholder="Buscar productos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2">🔍</span>
            </div>
            
            <select
              value={filterActive}
              onChange={(e) => setFilterActive(e.target.value as 'all' | 'active' | 'inactive')}
              className="px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Todos</option>
              <option value="active">Activos</option>
              <option value="inactive">Inactivos</option>
            </select>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setViewMode('table')}
              className={`p-2 rounded-lg transition-colors ${
                viewMode === 'table' ? 'bg-blue-500 text-white' : 'bg-accent text-muted-foreground hover:text-foreground'
              }`}
            >
              📋
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg transition-colors ${
                viewMode === 'grid' ? 'bg-blue-500 text-white' : 'bg-accent text-muted-foreground hover:text-foreground'
              }`}
            >
              🗂️
            </button>
          </div>
        </div>
      </div>

      {/* Products List */}
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <div className="p-4 border-b border-border">
          <h3 className="text-lg font-semibold">Productos ({filteredProducts.length})</h3>
        </div>
        
        {filteredProducts.length === 0 ? (
          <div className="p-8 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">📦</span>
            </div>
            <p className="text-muted-foreground">No se encontraron productos</p>
            <p className="text-sm text-muted-foreground">Ajusta tu búsqueda o crea un nuevo producto</p>
          </div>
        ) : viewMode === 'table' ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-accent/20">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-foreground">SKU</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-foreground">Nombre</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-foreground">Precio</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-foreground">Impuesto</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-foreground">Estado</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-foreground">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredProducts.map((product) => (
                  <motion.tr
                    key={product.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="hover:bg-accent/20"
                  >
                    <td className="px-4 py-3 text-sm font-medium">{product.sku}</td>
                    <td className="px-4 py-3 text-sm">{product.name}</td>
                    <td className="px-4 py-3 text-sm font-medium text-green-500">
                      {formatCurrency(product.price_usd)}
                    </td>
                    <td className="px-4 py-3 text-sm">{product.tax_rate}%</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        product.active 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {product.active ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleEdit(product)}
                          className="p-1 text-blue-500 hover:bg-blue-50 rounded transition-colors"
                          title="Editar"
                        >
                          ✏️
                        </button>
                        <button
                          onClick={() => toggleProductStatus(product.id)}
                          className="p-1 text-yellow-500 hover:bg-yellow-50 rounded transition-colors"
                          title={product.active ? 'Desactivar' : 'Activar'}
                        >
                          {product.active ? '⏸️' : '▶️'}
                        </button>
                        <button
                          onClick={() => handleDelete(product)}
                          className="p-1 text-red-500 hover:bg-red-50 rounded transition-colors"
                          title="Eliminar"
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-4 space-y-4">
            {filteredProducts.map((product) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-accent/20 rounded-lg border border-border overflow-hidden"
              >
                {/* Product Header */}
                <div className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-muted-foreground">{product.sku}</span>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      product.active 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {product.active ? 'Activo' : 'Inactivo'}
                    </span>
                  </div>
                  <h4 className="font-semibold text-foreground mb-2">{product.name}</h4>
                  <p className="text-lg font-bold text-green-500 mb-2">
                    {formatCurrency(product.price_usd)}
                  </p>
                  <p className="text-sm text-muted-foreground mb-3">Impuesto: {product.tax_rate}%</p>
                  
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleEdit(product)}
                      className="flex-1 bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded text-sm transition-colors"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => toggleProductStatus(product.id)}
                      className="px-3 py-1 bg-yellow-500 hover:bg-yellow-600 text-white rounded text-sm transition-colors"
                    >
                      {product.active ? '⏸️' : '▶️'}
                    </button>
                    <button
                      onClick={() => handleDelete(product)}
                      className="px-3 py-1 bg-red-500 hover:bg-red-600 text-white rounded text-sm transition-colors"
                    >
                      🗑️
                    </button>
                    <button
                      onClick={() => toggleProductExpansion(product.id)}
                      className="px-3 py-1 bg-purple-500 hover:bg-purple-600 text-white rounded text-sm transition-colors"
                    >
                      {expandedProduct === product.id ? '📉' : '📊'}
                    </button>
                  </div>
                </div>

                {/* Inventory Section */}
                <AnimatePresence>
                  {expandedProduct === product.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="border-t border-border"
                    >
                      <ProductInventory product={product} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
