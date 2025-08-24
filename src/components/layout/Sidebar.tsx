'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSession } from '@/hooks/useSession'
import { useCompany } from '@/hooks/useCompany'
import { useSupabase } from '@/hooks/useSupabase'
import { useRouter } from 'next/navigation'
import {
  HomeIcon,
  ShoppingCartIcon,
  CubeIcon,
  ChartBarIcon,
  CogIcon,
  UserIcon,
  ArrowLeftOnRectangleIcon,
  BuildingStorefrontIcon,
  ClipboardDocumentListIcon,
  ChatBubbleLeftRightIcon,
  CurrencyDollarIcon,
  Bars3Icon
} from '@heroicons/react/24/outline'

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: HomeIcon, shortcut: 'g d' },
  { name: 'POS', href: '/pos', icon: ShoppingCartIcon, shortcut: 'g p' },
  { name: 'Productos', href: '/products', icon: CubeIcon, shortcut: 'g pr' },
  { name: 'Inventario', href: '/inventory', icon: BuildingStorefrontIcon, shortcut: 'g i' },
  { name: 'Tiendas', href: '/stores', icon: BuildingStorefrontIcon, shortcut: 'g t' },
  { name: 'Movimientos', href: '/movements', icon: CurrencyDollarIcon, shortcut: 'g m' },
  { name: 'Reportes', href: '/reports', icon: ChartBarIcon, shortcut: 'g r' },
  { name: 'Cierres', href: '/cash/close', icon: ClipboardDocumentListIcon, shortcut: 'g c' },
  { name: 'Chat IA', href: '/chat', icon: ChatBubbleLeftRightIcon, shortcut: 'g a' },
  { name: 'Configuración', href: '/settings', icon: CogIcon, shortcut: 'g s' },
]

interface SidebarProps {
  isOpen: boolean
  onToggle: () => void
}

export default function Sidebar({ isOpen, onToggle }: SidebarProps) {
  const pathname = usePathname()
  const { user } = useSession()
  const { company, userProfile } = useCompany()
  const { supabase } = useSupabase()
  const router = useRouter()

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/auth/login')
  }

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
          onClick={onToggle}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed lg:static inset-y-0 left-0 z-50 w-80 bg-card border-r border-border transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-border">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-primary rounded-2xl flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-sm">S</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">SmartPOS</h1>
                {company && (
                  <p className="text-sm text-muted-foreground">{company.name}</p>
                )}
              </div>
            </div>
            <button
              onClick={onToggle}
              className="lg:hidden p-2 rounded-2xl hover:bg-accent transition-colors"
            >
              <Bars3Icon className="h-5 w-5" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-2">
            {navigation.map((item) => {
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`
                    flex items-center justify-between px-4 py-3 text-sm font-medium rounded-2xl transition-all duration-200 group
                    ${isActive
                      ? 'bg-primary text-primary-foreground shadow-glow'
                      : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                    }
                  `}
                >
                  <div className="flex items-center space-x-3">
                    <item.icon className={`h-5 w-5 ${isActive ? 'text-primary-foreground' : 'text-muted-foreground group-hover:text-foreground'}`} />
                    <span>{item.name}</span>
                  </div>
                  {item.shortcut && (
                    <kbd className={`
                      hidden lg:inline-flex items-center px-2 py-1 text-xs font-medium rounded
                      ${isActive 
                        ? 'bg-primary-foreground/20 text-primary-foreground' 
                        : 'bg-muted text-muted-foreground'
                      }
                    `}>
                      {item.shortcut}
                    </kbd>
                  )}
                </Link>
              )
            })}
          </nav>

          {/* User section */}
          <div className="p-4 border-t border-border">
            {user && (
              <div className="flex items-center space-x-3 mb-4 p-3 rounded-2xl bg-accent/50">
                <div className="w-10 h-10 bg-primary rounded-2xl flex items-center justify-center">
                  <UserIcon className="h-5 w-5 text-primary-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{user.email}</p>
                  <p className="text-xs text-muted-foreground capitalize truncate">
                    {userProfile?.role || 'Usuario'}
                  </p>
                </div>
              </div>
            )}
            <button
              onClick={handleSignOut}
              className="flex items-center w-full px-4 py-3 text-sm font-medium text-muted-foreground rounded-2xl hover:bg-accent hover:text-foreground transition-all duration-200"
            >
              <ArrowLeftOnRectangleIcon className="mr-3 h-5 w-5" />
              Cerrar sesión
            </button>
          </div>
        </div>
      </div>
    </>
  )
}


