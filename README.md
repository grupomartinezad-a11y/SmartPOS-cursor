# SmartPOS - Sistema de Punto de Venta

Sistema de POS multitenant moderno para Venezuela con diseño dark mode y experiencia de usuario optimizada.

## 🎨 Características de UI/UX

### Tema y Estilo
- **Dark Mode por defecto** con opción Light
- **Paleta de colores moderna:**
  - Fondo: `#0B0F1A`
  - Superficies: `#0F1629`
  - Primario: `#4F8BFF` con efectos glow
  - Secundarios: Turquesa, Verde éxito, Amarillo alerta, Rojo error
- **Tipografía Inter** con tamaños optimizados (16px base, 18-20px en POS)
- **Bordes redondeados 2xl** y glassmorphism moderado
- **Sombras suaves** y efectos glow en botones y tarjetas

### Layout General
- **Sidebar izquierda fija** con navegación completa
- **Topbar** con selector de tienda, buscador global y usuario
- **Command Palette** (⌘/Ctrl + K) con accesos rápidos
- **Diseño responsive** mobile-first

### Pantallas Principales

#### 🛒 POS (Punto de Venta)
- **Buscador XL** con soporte para scanner de códigos de barras
- **Grid/lista de productos** con animaciones suaves
- **Carrito fijo a la derecha** con totales USD y Bs visibles
- **Botón Cobrar con glow** (Enter)
- **Nota de tasa BCV** en tiempo real

#### 📦 Productos
- **Tabla moderna** con SKU, precio USD, stock
- **Panel lateral (sheet)** para CRUD de productos
- **Botón "Nuevo"** con animaciones
- **Búsqueda avanzada** y filtros

#### 📊 Inventario
- **Alertas visuales** (badge Bajo/Crítico)
- **Traspasos entre tiendas** con modal de confirmación
- **Filtros por tienda** y estado de stock
- **Resumen de alertas** en tiempo real

#### 📈 Reportes
- **4 KPIs principales** en tarjetas glow
- **Gráficas simples** (ventas hoy, ticket promedio, top productos)
- **Ventas por tienda** con visualización
- **Exportación de datos**

#### 💰 Cierres de Caja
- **Formulario de arqueo** completo
- **Exportación CSV/PDF**
- **Cálculo automático** de diferencias
- **Notas y observaciones**

#### 🤖 Chat IA
- **Panel lateral derecho** con prompts sugeridos
- **Resultados en tarjetas** (SQL/CSV)
- **Exportación directa** de consultas
- **Asistente inteligente** para análisis

### UX y Accesibilidad

#### Estados de Carga
- **Skeletons animados** para todos los componentes
- **Loading spinners** con animaciones suaves
- **Estados de error** claros y descriptivos

#### Notificaciones
- **Toasts de éxito** con opción deshacer
- **Mensajes de error** contextuales
- **Animaciones de entrada/salida**

#### Atajos de Teclado
- `/` - Buscador rápido
- `Enter` - Cobrar (en POS)
- `⌘/Ctrl + K` - Command palette
- `g + d` - Dashboard
- `g + p` - Productos
- `g + i` - Inventario
- `g + r` - Reportes
- `g + c` - Cierre de caja
- `g + a` - Chat IA
- `g + s` - Configuración
- `?` - Mostrar atajos
- `Esc` - Cerrar modales

### Micro-interacciones
- **Animaciones suaves** con framer-motion
- **Hover con elevación** sutil
- **Transiciones fluidas** entre estados
- **Respeto por prefers-reduced-motion**

### Componentes Específicos

#### Botones
- **Tamaños grandes** en POS (56px+)
- **Efectos glow** en botones primarios
- **Estados hover/active** con feedback visual
- **Focus ring** accesible

#### Inputs
- **Focus ring con glow** en todos los inputs
- **Estados de validación** claros
- **Placeholders informativos**
- **Autocompletado** inteligente

#### Tablas
- **Diseño moderno** con hover states
- **Ordenamiento** visual
- **Filtros integrados**
- **Paginación** suave

#### Modales y Sheets
- **Animaciones de entrada/salida**
- **Backdrop blur** para foco
- **Cierre con Escape**
- **Responsive design**

## 🚀 Tecnologías

- **Next.js 14** con App Router
- **TypeScript** para type safety
- **Tailwind CSS** para estilos
- **Framer Motion** para animaciones
- **Supabase** para backend
- **Heroicons** para iconografía

## 📱 Responsive Design

- **Mobile-first** approach
- **Breakpoints optimizados** para tablets y desktop
- **Touch-friendly** en dispositivos móviles
- **Adaptive layouts** para diferentes pantallas

## 🎯 Características Destacadas

### Command Palette
Búsqueda global con accesos rápidos a todas las funcionalidades del sistema.

### Sistema de Temas
Cambio dinámico entre dark y light mode con persistencia de preferencias.

### Animaciones Optimizadas
Micro-interacciones que mejoran la experiencia sin comprometer el rendimiento.

### Accesibilidad
- Soporte completo para navegación por teclado
- Focus management
- Screen reader friendly
- High contrast mode support

## 🔧 Instalación

```bash
npm install
npm run dev
```

## 📋 Próximas Mejoras

- [ ] Modo offline para POS
- [ ] Integración con impresoras térmicas
- [ ] Dashboard personalizable
- [ ] Reportes avanzados con gráficas
- [ ] Integración con sistemas de pago
- [ ] App móvil nativa

---

Desarrollado con ❤️ para el mercado venezolano


