'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useToast } from './Toast'

interface KeyboardShortcutsProps {
  onSearch?: () => void
  onCompleteSale?: () => void
  onCommandPalette?: () => void
}

export function KeyboardShortcuts({ 
  onSearch, 
  onCompleteSale, 
  onCommandPalette 
}: KeyboardShortcutsProps) {
  const router = useRouter()
  const { success } = useToast()

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore shortcuts when typing in inputs
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return
      }

      // Command palette: Cmd/Ctrl + K
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        onCommandPalette?.()
        return
      }

      // Search: /
      if (e.key === '/' && !e.metaKey && !e.ctrlKey) {
        e.preventDefault()
        onSearch?.()
        return
      }

      // Complete sale: Enter
      if (e.key === 'Enter' && !e.metaKey && !e.ctrlKey) {
        e.preventDefault()
        onCompleteSale?.()
        return
      }

      // Navigation shortcuts: g + key
      if (e.key === 'g' && !e.metaKey && !e.ctrlKey) {
        const nextKey = e.key
        const handleNavigation = (key: string) => {
          switch (key) {
            case 'd':
              router.push('/dashboard')
              success('Navegación', 'Dashboard')
              break
            case 'p':
              router.push('/pos')
              success('Navegación', 'POS')
              break
            case 'pr':
              router.push('/products')
              success('Navegación', 'Productos')
              break
            case 'i':
              router.push('/inventory')
              success('Navegación', 'Inventario')
              break
            case 'r':
              router.push('/reports')
              success('Navegación', 'Reportes')
              break
            case 'c':
              router.push('/cash/close')
              success('Navegación', 'Cierre de Caja')
              break
            case 'a':
              router.push('/chat')
              success('Navegación', 'Chat IA')
              break
            case 's':
              router.push('/settings')
              success('Navegación', 'Configuración')
              break
          }
        }

        // Listen for the next key press
        const handleNextKey = (nextEvent: KeyboardEvent) => {
          if (!nextEvent.metaKey && !nextEvent.ctrlKey) {
            handleNavigation(nextEvent.key)
          }
          document.removeEventListener('keydown', handleNextKey)
        }

        document.addEventListener('keydown', handleNextKey, { once: true })
        return
      }

      // Help: ?
      if (e.key === '?' && !e.metaKey && !e.ctrlKey) {
        e.preventDefault()
        showKeyboardShortcuts()
        return
      }

      // Escape: Close modals/popups
      if (e.key === 'Escape') {
        // This will be handled by individual components
        return
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [router, onSearch, onCompleteSale, onCommandPalette, success])

  const showKeyboardShortcuts = () => {
    const shortcuts = [
      { key: '⌘/Ctrl + K', description: 'Abrir command palette' },
      { key: '/', description: 'Buscador rápido' },
      { key: 'Enter', description: 'Completar venta (en POS)' },
      { key: 'g + d', description: 'Ir a Dashboard' },
      { key: 'g + p', description: 'Ir a POS' },
      { key: 'g + pr', description: 'Ir a Productos' },
      { key: 'g + i', description: 'Ir a Inventario' },
      { key: 'g + r', description: 'Ir a Reportes' },
      { key: 'g + c', description: 'Ir a Cierre de Caja' },
      { key: 'g + a', description: 'Ir a Chat IA' },
      { key: 'g + s', description: 'Ir a Configuración' },
      { key: '?', description: 'Mostrar atajos de teclado' },
      { key: 'Esc', description: 'Cerrar modales/popups' }
    ]

    // Create a modal to show shortcuts
    const modal = document.createElement('div')
    modal.className = 'fixed inset-0 bg-black/50 backdrop-blur-sm z-100 flex items-center justify-center p-4'
    modal.innerHTML = `
      <div class="bg-card rounded-2xl shadow-glow-xl max-w-md w-full p-6">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-lg font-semibold text-foreground">Atajos de Teclado</h3>
          <button class="text-muted-foreground hover:text-foreground" onclick="this.closest('.fixed').remove()">
            ✕
          </button>
        </div>
        <div class="space-y-3">
          ${shortcuts.map(shortcut => `
            <div class="flex justify-between items-center">
              <span class="text-sm text-foreground">${shortcut.description}</span>
              <kbd class="px-2 py-1 text-xs font-medium bg-muted rounded">${shortcut.key}</kbd>
            </div>
          `).join('')}
        </div>
      </div>
    `

    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.remove()
      }
    })

    document.body.appendChild(modal)
  }

  return null
}

// Hook for easy usage
export function useKeyboardShortcuts(props: KeyboardShortcutsProps) {
  useEffect(() => {
    KeyboardShortcuts(props)
  }, [props])
}

