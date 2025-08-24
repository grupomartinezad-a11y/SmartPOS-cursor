'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSupabase } from '@/hooks/useSupabase'
import { useCompany } from '@/hooks/useCompany'
import { Product } from '@/types/database'
import {
  MagnifyingGlassIcon,
  XMarkIcon,
  CubeIcon,
  ShoppingCartIcon,
  ChartBarIcon,
  CogIcon,
  HomeIcon,
  BuildingStorefrontIcon
} from '@heroicons/react/24/outline'

interface CommandPaletteProps {
  isOpen: boolean
  onClose: () => void
}

interface CommandItem {
  id: string
  title: string
  subtitle?: string
  icon: React.ComponentType<{ className?: string }>
  action: () => void
  category: 'navigation' | 'products' | 'actions'
}

export function CommandPalette({ isOpen, onClose }: CommandPaletteProps) {
  const router = useRouter()
  const { supabase } = useSupabase()
  const { company } = useCompany()
  const [searchTerm, setSearchTerm] = useState('')
  const [products, setProducts] = useState<Product[]>([])
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [loading, setLoading] = useState(false)

  // Navigation commands
  const navigationCommands: CommandItem[] = [
    {
      id: 'dashboard',
      title: 'Dashboard',
      subtitle: 'Ver resumen general',
      icon: HomeIcon,
      action: () => router.push('/dashboard'),
      category: 'navigation'
    },
    {
      id: 'pos',
      title: 'POS',
      subtitle: 'Punto de venta',
      icon: ShoppingCartIcon,
      action: () => router.push('/pos'),
      category: 'navigation'
    },
    {
      id: 'products',
      title: 'Productos',
      subtitle: 'Gestionar productos',
      icon: CubeIcon,
      action: () => router.push('/products'),
      category: 'navigation'
    },
    {
      id: 'inventory',
      title: 'Inventario',
      subtitle: 'Control de stock',
      icon: BuildingStorefrontIcon,
      action: () => router.push('/inventory'),
      category: 'navigation'
    },
    {
      id: 'reports',
      title: 'Reportes',
      subtitle: 'Análisis y estadísticas',
      icon: ChartBarIcon,
      action: () => router.push('/reports'),
      category: 'navigation'
    },
    {
      id: 'settings',
      title: 'Configuración',
      subtitle: 'Ajustes del sistema',
      icon: CogIcon,
      action: () => router.push('/settings'),
      category: 'navigation'
    }
  ]

  // Product commands (dynamically generated)
  const productCommands: CommandItem[] = products.map(product => ({
    id: `product-${product.id}`,
    title: product.name,
    subtitle: `SKU: ${product.sku} - ${product.price_usd} USD`,
    icon: CubeIcon,
    action: () => {
      router.push(`/products?edit=${product.id}`)
      onClose()
    },
    category: 'products' as const
  }))

  const allCommands = [...navigationCommands, ...productCommands]
  const filteredCommands = allCommands.filter(command =>
    command.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    command.subtitle?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  useEffect(() => {
    if (isOpen && company) {
      fetchProducts()
    }
  }, [isOpen, company])

  useEffect(() => {
    setSelectedIndex(0)
  }, [searchTerm])

  const fetchProducts = async () => {
    setLoading(true)
    try {
      const { data } = await supabase
        .from('products')
        .select('*')
        .eq('company_id', company?.id)
        .eq('active', true)
        .limit(20)

      if (data) {
        setProducts(data)
      }
    } catch (error) {
      console.error('Error fetching products:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        setSelectedIndex(prev => 
          prev < filteredCommands.length - 1 ? prev + 1 : 0
        )
        break
      case 'ArrowUp':
        e.preventDefault()
        setSelectedIndex(prev => 
          prev > 0 ? prev - 1 : filteredCommands.length - 1
        )
        break
      case 'Enter':
        e.preventDefault()
        if (filteredCommands[selectedIndex]) {
          filteredCommands[selectedIndex].action()
          onClose()
        }
        break
      case 'Escape':
        e.preventDefault()
        onClose()
        break
    }
  }

  const handleCommandClick = (command: CommandItem) => {
    command.action()
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="command-palette-overlay" onClick={onClose}>
      <div className="command-palette" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <div className="flex items-center space-x-3">
            <MagnifyingGlassIcon className="h-5 w-5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Buscar comandos, productos, navegación..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={handleKeyDown}
              className="flex-1 bg-transparent border-none outline-none text-foreground placeholder:text-muted-foreground"
              autoFocus
            />
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-2xl hover:bg-accent transition-colors"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-96 overflow-auto">
          {loading ? (
            <div className="p-4 text-center text-muted-foreground">
              <div className="loading-spinner mx-auto mb-2"></div>
              Cargando productos...
            </div>
          ) : filteredCommands.length === 0 ? (
            <div className="p-4 text-center text-muted-foreground">
              No se encontraron resultados
            </div>
          ) : (
            <div className="py-2">
              {filteredCommands.map((command, index) => (
                <button
                  key={command.id}
                  onClick={() => handleCommandClick(command)}
                  className={`w-full flex items-center space-x-3 px-4 py-3 text-left hover:bg-accent transition-colors ${
                    index === selectedIndex ? 'bg-accent' : ''
                  }`}
                >
                  <command.icon className="h-5 w-5 text-muted-foreground" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground">{command.title}</p>
                    {command.subtitle && (
                      <p className="text-xs text-muted-foreground">{command.subtitle}</p>
                    )}
                  </div>
                  {command.category === 'navigation' && (
                    <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
                      Navegación
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-border bg-muted/20">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <div className="flex items-center space-x-4">
              <span>↑↓ Navegar</span>
              <span>↵ Seleccionar</span>
              <span>Esc Cerrar</span>
            </div>
            <span>{filteredCommands.length} resultados</span>
          </div>
        </div>
      </div>
    </div>
  )
}

