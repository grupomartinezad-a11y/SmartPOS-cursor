'use client'

import { useState } from 'react'
import { useSupabase } from '@/hooks/useSupabase'
import { useSession } from '@/hooks/useSession'
import { useCompany } from '@/hooks/useCompany'

export default function DebugPanel() {
  const { supabase } = useSupabase()
  const { user } = useSession()
  const { company, userProfile, loading } = useCompany()
  const [testResult, setTestResult] = useState<string>('')
  const [testing, setTesting] = useState(false)

  const testSupabaseConnection = async () => {
    setTesting(true)
    setTestResult('')
    
    try {
      // Test 1: Check if we can connect to Supabase
      const { data, error } = await supabase.from('companies').select('count').limit(1)
      
      if (error) {
        setTestResult(`❌ Error de conexión: ${error.message}`)
        return
      }
      
      setTestResult('✅ Conexión a Supabase exitosa\n')
      
      // Test 2: Check if user is authenticated
      if (!user) {
        setTestResult(prev => prev + '❌ Usuario no autenticado\n')
        return
      }
      
      setTestResult(prev => prev + `✅ Usuario autenticado: ${user.email}\n`)
      
      // Test 3: Check if company data is loaded
      if (!company) {
        setTestResult(prev => prev + '❌ Datos de empresa no cargados\n')
        return
      }
      
      setTestResult(prev => prev + `✅ Empresa cargada: ${company.name}\n`)
      
      // Test 4: Check if user profile is loaded
      if (!userProfile) {
        setTestResult(prev => prev + '❌ Perfil de usuario no cargado\n')
        return
      }
      
      setTestResult(prev => prev + `✅ Perfil cargado: ${userProfile.role}\n`)
      
      // Test 5: Try to create a test product
      const testProduct = {
        company_id: company.id,
        sku: `DEBUG${Date.now()}`,
        name: 'Producto de Debug',
        price_usd: 1.00,
        tax_rate: 0,
        active: true
      }
      
      const { data: productData, error: productError } = await supabase
        .from('products')
        .insert(testProduct)
        .select()
        .single()
      
      if (productError) {
        setTestResult(prev => prev + `❌ Error creando producto: ${productError.message}\n`)
        return
      }
      
      setTestResult(prev => prev + `✅ Producto creado exitosamente: ${productData.name}\n`)
      
      // Test 6: Try to delete the test product
      const { error: deleteError } = await supabase
        .from('products')
        .delete()
        .eq('id', productData.id)
      
      if (deleteError) {
        setTestResult(prev => prev + `❌ Error eliminando producto: ${deleteError.message}\n`)
        return
      }
      
      setTestResult(prev => prev + '✅ Producto eliminado exitosamente\n')
      setTestResult(prev => prev + '\n🎉 Todas las pruebas pasaron exitosamente!')
      
    } catch (error) {
      setTestResult(`❌ Error inesperado: ${error instanceof Error ? error.message : 'Error desconocido'}`)
    } finally {
      setTesting(false)
    }
  }

  return (
    <div className="p-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
      <h2 className="text-xl font-bold text-red-800 dark:text-red-200 mb-4">
        🔧 Panel de Depuración
      </h2>
      
      <div className="space-y-4">
        <div>
          <h3 className="font-semibold text-red-800 dark:text-red-200 mb-2">Estado del Sistema:</h3>
          <div className="bg-white dark:bg-gray-800 p-3 rounded-lg text-sm">
            <p><strong>Supabase URL:</strong> {process.env.NEXT_PUBLIC_SUPABASE_URL ? '✅ Configurada' : '❌ No configurada'}</p>
            <p><strong>Supabase Key:</strong> {process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? '✅ Configurada' : '❌ No configurada'}</p>
            <p><strong>Usuario:</strong> {user ? `✅ ${user.email}` : '❌ No autenticado'}</p>
            <p><strong>Empresa:</strong> {company ? `✅ ${company.name}` : '❌ No cargada'}</p>
            <p><strong>Perfil:</strong> {userProfile ? `✅ ${userProfile.role}` : '❌ No cargado'}</p>
            <p><strong>Loading:</strong> {loading ? '⏳ Cargando...' : '✅ Completado'}</p>
          </div>
        </div>

        <div>
          <button
            onClick={testSupabaseConnection}
            disabled={testing}
            className="w-full bg-red-500 hover:bg-red-600 disabled:opacity-50 text-white px-4 py-2 rounded-lg transition-colors"
          >
            {testing ? '🔄 Ejecutando pruebas...' : '🧪 Ejecutar Pruebas de Conexión'}
          </button>
        </div>

        {testResult && (
          <div>
            <h3 className="font-semibold text-red-800 dark:text-red-200 mb-2">Resultados:</h3>
            <div className="bg-white dark:bg-gray-800 p-3 rounded-lg">
              <pre className="text-sm whitespace-pre-wrap font-mono">
                {testResult}
              </pre>
            </div>
          </div>
        )}

        <div>
          <h3 className="font-semibold text-red-800 dark:text-red-200 mb-2">Información de Variables de Entorno:</h3>
          <div className="bg-white dark:bg-gray-800 p-3 rounded-lg text-xs">
            <p><strong>NEXT_PUBLIC_SUPABASE_URL:</strong> {process.env.NEXT_PUBLIC_SUPABASE_URL ? 'Configurada' : 'No configurada'}</p>
            <p><strong>NEXT_PUBLIC_SUPABASE_ANON_KEY:</strong> {process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'Configurada' : 'No configurada'}</p>
            <p><strong>NODE_ENV:</strong> {process.env.NODE_ENV}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

