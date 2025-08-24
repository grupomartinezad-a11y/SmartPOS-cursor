'use client'

import Layout from '@/components/layout/Layout'
import ProductInventoryManager from '@/components/inventory/ProductInventoryManager'

export default function InventoryPage() {
  return (
    <Layout>
      <div className="container mx-auto p-6">
        <ProductInventoryManager />
      </div>
    </Layout>
  )
}


