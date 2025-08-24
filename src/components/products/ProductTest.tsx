'use client'

import { useState, useEffect } from 'react'
import { useProducts } from '@/hooks/useProducts'
import { useCompany } from '@/hooks/useCompany'
import { useStores } from '@/hooks/useStores'
import { StoreQuantity } from '@/types/database'

export default function ProductTest() {
  const { products, loading, error, createProduct } = useProducts()
  const { company, userProfile } = useCompany()
  const { stores } = useStores()
  const [testProduct, setTestProduct] = useState({
    sku: 'TEST001',
    name: 'Producto de Prueba',
    price_usd: 99.99,
    tax_rate: 16,
    active: true,
    storeQuantities: [] as StoreQuantity[]
  })
  const [submitting, setSubmitting] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  // Initialize store quantities when stores change
  useEffect(() => {
    if (stores.length > 0) {
      setTestProduct(prev => ({
        ...prev,
        storeQuantities: stores.map(store => ({
          storeId: store.id,
          quantity: Math.floor(Math.random() * 50) + 1
        }))
      }))
    }
  }, [stores])

  const updateStoreQuantity = (storeId: string, quantity: number) => {
    setTestProduct(prev => ({
      ...prev,
      storeQuantities: prev.storeQuantities.map(sq => 
        sq.storeId === storeId ? { ...sq, quantity } : sq
      )
    }))
  }

  const handleCreateTestProduct = async () => {
    try {
      setSubmitting(true)
      setSuccessMessage('')
      console.log('Creating test product:', testProduct)
      console.log('Company:', company)
      console.log('User Profile:', userProfile)
      console.log('Stores:', stores)
      console.log('Store quantities:', testProduct.storeQuantities)
      
      const result = await createProduct(testProduct)
      console.log('Product created successfully:', result)
      
      const totalQuantity = testProduct.storeQuantities.reduce((sum, sq) => sum + sq.quantity, 0)
      setSuccessMessage(`Producto "${testProduct.name}" creado exitosamente con ${totalQuantity} unidades distribuidas en ${stores.length} tienda(s)!`)
      
      // Update SKU for next test
      setTestProduct(prev => ({
        ...prev,
        sku: `TEST${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
        name: `Producto de Prueba ${Math.floor(Math.random() * 1000)}`,
        storeQuantities: stores.map(store => ({
          storeId: store.id,
          quantity: Math.floor(Math.random() * 50) + 1
        }))
      }))
      
      // Clear success message after 5 seconds
      setTimeout(() => {
        setSuccessMessage('')
      }, 5000)
      
    } catch (error) {
      console.error('Error creating test product:', error)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="p-6 bg-card border border-border rounded-lg">
      <h2 className="text-xl font-bold mb-4">Prueba de Productos con Inventario Individual</h2>
      
      <div className="space-y-4">
        <div>
          <h3 className="font-semibold mb-2">Información de Contexto:</h3>
          <div className="bg-accent/20 p-3 rounded-lg text-sm">
            <p><strong>Company:</strong> {company ? `${company.name} (${company.id})` : 'No encontrada'}</p>
            <p><strong>User Profile:</strong> {userProfile ? `${userProfile.role} (${userProfile.id})` : 'No encontrado'}</p>
            <p><strong>Stores:</strong> {stores.length} tienda(s) disponibles</p>
            <p><strong>Products Count:</strong> {products.length}</p>
            <p><strong>Loading:</strong> {loading ? 'Sí' : 'No'}</p>
            {error && <p><strong>Error:</strong> {error}</p>}
          </div>
        </div>

        {/* Success Message */}
        {successMessage && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
            ✅ {successMessage}
          </div>
        )}

        <div>
          <h3 className="font-semibold mb-2">Crear Producto de Prueba con Inventario Individual:</h3>
          <div className="bg-accent/20 p-3 rounded-lg">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-sm mb-4">
              <div>
                <label className="block text-xs text-muted-foreground">SKU:</label>
                <input
                  type="text"
                  value={testProduct.sku}
                  onChange={(e) => setTestProduct(prev => ({ ...prev, sku: e.target.value }))}
                  className="w-full px-2 py-1 bg-background border border-border rounded text-xs"
                />
              </div>
              <div>
                <label className="block text-xs text-muted-foreground">Nombre:</label>
                <input
                  type="text"
                  value={testProduct.name}
                  onChange={(e) => setTestProduct(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-2 py-1 bg-background border border-border rounded text-xs"
                />
              </div>
              <div>
                <label className="block text-xs text-muted-foreground">Precio USD:</label>
                <input
                  type="number"
                  step="0.01"
                  value={testProduct.price_usd}
                  onChange={(e) => setTestProduct(prev => ({ ...prev, price_usd: parseFloat(e.target.value) || 0 }))}
                  className="w-full px-2 py-1 bg-background border border-border rounded text-xs"
                />
              </div>
              <div>
                <label className="block text-xs text-muted-foreground">Impuesto %:</label>
                <input
                  type="number"
                  step="0.01"
                  value={testProduct.tax_rate}
                  onChange={(e) => setTestProduct(prev => ({ ...prev, tax_rate: parseFloat(e.target.value) || 0 }))}
                  className="w-full px-2 py-1 bg-background border border-border rounded text-xs"
                />
              </div>
              <div className="flex items-end">
                <label className="block text-xs text-muted-foreground">
                  <input
                    type="checkbox"
                    checked={testProduct.active}
                    onChange={(e) => setTestProduct(prev => ({ ...prev, active: e.target.checked }))}
                    className="mr-1"
                  />
                  Activo
                </label>
              </div>
            </div>

            {/* Individual Store Quantities */}
            {stores.length > 0 && (
              <div className="mb-4">
                <h4 className="font-medium text-foreground text-sm mb-2">Cantidad por tienda:</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {stores.map(store => {
                    const storeQuantity = testProduct.storeQuantities.find(sq => sq.storeId === store.id)
                    const quantity = storeQuantity?.quantity || 0
                    
                    return (
                      <div key={store.id} className="flex items-center space-x-2 p-2 bg-background rounded border">
                        <div className="flex-1">
                          <label className="block text-xs text-muted-foreground mb-1">{store.name}:</label>
                          <input
                            type="number"
                            min="0"
                            value={quantity}
                            onChange={(e) => updateStoreQuantity(store.id, parseInt(e.target.value) || 0)}
                            className="w-full px-2 py-1 bg-background border border-border rounded text-xs"
                            placeholder="0"
                          />
                        </div>
                        <span className="text-xs text-muted-foreground">unidades</span>
                      </div>
                    )
                  })}
                </div>
                
                <div className="mt-2 p-2 bg-blue-50 dark:bg-blue-900/20 rounded text-xs">
                  <p className="text-blue-700 dark:text-blue-300">
                    <strong>Total:</strong> {testProduct.storeQuantities.reduce((sum, sq) => sum + sq.quantity, 0)} unidades 
                    distribuidas en {stores.length} tienda(s)
                  </p>
                </div>
              </div>
            )}

            <button
              onClick={handleCreateTestProduct}
              disabled={submitting || !company}
              className="w-full bg-blue-500 hover:bg-blue-600 disabled:opacity-50 text-white px-3 py-2 rounded text-sm transition-colors"
            >
              {submitting ? 'Creando...' : `Crear Producto con ${testProduct.storeQuantities.reduce((sum, sq) => sum + sq.quantity, 0)} unidades distribuidas en ${stores.length} tienda(s)`}
            </button>
          </div>
        </div>

        <div>
          <h3 className="font-semibold mb-2">Productos Existentes (Actualizado en tiempo real):</h3>
          <div className="bg-accent/20 p-3 rounded-lg max-h-40 overflow-y-auto">
            {products.length === 0 ? (
              <p className="text-sm text-muted-foreground">No hay productos</p>
            ) : (
              <div className="space-y-1">
                {products.map(product => (
                  <div key={product.id} className="text-sm p-2 bg-background rounded border">
                    <div className="flex justify-between">
                      <span><strong>{product.sku}</strong> - {product.name}</span>
                      <span className="text-green-500">${product.price_usd}</span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      ID: {product.id} | Activo: {product.active ? 'Sí' : 'No'}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
