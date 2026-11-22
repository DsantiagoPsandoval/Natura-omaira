# Natura Omaira Beauty Store — E-Commerce Profesional & Consultoría de Belleza (Colombia)

Tienda virtual moderna, elegante y orientada a la conversión para consultoría de belleza independiente de productos **Natura en Colombia**, **100% libre de bases de datos externas** (sin costos ni configuraciones de servidores de bases de datos).

Todos los productos, precios, descuentos, banners y datos de la tienda se gestionan directamente en el proyecto ([`src/data/initialCatalog.ts`](file:///c:/Users/danis/OneDrive/Desktop/natura%20omaira/src/data/initialCatalog.ts) o desde el panel `/admin`), y todos los pedidos se envían con su resumen completo directamente al **WhatsApp de la asesora**.

---

## 1. ¿Cómo Cambiar Productos, Precios, Promociones y Datos Manualmente?

Tienes dos formas muy sencillas de hacerlo sin base de datos:

### Opción A: Editando directamente el archivo del catálogo ([`src/data/initialCatalog.ts`](file:///c:/Users/danis/OneDrive/Desktop/natura%20omaira/src/data/initialCatalog.ts))
En [`src/data/initialCatalog.ts`](file:///c:/Users/danis/OneDrive/Desktop/natura%20omaira/src/data/initialCatalog.ts) están claramente organizados:
1. **`INITIAL_SETTINGS`**:
   - Tu número de WhatsApp (`whatsappNumber: '573XXXXXXXXX'`).
   - El nombre de tu tienda, horarios y redes sociales.
   - Tus datos bancarios reales para transferencias (`bankAccount`: Bancolombia, Nequi, Davivienda, llave Bre-B, titular, etc.).
   - Los costos y tiempos de envío (`shipping`: 5 a 9 días calendario).
   - Tus datos legales para las políticas de privacidad y términos (`legal`).
2. **`INITIAL_BANNERS`**:
   - Los banners grandes de la portada con sus títulos, textos y fotografías.
3. **`INITIAL_PRODUCTS`**:
   - La lista de productos con su `reference`, `name`, `brandLine`, `category`, `subcategory`, `regularPrice` (en COP), `promoPrice` (en COP o `null` si no tiene descuento), `stock` e `images`.
   - **Nota:** Si cambias `regularPrice` o `promoPrice` en [`src/data/initialCatalog.ts`](file:///c:/Users/danis/OneDrive/Desktop/natura%20omaira/src/data/initialCatalog.ts), el porcentaje de descuento (20%, 30%, 40%, 50%) se calcula solo.

### Opción B: Desde el Panel Administrativo (`/admin`)
- Entra a `/admin` con el correo `admin@naturaomaira.co` y contraseña `NaturaOmaira2026!`.
- Allí puedes probar y editar productos, precios, banners y configuración visualmente. Si editas el archivo [`src/data/initialCatalog.ts`](file:///c:/Users/danis/OneDrive/Desktop/natura%20omaira/src/data/initialCatalog.ts) y quieres ver reflejados de inmediato los datos del archivo, puedes usar la función de restaurar catálogo desde el archivo base.

---

## 2. Cómo Iniciar la Tienda

1. **En modo desarrollo:**
   ```powershell
   npm.cmd run dev
   ```
2. **Para compilar la versión lista para subir a internet (hosting estático como Netlify, Vercel o GitHub Pages):**
   ```powershell
   npm.cmd run build
   ```
