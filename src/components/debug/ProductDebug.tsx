'use client'

import { useState } from 'react'
import { useSupabase } from '@/hooks/useSupabase'
import { useCompany } from '@/hooks/useCompany'
import { useSession } from '@/hooks/useSession'

export default function ProductDebug() {
  const { supabase } = useSupabase()
  const { company, userProfile } = useCompany()
  const { user } = useSession()
  const [debugInfo, setDebugInfo] = useState<string>('')
  const [loading, setLoading] = useState(false)

  const runProductDebug = async () => {
    setLoading(true)
    setDebugInfo('')
    
    try {
      let info = '=== DEBUG DE PRODUCTOS ===\n\n'
      
      // 1. Verificar autenticación
      info += '1. Verificando autenticación...\n'
      if (!user) {
        info += '❌ Usuario no autenticado\n'
        setDebugInfo(info)
        return
      }
      info += `✅ Usuario autenticado: ${user.email}\n`
      
      // 2. Verificar empresa
      info += '\n2. Verificando empresa...\n'
      if (!company) {
        info += '❌ Empresa no cargada\n'
        setDebugInfo(info)
        return
      }
      info += `✅ Empresa: ${company.name} (${company.id})\n`
      
      // 3. Verificar perfil de usuario
      info += '\n3. Verificando perfil de usuario...\n'
      if (!userProfile) {
        info += '❌ Perfil de usuario no cargado\n'
        setDebugInfo(info)
        return
      }
      info += `✅ Perfil: ${userProfile.role} (${userProfile.id})\n`
      
      // 4. Verificar productos existentes
      info += '\n4. Verificando productos existentes...\n'
      const { data: existingProducts, error: productsError } = await supabase
        .from('products')
        .select('*')
        .eq('company_id', company.id)
      
      if (productsError) {
        info += `❌ Error al obtener productos: ${productsError.message}\n`
        setDebugInfo(info)
        return
      }
      
      info += `✅ Productos encontrados: ${existingProducts?.length || 0}\n`
      
      // 5. Intentar crear un producto de prueba
      info += '\n5. Intentando crear producto de prueba...\n'
      const testProduct = {
        company_id: company.id,
        sku: `DEBUG${Date.now()}`,
        name: 'Producto de Debug',
        price_usd: 1.00,
        tax_rate: 0,
        active: true
      }
      
      const { data: newProduct, error: createError } = await supabase
        .from('products')
        .insert(testProduct)
        .select()
        .single()
      
      if (createError) {
        info += `❌ Error al crear producto: ${createError.message}\n`
        info += `Código de error: ${createError.code}\n`
        info += `Detalles: ${createError.details}\n`
        info += `Hint: ${createError.hint}\n`
        setDebugInfo(info)
        return
      }
      
      info += `✅ Producto creado exitosamente: ${newProduct.name} (${newProduct.id})\n`
      
      // 6. Verificar que el producto se puede leer
      info += '\n6. Verificando lectura del producto...\n'
      const { data: readProduct, error: readError } = await supabase
        .from('products')
        .select('*')
        .eq('id', newProduct.id)
        .single()
      
      if (readError) {
        info += `❌ Error al leer producto: ${readError.message}\n`
      } else {
        info += `✅ Producto leído exitosamente: ${readProduct.name}\n`
      }
      
      // 7. Intentar actualizar el producto
      info += '\n7. Intentando actualizar producto...\n'
      const { data: updatedProduct, error: updateError } = await supabase
        .from('products')
        .update({ name: 'Producto Actualizado' })
        .eq('id', newProduct.id)
        .select()
        .single()
      
      if (updateError) {
        info += `❌ Error al actualizar producto: ${updateError.message}\n`
      } else {
        info += `✅ Producto actualizado exitosamente: ${updatedProduct.name}\n`
      }
      
      // 8. Eliminar el producto de prueba
      info += '\n8. Eliminando producto de prueba...\n'
      const { error: deleteError } = await supabase
        .from('products')
        .delete()
        .eq('id', newProduct.id)
      
      if (deleteError) {
        info += `❌ Error al eliminar producto: ${deleteError.message}\n`
      } else {
        info += '✅ Producto eliminado exitosamente\n'
      }
      
      // 9. Verificar políticas RLS
      info += '\n9. Verificando políticas RLS...\n'
      const { data: rlsTest, error: rlsError } = await supabase
        .from('products')
        .select('count')
        .eq('company_id', company.id)
      
      if (rlsError) {
        info += `❌ Error en políticas RLS: ${rlsError.message}\n`
      } else {
        info += '✅ Políticas RLS funcionando correctamente\n'
      }
      
      info += '\n🎉 Todas las pruebas completadas!\n'
      setDebugInfo(info)
      
    } catch (error) {
      setDebugInfo(`❌ Error inesperado: ${error instanceof Error ? error.message : 'Error desconocido'}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
      <h2 className="text-xl font-bold text-yellow-800 dark:text-yellow-200 mb-4">
        🔍 Debug Específico de Productos
      </h2>
      
      <div className="space-y-4">
        <div>
          <h3 className="font-semibold text-yellow-800 dark:text-yellow-200 mb-2">Información del Contexto:</h3>
          <div className="bg-white dark:bg-gray-800 p-3 rounded-lg text-sm">
            <p><strong>Usuario:</strong> {user ? user.email : 'No autenticado'}</p>
            <p><strong>Empresa:</strong> {company ? `${company.name} (${company.id})` : 'No cargada'}</p>
            <p><strong>Perfil:</strong> {userProfile ? `${userProfile.role} (${userProfile.id})` : 'No cargado'}</p>
            <p><strong>Company ID:</strong> {company?.id || 'N/A'}</p>
          </div>
        </div>

        <div>
          <button
            onClick={runProductDebug}
            disabled={loading}
            className="w-full bg-yellow-500 hover:bg-yellow-600 disabled:opacity-50 text-white px-4 py-2 rounded-lg transition-colors"
          >
            {loading ? '🔄 Ejecutando debug...' : '🔍 Ejecutar Debug de Productos'}
          </button>
        </div>

        {debugInfo && (
          <div>
            <h3 className="font-semibold text-yellow-800 dark:text-yellow-200 mb-2">Resultados del Debug:</h3>
            <div className="bg-white dark:bg-gray-800 p-3 rounded-lg">
              <pre className="text-sm whitespace-pre-wrap font-mono max-h-96 overflow-y-auto">
                {debugInfo}
              </pre>
            </div>
          </div>
        )}

        <div>
          <h3 className="font-semibold text-yellow-800 dark:text-yellow-200 mb-2">Posibles Problemas:</h3>
          <div className="bg-white dark:bg-gray-800 p-3 rounded-lg text-sm space-y-2">
            <p>• <strong>Variables de entorno:</strong> Verifica que NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY estén configuradas</p>
            <p>• <strong>Autenticación:</strong> Asegúrate de estar logueado</p>
            <p>• <strong>Empresa:</strong> Verifica que el usuario tenga una empresa asignada</p>
            <p>• <strong>Políticas RLS:</strong> Verifica que las políticas de seguridad estén aplicadas</p>
            <p>• <strong>Permisos:</strong> Verifica que el usuario tenga permisos para crear productos</p>
          </div>
        </div>
      </div>
    </div>
  )
}

