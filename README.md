# Natura Omaira Beauty Store — E-Commerce Profesional & Consultoría de Belleza (Colombia)

Plataforma de comercio electrónico moderna, elegante y orientada a la conversión, desarrollada para consultoría de belleza independiente de productos **Natura en Colombia**.

Combina una **Landing Page publicitaria de alto impacto**, **catálogo comercial avanzado con filtros multicriterio**, **sección de ofertas por niveles reales de descuento (20%, 30%, 40%, 50%)**, **carrito de compras persistente**, **checkout adaptado a Colombia**, **pago contraentrega y por transferencia bancaria**, **integración con WhatsApp (`https://wa.me/`)**, **seguimiento privado de pedidos**, **6 páginas independientes de políticas legales colombianas** y **panel administrativo privado**.

---

## 1. Arquitectura y Tecnologías Utilizadas

- **Frontend:** React 18 + Vite + TypeScript.
- **Diseño y Estética:** Tailwind CSS con la paleta oficial solicitada:
  - Rosa pastel: `#F6DDE5`
  - Beige: `#F4EBDD`
  - Crema: `#FFF9F2`
  - Verde salvia: `#A8B5A0`
  - Blanco: `#FFFFFF`
  - Café: `#57463F`
  - Rosa acento: `#D99AAE`
- **Tipografías:** *Cormorant Garamond* (títulos editoriales elegantes) y *Plus Jakarta Sans* (lectura limpia y moderna).
- **Iconografía:** `lucide-react`.
- **Enrutamiento:** `react-router-dom` con rutas amigables (`/`, `/producto/:slug`, `/checkout`, `/seguimiento`, `/politicas/:policySlug`, `/admin`).
- **Base de Datos y Backend:** Esquema PostgreSQL + Supabase Auth + Políticas Row Level Security (RLS) y función RPC segura en [`supabase/schema.sql`](file:///c:/Users/danis/OneDrive/Desktop/natura%20omaira/supabase/schema.sql), con persistencia local automática para desarrollo y pruebas inmediatas.

---

## 2. Guía de Configuración Paso a Paso

### A. Cómo Configurar WhatsApp
1. Ingresa al **Panel Administrativo** (`/admin`) e inicia sesión.
2. Dirígete a la pestaña **Configuración, Pagos y Legal**.
3. En el campo **Número de WhatsApp Oficial**, escribe tu número celular colombiano con el código de país `57` sin espacios ni símbolos (ejemplo: `573101234567`).
4. Haz clic en **Guardar Toda la Configuración**.
5. Todos los botones de compra, envío de comprobantes, consultas de productos y el botón flotante utilizarán automáticamente tu número con `https://wa.me/` y `encodeURIComponent`.

### B. Cómo Configurar los Métodos de Pago (Contraentrega y Transferencia Bancaria)
En **Panel Administrativo > Configuración, Pagos y Legal > Sección 2**:
- Puedes activar o desactivar **Pago Contraentrega** y **Pago por Transferencia Bancaria**.
- Para **Transferencia Bancaria**, configura tus datos reales (no vienen cuentas inventadas):
  - **Banco o Entidad:** (ej. Bancolombia, Nequi, Davivienda, Banco de Bogotá, Daviplata).
  - **Tipo de Cuenta:** Ahorros, Corriente o Depósito de bajo monto.
  - **Número de Cuenta:** Tu número real.
  - **Nombre del Titular:** Nombre completo del titular.
  - **Documento del Titular:** (Opcional, solo si se requiere para transferir).
  - **Llave Bre-B / Transfiya:** (Opcional).
- **Regla de negocio:** Ningún pedido por transferencia se marca como pagado automáticamente. Permanece en estado **"Pendiente de pago"** hasta que el cliente envíe el comprobante por WhatsApp y la administradora presione **"✓ Confirmar Transferencia Recibida"** en el módulo de Pedidos.

### C. Cómo Gestionar Productos, Precios y Promociones
En **Panel Administrativo > Productos** y **Promociones y Banners**:
- Haz clic en **Crear Nuevo Producto** o en **Editar** sobre cualquier referencia existente.
- Todos los precios están en **Pesos Colombianos (COP)**.
- Si ingresas un **Precio Promocional** menor al **Precio Normal**, el sistema calcula automáticamente el porcentaje exacto de descuento y lo clasifica en la sección de ofertas (20%, 30%, 40%, 50%).
- Puedes subir fotografías directamente desde tu computador o mediante URL, definir fecha de vigencia de la promoción y controlar el stock disponible.

### D. Cómo Configurar Costos de Envío y Tiempo Estimado de Entrega
- El tiempo estimado de entrega está configurado de forma visible en toda la tienda: **"Entre 5 y 9 días calendario desde la confirmación de la compra"** (portada, ficha de producto, carrito, checkout, mensaje de WhatsApp, seguimiento y políticas).
- En **Panel Administrativo > Configuración > Sección 3**, puedes ajustar el costo base de envío en COP y los días estimados.

### E. Cómo Personalizar la Información Legal (Ley 1581 de 2012 y Ley 1480 de 2011)
Para cumplir con la normativa colombiana sin utilizar datos inventados:
1. Ve a **Panel Administrativo > Configuración, Pagos y Legal > Sección 4**.
2. Completa el **Nombre Completo o Razón Social del Responsable**, **C.C. o NIT**, **Correo Oficial para Protección de Datos y PQRS**, y **Domicilio / Ciudad en Colombia**.
3. Al guardar, las 6 páginas legales independientes (`/politicas/privacidad`, `/politicas/terminos`, `/politicas/envios`, `/politicas/cambios-y-garantias`, `/politicas/pagos`, `/politicas/cookies`) mostrarán inmediatamente tus datos oficiales.

### F. Cómo Conectar Supabase en Producción
1. Crea un proyecto en [Supabase](https://supabase.com/).
2. Abre el **SQL Editor** en Supabase y ejecuta completo el script [`supabase/schema.sql`](file:///c:/Users/danis/OneDrive/Desktop/natura%20omaira/supabase/schema.sql).
3. Copia `.env.example` a `.env` y configura `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`.

---

## 3. Seguridad Informática: Medidas Implementadas y Riesgos Pendientes

### Medidas Implementadas
- **Validación y recálculo de precios en la capa de servicio/servidor:** El carrito en `localStorage` almacena exclusivamente `productId` y `quantity`. Los precios unitarios, porcentajes de descuento, vigencia de promociones, subtotales y totales se recalculan siempre contra el catálogo oficial al crear el pedido, impidiendo manipulación de precios desde el navegador.
- **Sanitización contra XSS e inyección HTML:** Todas las entradas de cliente y administración pasan por `sanitizeText()`, eliminando etiquetas `< >`, esquemas `javascript:` y manejadores de eventos inline.
- **Rate Limiting:** Control de frecuencia de intentos en creación de pedidos (`create_order`), consulta de seguimiento (`track_order`) e inicio de sesión administrativo (`admin_login`) contra fuerza bruta y duplicación por múltiples clics.
- **Protección de Datos Personales en Seguimiento de Pedidos:** La consulta de estado exige la combinación exacta de **Número de Pedido + Teléfono Asociado**. En PostgreSQL (`supabase/schema.sql`), la tabla `orders` tiene bloqueado el `SELECT` público mediante RLS y expone únicamente la función RPC `track_order_secure`.
- **Cabeceras HTTP de Seguridad:** Configuradas en `vite.config.ts` (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`).
- **Separación de Consentimientos (Ley 1581 de 2012):** Casilla obligatoria de tratamiento de datos desmarcada por defecto y separada de la casilla opcional de publicidad comercial.

### Riesgos Pendientes y Recomendaciones para Despliegue en Producción
Ningún sistema informático es 100% invulnerable. Antes de salir a producción pública se recomienda:
1. **Conectar Supabase Auth con MFA (Autenticación Multifactor):** Activar Supabase en `.env` y habilitar 2FA para la cuenta de la administradora, reemplazando el modo de respaldo local.
2. **WAF y Rate Limiting en Borde (Cloudflare / Netlify / Vercel):** Configurar limitación de peticiones por IP a nivel de CDN/servidor y certificado TLS/HTTPS estricto (HSTS).
3. **Revisión Jurídica Final:** Completar los datos reales de identificación y domicilio del responsable del tratamiento en el Panel Administrativo antes de recibir tráfico real.
