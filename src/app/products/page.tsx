'use client'

import Layout from '@/components/layout/Layout'
import ProductManager from '@/components/products/ProductManager'
import ProductTest from '@/components/products/ProductTest'
import DebugPanel from '@/components/debug/DebugPanel'
import ProductDebug from '@/components/debug/ProductDebug'

export default function ProductsPage() {
  return (
    <Layout>
      <div className="container mx-auto p-6">
        {/* Debug panels */}
        <div className="mb-6 space-y-4">
          <DebugPanel />
          <ProductDebug />
        </div>
        
        {/* Temporary test component */}
        <div className="mb-6">
          <ProductTest />
        </div>
        
        {/* Main product manager */}
        <ProductManager />
      </div>
    </Layout>
  )
}


