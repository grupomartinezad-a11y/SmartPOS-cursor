'use client'

import { useState, useEffect, useRef } from 'react'
import Layout from '@/components/layout/Layout'

interface Message {
  id: string
  type: 'user' | 'assistant'
  content: string
  timestamp: Date
  isLoading?: boolean
}

interface SuggestedPrompt {
  id: string
  title: string
  description: string
  prompt: string
  category: 'analytics' | 'inventory' | 'sales' | 'reports'
  icon: string
}

interface QueryResult {
  type: 'sql' | 'csv' | 'chart' | 'text'
  title: string
  content: string
  data?: any
  actions?: string[]
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [showSidebar, setShowSidebar] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const suggestedPrompts: SuggestedPrompt[] = [
    {
      id: '1',
      title: 'Top Productos',
      description: 'Ver los productos más vendidos del mes',
      prompt: 'Muéstrame los 10 productos más vendidos del mes actual con sus ventas totales y ganancias',
      category: 'analytics',
      icon: '📊'
    },
    {
      id: '2',
      title: 'Stock Bajo',
      description: 'Productos con stock crítico',
      prompt: 'Lista todos los productos que tienen stock por debajo del mínimo establecido',
      category: 'inventory',
      icon: '⚠️'
    },
    {
      id: '3',
      title: 'Ventas por Tienda',
      description: 'Comparar rendimiento entre tiendas',
      prompt: 'Compara las ventas de todas las tiendas en los últimos 7 días',
      category: 'sales',
      icon: '🏪'
    },
    {
      id: '4',
      title: 'Análisis de Tendencias',
      description: 'Tendencias de ventas semanales',
      prompt: 'Analiza las tendencias de ventas de los últimos 30 días y identifica patrones',
      category: 'analytics',
      icon: '📈'
    },
    {
      id: '5',
      title: 'Productos Sin Movimiento',
      description: 'Productos que no se han vendido',
      prompt: 'Encuentra productos que no han tenido ventas en los últimos 30 días',
      category: 'inventory',
      icon: '📦'
    },
    {
      id: '6',
      title: 'Reporte de Cierres',
      description: 'Resumen de cierres de caja',
      prompt: 'Genera un reporte de todos los cierres de caja de la semana con totales y diferencias',
      category: 'reports',
      icon: '💰'
    },
    {
      id: '7',
      title: 'Predicción de Ventas',
      description: 'Pronóstico para el próximo mes',
      prompt: 'Basándote en los datos históricos, predice las ventas esperadas para el próximo mes',
      category: 'analytics',
      icon: '🔮'
    },
    {
      id: '8',
      title: 'Optimización de Inventario',
      description: 'Sugerencias de reabastecimiento',
      prompt: 'Sugiere qué productos deberían reabastecerse basándote en las ventas recientes',
      category: 'inventory',
      icon: '🔄'
    }
  ]

  const categories = [
    { id: 'all', name: 'Todos', icon: '🔍' },
    { id: 'analytics', name: 'Analytics', icon: '📊' },
    { id: 'inventory', name: 'Inventario', icon: '📦' },
    { id: 'sales', name: 'Ventas', icon: '💰' },
    { id: 'reports', name: 'Reportes', icon: '📋' }
  ]

  const filteredPrompts = selectedCategory === 'all' 
    ? suggestedPrompts 
    : suggestedPrompts.filter(p => p.category === selectedCategory)

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleSendMessage = async (content: string) => {
    if (!content.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: content.trim(),
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInputValue('')
    setIsLoading(true)

    // Simulate AI response
    setTimeout(() => {
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: generateAIResponse(content),
        timestamp: new Date()
      }
      setMessages(prev => [...prev, assistantMessage])
      setIsLoading(false)
    }, 2000)
  }

  const generateAIResponse = (userInput: string): string => {
    const responses = [
      {
        type: 'sql',
        title: 'Consulta SQL',
        content: `SELECT p.name, p.sku, SUM(s.quantity) as total_sold, SUM(s.quantity * s.price) as total_revenue
FROM products p
JOIN sales s ON p.id = s.product_id
WHERE s.created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
GROUP BY p.id, p.name, p.sku
ORDER BY total_sold DESC
LIMIT 10;`,
        actions: ['Ver SQL', 'Exportar CSV', 'Ejecutar']
      },
      {
        type: 'chart',
        title: 'Gráfico de Ventas',
        content: 'Gráfico de líneas mostrando las ventas diarias de los últimos 30 días con tendencia ascendente',
        actions: ['Ver Gráfico', 'Descargar PNG', 'Compartir']
      },
      {
        type: 'text',
        title: 'Análisis',
        content: 'Basándome en los datos, he identificado que los productos electrónicos representan el 65% de las ventas totales. Los días con mayor actividad son martes y jueves. Recomiendo aumentar el stock de laptops y monitores.',
        actions: ['Copiar', 'Guardar']
      }
    ]

    const randomResponse = responses[Math.floor(Math.random() * responses.length)]
    return JSON.stringify(randomResponse)
  }

  const handlePromptClick = (prompt: SuggestedPrompt) => {
    handleSendMessage(prompt.prompt)
  }

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('es-VE', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const renderMessage = (message: Message) => {
    if (message.type === 'user') {
      return (
        <div key={message.id} className="flex justify-end mb-4">
          <div className="bg-blue-500 text-white px-4 py-3 rounded-2xl max-w-[80%] shadow-md">
            <p className="text-sm">{message.content}</p>
            <p className="text-xs opacity-70 mt-1">{formatTime(message.timestamp)}</p>
          </div>
        </div>
      )
    } else {
      try {
        const result: QueryResult = JSON.parse(message.content)
        return (
          <div key={message.id} className="flex justify-start mb-4">
            <div className="bg-card border border-border px-4 py-3 rounded-2xl max-w-[80%] shadow-md">
              <div className="flex items-center space-x-2 mb-2">
                <span className="text-lg">🤖</span>
                <h4 className="font-semibold text-foreground">{result.title}</h4>
              </div>
              
              {result.type === 'sql' && (
                <div className="bg-gray-900 text-green-400 p-3 rounded-xl font-mono text-sm overflow-x-auto mb-3">
                  <pre>{result.content}</pre>
                </div>
              )}
              
              {result.type === 'chart' && (
                <div className="bg-gradient-to-r from-blue-500 to-purple-500 p-4 rounded-xl text-white mb-3">
                  <div className="flex items-center justify-center h-32">
                    <span className="text-4xl">📈</span>
                  </div>
                  <p className="text-center text-sm">{result.content}</p>
                </div>
              )}
              
              {result.type === 'text' && (
                <p className="text-foreground mb-3">{result.content}</p>
              )}
              
              {result.actions && (
                <div className="flex flex-wrap gap-2">
                  {result.actions.map((action, index) => (
                    <button
                      key={index}
                      className="px-3 py-1 bg-blue-100 text-blue-600 rounded-xl text-xs font-medium hover:bg-blue-200 transition-colors"
                    >
                      {action}
                    </button>
                  ))}
                </div>
              )}
              
              <p className="text-xs text-muted-foreground mt-2">{formatTime(message.timestamp)}</p>
            </div>
          </div>
        )
      } catch {
        return (
          <div key={message.id} className="flex justify-start mb-4">
            <div className="bg-card border border-border px-4 py-3 rounded-2xl max-w-[80%] shadow-md">
              <p className="text-foreground">{message.content}</p>
              <p className="text-xs text-muted-foreground mt-1">{formatTime(message.timestamp)}</p>
            </div>
          </div>
        )
      }
    }
  }

  return (
    <Layout>
      <div className="h-[calc(100vh-8rem)] flex bg-background">
        {/* Sidebar */}
        <div className={`${showSidebar ? 'w-80' : 'w-0'} bg-card border-r border-border transition-all duration-300 overflow-hidden`}>
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-foreground">Chat IA</h2>
              <button
                onClick={() => setShowSidebar(false)}
                className="lg:hidden p-2 rounded-2xl hover:bg-accent transition-colors"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Category Filter */}
            <div className="mb-6">
              <div className="flex flex-wrap gap-2">
                {categories.map(category => (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id)}
                    className={`px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                      selectedCategory === category.id
                        ? 'bg-blue-500 text-white'
                        : 'bg-accent text-foreground hover:bg-accent/80'
                    }`}
                  >
                    <span className="mr-1">{category.icon}</span>
                    {category.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Suggested Prompts */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-foreground mb-3">Prompts Sugeridos</h3>
              {filteredPrompts.map(prompt => (
                <div
                  key={prompt.id}
                  onClick={() => handlePromptClick(prompt)}
                  className="p-3 bg-accent/20 rounded-2xl cursor-pointer hover:bg-accent/40 transition-all duration-200 border border-transparent hover:border-border"
                >
                  <div className="flex items-start space-x-3">
                    <span className="text-xl">{prompt.icon}</span>
                    <div className="flex-1">
                      <h4 className="text-sm font-semibold text-foreground">{prompt.title}</h4>
                      <p className="text-xs text-muted-foreground mt-1">{prompt.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col">
          {/* Header */}
          <div className="p-6 border-b border-border bg-card">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                {!showSidebar && (
                  <button
                    onClick={() => setShowSidebar(true)}
                    className="p-2 rounded-2xl hover:bg-accent transition-colors"
                  >
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                  </button>
                )}
                <div>
                  <h1 className="text-xl font-bold text-foreground">Asistente IA</h1>
                  <p className="text-sm text-muted-foreground">Pregunta sobre tus datos y obtén insights</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <div className="flex items-center space-x-1 text-sm text-muted-foreground">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span>Conectado</span>
                </div>
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-auto p-6 space-y-4">
            {messages.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">🤖</span>
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">¡Hola! Soy tu asistente IA</h3>
                <p className="text-muted-foreground mb-6">
                  Puedo ayudarte a analizar datos, generar reportes y responder preguntas sobre tu negocio
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto">
                  {suggestedPrompts.slice(0, 4).map(prompt => (
                    <div
                      key={prompt.id}
                      onClick={() => handlePromptClick(prompt)}
                      className="p-4 bg-card border border-border rounded-2xl cursor-pointer hover:shadow-md transition-all duration-200"
                    >
                      <div className="flex items-center space-x-3">
                        <span className="text-xl">{prompt.icon}</span>
                        <div>
                          <h4 className="font-medium text-foreground">{prompt.title}</h4>
                          <p className="text-sm text-muted-foreground">{prompt.description}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {messages.map(renderMessage)}
                {isLoading && (
                  <div className="flex justify-start mb-4">
                    <div className="bg-card border border-border px-4 py-3 rounded-2xl shadow-md">
                      <div className="flex items-center space-x-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-blue-500 border-t-transparent"></div>
                        <span className="text-sm text-muted-foreground">Pensando...</span>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-6 border-t border-border bg-card">
            <div className="flex items-end space-x-4">
              <div className="flex-1 relative">
                <textarea
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault()
                      handleSendMessage(inputValue)
                    }
                  }}
                  placeholder="Escribe tu pregunta aquí... (Enter para enviar, Shift+Enter para nueva línea)"
                  className="w-full px-4 py-3 bg-background border border-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 resize-none"
                  rows={1}
                  style={{ minHeight: '48px', maxHeight: '120px' }}
                />
              </div>
              <button
                onClick={() => handleSendMessage(inputValue)}
                disabled={!inputValue.trim() || isLoading}
                className="bg-blue-500 hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-white p-3 rounded-2xl transition-all duration-200 flex items-center justify-center"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </div>
            
            <div className="flex items-center justify-between mt-3 text-xs text-muted-foreground">
              <span>Presiona Enter para enviar</span>
              <span>{inputValue.length} caracteres</span>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}
