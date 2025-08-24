'use client'

interface SkeletonProps {
  className?: string
  variant?: 'text' | 'circle' | 'rectangular' | 'card'
  lines?: number
  width?: string | number
  height?: string | number
}

export function Skeleton({ 
  className = '', 
  variant = 'text', 
  lines = 1, 
  width, 
  height 
}: SkeletonProps) {
  const getVariantClasses = () => {
    switch (variant) {
      case 'circle':
        return 'skeleton-circle'
      case 'rectangular':
        return 'skeleton'
      case 'card':
        return 'skeleton card p-4 space-y-3'
      default:
        return 'skeleton-text'
    }
  }

  const getDimensions = () => {
    if (width && height) {
      return { width: typeof width === 'number' ? `${width}px` : width, height: typeof height === 'number' ? `${height}px` : height }
    }
    return {}
  }

  if (variant === 'text' && lines > 1) {
    return (
      <div className={`space-y-2 ${className}`}>
        {Array.from({ length: lines }).map((_, index) => (
          <div
            key={index}
            className={`skeleton-text ${index === lines - 1 ? 'w-3/4' : ''}`}
            style={getDimensions()}
          />
        ))}
      </div>
    )
  }

  return (
    <div
      className={`${getVariantClasses()} ${className}`}
      style={getDimensions()}
    />
  )
}

// Specific skeleton components
export function ProductCardSkeleton() {
  return (
    <div className="card p-4 space-y-3">
      <div className="flex items-start justify-between">
        <Skeleton className="w-3/4 h-5" />
        <Skeleton variant="circle" className="w-5 h-5" />
      </div>
      <Skeleton className="w-1/2 h-4" />
      <Skeleton className="w-1/3 h-6" />
    </div>
  )
}

export function CartItemSkeleton() {
  return (
    <div className="card p-4 space-y-3">
      <div className="flex justify-between items-start">
        <div className="flex-1 space-y-2">
          <Skeleton className="w-3/4 h-5" />
          <Skeleton className="w-1/2 h-4" />
          <Skeleton className="w-1/3 h-4" />
        </div>
        <Skeleton variant="circle" className="w-8 h-8" />
      </div>
      <div className="flex items-center space-x-3">
        <Skeleton className="w-20 h-8" />
        <Skeleton className="flex-1 h-8" />
      </div>
      <Skeleton className="w-1/4 h-6 ml-auto" />
    </div>
  )
}

export function TableSkeleton({ rows = 5, columns = 4 }: { rows?: number; columns?: number }) {
  return (
    <div className="card overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between">
          <Skeleton className="w-48 h-6" />
          <Skeleton className="w-24 h-10" />
        </div>
      </div>
      
      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-muted/20">
            <tr>
              {Array.from({ length: columns }).map((_, index) => (
                <th key={index} className="p-4 text-left">
                  <Skeleton className="w-20 h-4" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: rows }).map((_, rowIndex) => (
              <tr key={rowIndex} className="border-b border-border">
                {Array.from({ length: columns }).map((_, colIndex) => (
                  <td key={colIndex} className="p-4">
                    <Skeleton className="w-24 h-4" />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="card-glow p-6">
            <div className="flex items-center justify-between mb-4">
              <Skeleton variant="circle" className="w-12 h-12" />
              <Skeleton className="w-16 h-4" />
            </div>
            <Skeleton className="w-3/4 h-8 mb-2" />
            <Skeleton className="w-1/2 h-4" />
          </div>
        ))}
      </div>
      
      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <Skeleton className="w-32 h-6 mb-4" />
          <Skeleton className="w-full h-64" />
        </div>
        <div className="card p-6">
          <Skeleton className="w-32 h-6 mb-4" />
          <Skeleton className="w-full h-64" />
        </div>
      </div>
    </div>
  )
}

export function SidebarSkeleton() {
  return (
    <div className="w-80 bg-card border-r border-border flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-border">
        <div className="flex items-center space-x-3">
          <Skeleton variant="circle" className="w-8 h-8" />
          <div className="space-y-2">
            <Skeleton className="w-24 h-5" />
            <Skeleton className="w-32 h-4" />
          </div>
        </div>
      </div>
      
      {/* Navigation */}
      <div className="flex-1 p-4 space-y-2">
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="flex items-center space-x-3 p-3 rounded-2xl">
            <Skeleton variant="circle" className="w-5 h-5" />
            <Skeleton className="w-24 h-4" />
          </div>
        ))}
      </div>
      
      {/* User section */}
      <div className="p-4 border-t border-border">
        <div className="flex items-center space-x-3 mb-4 p-3 rounded-2xl">
          <Skeleton variant="circle" className="w-10 h-10" />
          <div className="space-y-2">
            <Skeleton className="w-32 h-4" />
            <Skeleton className="w-24 h-3" />
          </div>
        </div>
        <Skeleton className="w-full h-10 rounded-2xl" />
      </div>
    </div>
  )
}

