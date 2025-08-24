'use client'

import { useState } from 'react'

interface LayoutProps {
  children: React.ReactNode
}

export default function Layout({ children }: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true)

  return (
    <div className="h-screen flex bg-background">
      {/* Simple Sidebar */}
      <div className={`
        fixed lg:static inset-y-0 left-0 z-50 w-80 bg-card border-r border-border transform transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-border">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-500 rounded-2xl flex items-center justify-center">
                <span className="text-white font-bold text-sm">S</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">SmartPOS</h1>
                <p className="text-sm text-muted-foreground">Sistema POS</p>
              </div>
            </div>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 rounded-2xl hover:bg-accent transition-colors"
            >
              <span className="text-lg">☰</span>
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-2">
            {[
              { name: 'Dashboard', href: '/dashboard', icon: '🏠' },
              { name: 'POS', href: '/pos', icon: '🛒' },
              { name: 'Productos', href: '/products', icon: '📦' },
              { name: 'Inventario', href: '/inventory', icon: '🏪' },
              { name: 'Tiendas', href: '/stores', icon: '🏪' },
              { name: 'Reportes', href: '/reports', icon: '📊' },
              { name: 'Configuración', href: '/settings', icon: '⚙️' }
            ].map((item) => (
              <a
                key={item.name}
                href={item.href}
                className="flex items-center space-x-3 px-4 py-3 text-sm font-medium rounded-2xl transition-colors text-muted-foreground hover:bg-accent hover:text-foreground"
              >
                <span className="text-lg">{item.icon}</span>
                <span>{item.name}</span>
              </a>
            ))}
          </nav>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Simple Topbar */}
        <div className="bg-card border-b border-border px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden p-2 rounded-2xl hover:bg-accent transition-colors"
              >
                <span className="text-lg">☰</span>
              </button>
              <h2 className="text-lg font-semibold text-foreground">SmartPOS</h2>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-muted-foreground">Usuario</span>
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  )
}


