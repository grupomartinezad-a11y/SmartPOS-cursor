'use client'

import { useState, useEffect } from 'react'
import {
  CheckCircleIcon,
  ExclamationTriangleIcon,
  XCircleIcon,
  XMarkIcon,
  ArrowUturnLeftIcon
} from '@heroicons/react/24/outline'

export interface ToastProps {
  id: string
  type: 'success' | 'error' | 'warning' | 'info'
  title: string
  message?: string
  duration?: number
  onUndo?: () => void
  onClose: (id: string) => void
}

export function Toast({ 
  id, 
  type, 
  title, 
  message, 
  duration = 5000, 
  onUndo, 
  onClose 
}: ToastProps) {
  const [isVisible, setIsVisible] = useState(false)
  const [progress, setProgress] = useState(100)

  useEffect(() => {
    setIsVisible(true)
    
    if (duration > 0) {
      const startTime = Date.now()
      const endTime = startTime + duration
      
      const updateProgress = () => {
        const now = Date.now()
        const remaining = Math.max(0, endTime - now)
        const newProgress = (remaining / duration) * 100
        
        setProgress(newProgress)
        
        if (remaining > 0) {
          requestAnimationFrame(updateProgress)
        } else {
          handleClose()
        }
      }
      
      requestAnimationFrame(updateProgress)
    }
  }, [duration])

  const handleClose = () => {
    setIsVisible(false)
    setTimeout(() => onClose(id), 300)
  }

  const handleUndo = () => {
    onUndo?.()
    handleClose()
  }

  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircleIcon className="h-6 w-6 text-success-500" />
      case 'error':
        return <XCircleIcon className="h-6 w-6 text-error-500" />
      case 'warning':
        return <ExclamationTriangleIcon className="h-6 w-6 text-warning-500" />
      default:
        return <CheckCircleIcon className="h-6 w-6 text-primary-500" />
    }
  }

  const getToastClasses = () => {
    const baseClasses = 'toast animate-slide-up'
    switch (type) {
      case 'success':
        return `${baseClasses} toast-success`
      case 'error':
        return `${baseClasses} toast-error`
      case 'warning':
        return `${baseClasses} toast-warning`
      default:
        return baseClasses
    }
  }

  return (
    <div className={getToastClasses()}>
      <div className="flex items-start space-x-3">
        {getIcon()}
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-foreground">{title}</h4>
          {message && (
            <p className="text-sm text-muted-foreground mt-1">{message}</p>
          )}
        </div>
        <div className="flex items-center space-x-2">
          {onUndo && (
            <button
              onClick={handleUndo}
              className="p-1 rounded-full hover:bg-accent transition-colors text-muted-foreground hover:text-foreground"
              title="Deshacer"
            >
              <ArrowUturnLeftIcon className="h-4 w-4" />
            </button>
          )}
          <button
            onClick={handleClose}
            className="p-1 rounded-full hover:bg-accent transition-colors text-muted-foreground hover:text-foreground"
          >
            <XMarkIcon className="h-4 w-4" />
          </button>
        </div>
      </div>
      
      {/* Progress bar */}
      {duration > 0 && (
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-muted rounded-b-2xl overflow-hidden">
          <div 
            className="h-full bg-current transition-all duration-100 ease-linear"
            style={{ 
              width: `${progress}%`,
              color: type === 'success' ? 'rgb(34 197 94)' : 
                     type === 'error' ? 'rgb(239 68 68)' : 
                     type === 'warning' ? 'rgb(245 158 11)' : 
                     'rgb(79 139 255)'
            }}
          />
        </div>
      )}
    </div>
  )
}

// Toast container and manager
interface ToastContainerProps {
  toasts: ToastProps[]
  onClose: (id: string) => void
}

export function ToastContainer({ toasts, onClose }: ToastContainerProps) {
  return (
    <div className="fixed bottom-4 right-4 space-y-2 z-100">
      {toasts.map(toast => (
        <Toast
          key={toast.id}
          {...toast}
          onClose={onClose}
        />
      ))}
    </div>
  )
}

// Toast hook for easy usage
export function useToast() {
  const [toasts, setToasts] = useState<ToastProps[]>([])

  const addToast = (toast: Omit<ToastProps, 'id' | 'onClose'>) => {
    const id = Math.random().toString(36).substr(2, 9)
    const newToast = { ...toast, id, onClose: removeToast }
    setToasts(prev => [...prev, newToast])
  }

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id))
  }

  const success = (title: string, message?: string, options?: Partial<ToastProps>) => {
    addToast({ type: 'success', title, message, ...options })
  }

  const error = (title: string, message?: string, options?: Partial<ToastProps>) => {
    addToast({ type: 'error', title, message, ...options })
  }

  const warning = (title: string, message?: string, options?: Partial<ToastProps>) => {
    addToast({ type: 'warning', title, message, ...options })
  }

  const info = (title: string, message?: string, options?: Partial<ToastProps>) => {
    addToast({ type: 'info', title, message, ...options })
  }

  return {
    toasts,
    success,
    error,
    warning,
    info,
    removeToast
  }
}

