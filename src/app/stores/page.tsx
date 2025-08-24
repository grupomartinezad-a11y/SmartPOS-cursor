'use client'

import Layout from '@/components/layout/Layout'
import StoreManager from '@/components/stores/StoreManager'
import StoreStats from '@/components/stores/StoreStats'

export default function StoresPage() {
  return (
    <Layout>
      <div className="container mx-auto p-6 space-y-6">
        <StoreStats />
        <StoreManager />
      </div>
    </Layout>
  )
}
