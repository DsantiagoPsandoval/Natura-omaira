import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Lock,
  LogOut,
  Package,
  Sparkles,
  ShoppingBag,
  Settings,
  BarChart3,
  Plus,
  Edit3,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Truck,
  CreditCard,
  ShieldCheck,
  Image as ImageIcon,
  ArrowLeft,
  History,
  Upload,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductImage } from '../components/common/ProductImage';
import { BRAND_LINES, CATEGORIES } from '../data/initialCatalog';
import {
  AudienceType,
  CategoryId,
  FragranceType,
  HairType,
  OlfactoryFamily,
  OrderStatus,
  Product,
  PromotionalBanner,
  SkinType,
  StoreSettings,
} from '../types';
import {
  calculateDiscountPercent,
  formatCOP,
  getEffectiveUnitPrice,
  isPromoActive,
} from '../utils/securityAndFormat';

const ALL_ORDER_STATUSES: OrderStatus[] = [
  'Pedido recibido',
  'Pendiente de confirmación',
  'Pendiente de pago',
  'Pago verificado',
  'Pedido confirmado',
  'En preparación',
  'Enviado',
  'Entregado',
  'Cancelado',
];

export const AdminPage: React.FC = () => {
  const {
    isAdminAuthenticated,
    adminEmail,
    loginAdmin,
    logoutAdmin,
    products,
    banners,
    settings,
    adminOrders,
    auditLogs,
    saveProduct,
    deleteProduct,
    saveBanner,
    deleteBanner,
    updateOrderStatus,
    updateStoreSettings,
    resetDemoCatalogToDefaults,
  } = useStore();

  // Login Form States
  const [loginEmail, setLoginEmail] = useState('admin@naturaomaira.co');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);

  // Dashboard Active Module Tab
  const [activeTab, setActiveTab] = useState<
    'estadisticas' | 'pedidos' | 'productos' | 'promociones' | 'configuracion' | 'auditoria'
  >('estadisticas');

  // Toast feedback
  const [feedbackToast, setFeedbackToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setFeedbackToast(msg);
    setTimeout(() => setFeedbackToast(null), 3500);
  };

  // Product Form Modal / Drawer State
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isNewProductMode, setIsNewProductMode] = useState(false);

  // Banner Form State
  const [editingBanner, setEditingBanner] = useState<PromotionalBanner | null>(null);
  const [isNewBannerMode, setIsNewBannerMode] = useState(false);

  // Settings Editable Copy
  const [draftSettings, setDraftSettings] = useState<StoreSettings>(settings);

  // Order detail note state
  const [orderNoteInputs, setOrderNoteInputs] = useState<Record<string, string>>({});

  // =========================================================================
  // REAL DATABASE STATISTICS (Never uses fake or hardcoded numbers)
  // =========================================================================
  const realStats = useMemo(() => {
    const totalOrders = adminOrders.length;
    const validSalesOrders = adminOrders.filter((o) => o.status !== 'Cancelado');
    const totalSalesCOP = validSalesOrders.reduce((acc, o) => acc + o.total, 0);

    const pendingOrdersCount = adminOrders.filter((o) =>
      [
        'Pedido recibido',
        'Pendiente de confirmación',
        'Pendiente de pago',
        'En preparación',
      ].includes(o.status)
    ).length;

    const deliveredOrdersCount = adminOrders.filter(
      (o) => o.status === 'Entregado'
    ).length;

    const contraentregaCount = adminOrders.filter(
      (o) => o.paymentMethod === 'contraentrega'
    ).length;
    const transferenciaCount = adminOrders.filter(
      (o) => o.paymentMethod === 'transferencia'
    ).length;

    // Best-selling products computed strictly from actual orders
    const productSalesMap: Record<
      string,
      { name: string; reference: string; unitsSold: number; revenue: number }
    > = {};

    for (const order of validSalesOrders) {
      for (const item of order.items) {
        if (!productSalesMap[item.productId]) {
          productSalesMap[item.productId] = {
            name: item.name,
            reference: item.reference,
            unitsSold: 0,
            revenue: 0,
          };
        }
        productSalesMap[item.productId].unitsSold += item.quantity;
        productSalesMap[item.productId].revenue += item.subtotal;
      }
    }

    const topSellingProducts = Object.values(productSalesMap)
      .sort((a, b) => b.unitsSold - a.unitsSold)
      .slice(0, 5);

    return {
      totalOrders,
      totalSalesCOP,
      pendingOrdersCount,
      deliveredOrdersCount,
      contraentregaCount,
      transferenciaCount,
      topSellingProducts,
    };
  }, [adminOrders]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    const res = await loginAdmin(loginEmail, loginPassword);
    if (!res.success) {
      setLoginError(res.error || 'Credenciales inválidas.');
    } else {
      setDraftSettings(settings);
    }
  };

  const handleOpenNewProduct = () => {
    const newId = `prod-${Date.now()}`;
    setIsNewProductMode(true);
    setEditingProduct({
      id: newId,
      reference: `REF-${Math.floor(100 + Math.random() * 900)}`,
      name: '',
      slug: `producto-${Date.now()}`,
      brandLine: BRAND_LINES[0],
      category: 'perfumeria',
      subcategory: 'perfumes-femeninos',
      productType: 'Eau de Parfum',
      description: '',
      benefits: ['Fórmula vegana con ingredientes de origen natural.'],
      usageInstructions: '',
      volumeOrWeight: '100 ml',
      regularPrice: 85000,
      promoPrice: null,
      promoLabel: '',
      promoValidUntil: '2027-12-31',
      stock: 10,
      isAvailable: true,
      isFeatured: false,
      isNew: true,
      isBestSeller: false,
      images: [],
      audience: 'Femenino',
      olfactoryFamily: 'Floral',
      fragranceType: 'Eau de Parfum',
      skinType: 'Todo tipo de piel',
      hairType: 'No aplica',
      reviews: [],
      createdAt: new Date().toISOString(),
    });
  };

  const handleImageFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingProduct) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setEditingProduct({
          ...editingProduct,
          images: [reader.result as string, ...editingProduct.images],
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    const cleanSlug =
      editingProduct.name
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') || editingProduct.id;

    await saveProduct({ ...editingProduct, slug: cleanSlug }, isNewProductMode);
    setEditingProduct(null);
    showToast(
      isNewProductMode
        ? 'Producto creado exitosamente en el catálogo.'
        : 'Producto actualizado correctamente.'
    );
  };

  const handleSaveSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateStoreSettings(draftSettings);
    showToast('Configuración de la tienda actualizada con éxito.');
  };

  // =========================================================================
  // VIEW 1: INDEPENDENT ADMIN LOGIN
  // =========================================================================
  if (!isAdminAuthenticated) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <div className="bg-white rounded-[2.5rem] p-8 border border-beige-dark shadow-soft-lg space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-full bg-rose-pastel/70 text-coffee mx-auto flex items-center justify-center">
              <Lock className="w-6 h-6 text-rose-deep" />
            </div>
            <span className="text-xs font-bold uppercase tracking-widest text-sage-dark">
              Acceso Privado con Control de Rol
            </span>
            <h1 className="font-serif text-3xl font-bold text-coffee">
              Panel Administrativo
            </h1>
            <p className="text-xs text-coffee-light">
              Inicia sesión para gestionar productos, precios, promociones, pedidos, transferencias y configuración de {settings.storeName}.
            </p>
          </div>

          {loginError && (
            <div className="bg-red-50 border border-red-200 text-red-900 rounded-2xl p-3.5 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLoginSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-coffee mb-1.5">
                Correo Administrativo
              </label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-cream border border-beige-dark text-coffee focus:outline-none focus:border-rose-accent"
              />
            </div>

            <div>
              <label className="block font-bold text-coffee mb-1.5">
                Contraseña Administrativa
              </label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Ingresa tu contraseña"
                className="w-full px-4 py-3 rounded-xl bg-cream border border-beige-dark text-coffee focus:outline-none focus:border-rose-accent"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-coffee hover:bg-coffee-dark text-cream font-bold text-sm py-3.5 px-6 rounded-full shadow-sm transition-colors"
            >
              Ingresar al Panel Administrativo
            </button>
          </form>

          <div className="bg-cream rounded-2xl p-4 border border-beige-dark text-[11px] text-coffee-light space-y-1">
            <strong className="text-coffee block">
              Credenciales iniciales de configuración local:
            </strong>
            <p>
              Correo: <code className="font-mono text-coffee">admin@naturaomaira.co</code>
            </p>
            <p>
              Contraseña: <code className="font-mono text-coffee">NaturaOmaira2026!</code>
            </p>
            <p className="text-[10px] pt-1">
              (Configurables en variables de entorno <code>VITE_ADMIN_EMAIL</code> / <code>VITE_ADMIN_PASSWORD</code>. Tienda estática sin base de datos externa).
            </p>
          </div>

          <div className="text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-coffee hover:text-rose-deep"
            >
              <ArrowLeft className="w-4 h-4" />
              Volver a la tienda pública
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW 2: AUTHENTICATED ADMIN DASHBOARD
  // =========================================================================
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Top Admin Header */}
      <div className="bg-white rounded-3xl p-6 border border-beige-dark shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-sage-dark">
            <ShieldCheck className="w-4 h-4" />
            <span>Sesión Administrativa Activa ({adminEmail})</span>
          </div>
          <h1 className="font-serif text-3xl font-bold text-coffee mt-0.5">
            Centro de Control — {settings.storeName}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              const payload = JSON.stringify(
                { exportedAt: new Date().toISOString(), products, banners, settings },
                null,
                2
              );
              const blob = new Blob([payload], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              const link = document.createElement('a');
              link.href = url;
              link.download = 'natura-omaira-catalogo.json';
              link.click();
              URL.revokeObjectURL(url);
              showToast('Catálogo exportado en formato JSON para respaldo o actualización estática.');
            }}
            className="px-4 py-2 rounded-full text-xs font-semibold bg-sage-light/70 border border-sage/40 text-coffee hover:bg-sage-light"
            title="Descarga un respaldo JSON de tus productos, banners y configuración"
          >
            Exportar catálogo JSON
          </button>
          <button
            type="button"
            onClick={() => {
              resetDemoCatalogToDefaults();
              showToast('Catálogo y precios recargados desde el archivo initialCatalog.ts');
            }}
            className="px-4 py-2 rounded-full text-xs font-semibold bg-beige/70 border border-beige-dark text-coffee hover:bg-beige"
            title="Si cambiaste precios o productos en el archivo src/data/initialCatalog.ts, haz clic aquí para recargarlos"
          >
            Recargar desde archivo del catálogo
          </button>
          <Link
            to="/"
            className="px-4 py-2 rounded-full text-xs font-semibold bg-cream border border-beige-dark text-coffee hover:bg-beige"
          >
            Ver Tienda Pública
          </Link>
          <button
            type="button"
            onClick={logoutAdmin}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-rose-pastel hover:bg-rose-accent hover:text-white text-coffee transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Cerrar Sesión</span>
          </button>
        </div>
      </div>

      {/* Static Architecture Notice (No External Database) */}
      <div className="bg-cream border border-beige-dark rounded-2xl p-4 flex items-start gap-3 text-xs text-coffee-light">
        <ShieldCheck className="w-5 h-5 text-sage-dark shrink-0 mt-0.5" />
        <div>
          <strong className="text-coffee block">
            Modo tienda estática (sin base de datos externa):
          </strong>
          <span>
            Los cambios realizados en este panel se guardan únicamente en este navegador (<code>localStorage</code>) para vista previa y pruebas locales; no se sincronizan automáticamente entre dispositivos. Para publicar cambios permanentes para todos los visitantes en GitHub Pages, edita{' '}
            <code>src/data/initialCatalog.ts</code>, guarda las imágenes en{' '}
            <code>public/images/catalog/&lt;categoria&gt;/</code> y haz push a la rama <code>main</code>.
          </span>
        </div>
      </div>

      {feedbackToast && (
        <div className="bg-sage-dark text-white px-5 py-3 rounded-2xl shadow-soft flex items-center gap-2 text-xs font-bold">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedbackToast}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-beige-dark pb-4">
        {(
          [
            { id: 'estadisticas', label: 'Estadísticas Reales', icon: BarChart3 },
            {
              id: 'pedidos',
              label: `Pedidos (${adminOrders.length})`,
              icon: ShoppingBag,
            },
            {
              id: 'productos',
              label: `Productos (${products.length})`,
              icon: Package,
            },
            {
              id: 'promociones',
              label: 'Promociones y Banners',
              icon: Sparkles,
            },
            {
              id: 'configuracion',
              label: 'Configuración, Pagos y Legal',
              icon: Settings,
            },
            {
              id: 'auditoria',
              label: 'Registro de Seguridad',
              icon: History,
            },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                if (tab.id === 'configuracion') setDraftSettings(settings);
              }}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold transition-all ${
                isActive
                  ? 'bg-coffee text-cream shadow-sm'
                  : 'bg-white text-coffee hover:bg-beige border border-beige-dark'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* =====================================================================
          MÓDULO 1: ESTADÍSTICAS REALES (PROCEDENTES DE LA BASE DE DATOS)
         ===================================================================== */}
      {activeTab === 'estadisticas' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-white p-6 rounded-3xl border border-beige-dark shadow-card">
              <span className="text-xs font-bold uppercase tracking-wider text-coffee-light">
                Total de Pedidos Registrados
              </span>
              <p className="font-serif text-4xl font-bold text-coffee mt-2">
                {realStats.totalOrders}
              </p>
              <span className="text-[11px] text-sage-dark font-semibold mt-1 block">
                Datos reales registrados en el sistema
              </span>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-beige-dark shadow-card">
              <span className="text-xs font-bold uppercase tracking-wider text-coffee-light">
                Ventas Registradas (COP)
              </span>
              <p className="font-serif text-3xl font-bold text-coffee mt-2">
                {formatCOP(realStats.totalSalesCOP)}
              </p>
              <span className="text-[11px] text-coffee-light mt-1 block">
                Excluye pedidos cancelados
              </span>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-beige-dark shadow-card">
              <span className="text-xs font-bold uppercase tracking-wider text-coffee-light">
                Pedidos Pendientes / En Curso
              </span>
              <p className="font-serif text-4xl font-bold text-amber-800 mt-2">
                {realStats.pendingOrdersCount}
              </p>
              <span className="text-[11px] text-coffee-light mt-1 block">
                Por verificar pago o despachar
              </span>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-beige-dark shadow-card">
              <span className="text-xs font-bold uppercase tracking-wider text-coffee-light">
                Pedidos Entregados
              </span>
              <p className="font-serif text-4xl font-bold text-sage-dark mt-2">
                {realStats.deliveredOrdersCount}
              </p>
              <span className="text-[11px] text-coffee-light mt-1 block">
                Completados satisfactoriamente
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Distribución por Método de Pago */}
            <div className="bg-white p-6 rounded-3xl border border-beige-dark shadow-card space-y-4">
              <h2 className="font-serif text-2xl font-bold text-coffee">
                Distribución por Método de Pago
              </h2>
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="bg-cream p-4 rounded-2xl border border-beige">
                  <div className="flex items-center gap-2 font-bold text-coffee">
                    <Truck className="w-4 h-4 text-rose-deep" />
                    <span>Pago Contraentrega</span>
                  </div>
                  <p className="font-serif text-3xl font-bold text-coffee mt-2">
                    {realStats.contraentregaCount}
                  </p>
                  <span className="text-coffee-light">pedidos registrados</span>
                </div>

                <div className="bg-cream p-4 rounded-2xl border border-beige">
                  <div className="flex items-center gap-2 font-bold text-coffee">
                    <CreditCard className="w-4 h-4 text-sage-dark" />
                    <span>Transferencia Bancaria</span>
                  </div>
                  <p className="font-serif text-3xl font-bold text-coffee mt-2">
                    {realStats.transferenciaCount}
                  </p>
                  <span className="text-coffee-light">pedidos registrados</span>
                </div>
              </div>
            </div>

            {/* Productos Más Vendidos (Reales) */}
            <div className="bg-white p-6 rounded-3xl border border-beige-dark shadow-card space-y-4">
              <h2 className="font-serif text-2xl font-bold text-coffee">
                Productos Más Vendidos (Datos Reales)
              </h2>
              {realStats.topSellingProducts.length === 0 ? (
                <p className="text-xs text-coffee-light py-6">
                  Aún no se han registrado pedidos de clientes. A medida que ingresen pedidos reales, aquí verás el ranking exacto de unidades vendidas e ingresos por producto.
                </p>
              ) : (
                <ul className="space-y-2.5 text-xs">
                  {realStats.topSellingProducts.map((p) => (
                    <li
                      key={p.reference}
                      className="flex items-center justify-between bg-cream p-3 rounded-xl border border-beige"
                    >
                      <div>
                        <strong className="text-coffee block">{p.name}</strong>
                        <span className="text-coffee-light">
                          Ref: {p.reference} • {p.unitsSold} unidades vendidas
                        </span>
                      </div>
                      <strong className="text-coffee">
                        {formatCOP(p.revenue)}
                      </strong>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MÓDULO 2: GESTIÓN DE PEDIDOS Y VERIFICACIÓN DE TRANSFERENCIAS
         ===================================================================== */}
      {activeTab === 'pedidos' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-serif text-2xl font-bold text-coffee">
                Gestión de Pedidos y Confirmación de Pagos
              </h2>
              <p className="text-xs text-coffee-light">
                Verifica comprobantes de transferencia bancaria, confirma cobertura contraentrega y actualiza el estado de envío.
              </p>
            </div>
          </div>

          {adminOrders.length === 0 ? (
            <div className="bg-white rounded-3xl p-10 text-center border border-beige-dark">
              <p className="text-sm text-coffee-light">
                No hay pedidos registrados todavía. Cuando un cliente realice un pedido en el checkout, aparecerá inmediatamente aquí.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {adminOrders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white rounded-3xl p-6 border border-beige-dark shadow-card space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-beige pb-4">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="font-serif text-2xl font-bold text-coffee">
                          #{order.id}
                        </span>
                        <span className="text-xs font-bold px-3 py-1 rounded-full bg-rose-pastel text-coffee">
                          {order.status}
                        </span>
                        <span
                          className={`text-xs font-bold px-3 py-1 rounded-full ${
                            order.paymentVerified
                              ? 'bg-sage-light text-sage-dark'
                              : 'bg-amber-100 text-amber-900'
                          }`}
                        >
                          {order.paymentMethod === 'transferencia'
                            ? order.paymentVerified
                              ? '✓ Transferencia Verificada'
                              : '⏳ Transferencia Pendiente de Verificación'
                            : 'Pago Contraentrega'}
                        </span>
                      </div>
                      <p className="text-xs text-coffee-light mt-1">
                        Fecha: {new Date(order.createdAt).toLocaleString('es-CO')} • Total:{' '}
                        <strong className="text-coffee">{formatCOP(order.total)}</strong>
                      </p>
                    </div>

                    {/* Quick Action Buttons */}
                    <div className="flex flex-wrap items-center gap-2">
                      {order.paymentMethod === 'transferencia' &&
                        !order.paymentVerified && (
                          <button
                            type="button"
                            onClick={() => {
                              updateOrderStatus(
                                order.id,
                                'Pago verificado',
                                'Comprobante de transferencia bancaria verificado por la administradora.',
                                true
                              );
                              showToast(
                                `Transferencia verificada para el pedido #${order.id}`
                              );
                            }}
                            className="bg-sage-dark hover:bg-coffee text-white text-xs font-bold px-4 py-2 rounded-full transition-colors"
                          >
                            ✓ Confirmar Transferencia Recibida
                          </button>
                        )}

                      <button
                        type="button"
                        onClick={() => {
                          updateOrderStatus(
                            order.id,
                            'Pedido confirmado',
                            'Pedido confirmado oficialmente. Inicia alistamiento (entrega estimada 5 a 9 días calendario).'
                          );
                          showToast(`Pedido #${order.id} marcado como Confirmado.`);
                        }}
                        className="bg-coffee hover:bg-coffee-dark text-cream text-xs font-bold px-4 py-2 rounded-full transition-colors"
                      >
                        Confirmar Pedido
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          updateOrderStatus(
                            order.id,
                            'Enviado',
                            orderNoteInputs[order.id] ||
                              'Pedido despachado con transportadora.'
                          );
                          showToast(`Pedido #${order.id} marcado como Enviado.`);
                        }}
                        className="bg-rose-pastel hover:bg-rose-accent text-coffee text-xs font-bold px-4 py-2 rounded-full transition-colors"
                      >
                        Marcar Enviado
                      </button>
                    </div>
                  </div>

                  {/* Customer, Shipping & Products Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    <div className="bg-cream p-4 rounded-2xl border border-beige space-y-1">
                      <strong className="text-coffee block border-b border-beige pb-1 mb-1">
                        Datos del Cliente
                      </strong>
                      <p>Nombre: {order.customer.fullName}</p>
                      {order.customer.documentNumber && (
                        <p>Documento: {order.customer.documentNumber}</p>
                      )}
                      <p>Teléfono: {order.customer.phone}</p>
                      <p>Correo: {order.customer.email}</p>
                      <p className="text-[11px] text-sage-dark pt-1">
                        Consentimiento Ley 1581: Aceptado ({new Date(order.customer.privacyConsentTimestamp).toLocaleDateString('es-CO')})
                      </p>
                    </div>

                    <div className="bg-cream p-4 rounded-2xl border border-beige space-y-1">
                      <strong className="text-coffee block border-b border-beige pb-1 mb-1">
                        Dirección de Entrega
                      </strong>
                      <p>
                        {order.customer.city}, {order.customer.department}
                      </p>
                      <p>Barrio: {order.customer.neighborhood}</p>
                      <p>
                        Dirección: {order.customer.address}{' '}
                        {order.customer.apartmentOrInterior || ''}
                      </p>
                      {order.customer.additionalNotes && (
                        <p className="italic text-coffee-light">
                          Nota: {order.customer.additionalNotes}
                        </p>
                      )}
                    </div>

                    <div className="bg-cream p-4 rounded-2xl border border-beige space-y-1.5">
                      <strong className="text-coffee block border-b border-beige pb-1 mb-1">
                        Productos Solicitados
                      </strong>
                      {order.items.map((item) => (
                        <div
                          key={item.productId}
                          className="flex justify-between gap-2"
                        >
                          <span>
                            {item.name} ({item.reference}) × {item.quantity}
                          </span>
                          <strong>{formatCOP(item.subtotal)}</strong>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Status selector & administrative observation input */}
                  <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-beige text-xs">
                    <label className="font-bold text-coffee">
                      Cambiar Estado:
                    </label>
                    <select
                      value={order.status}
                      onChange={(e) => {
                        const nextStatus = e.target.value as OrderStatus;
                        updateOrderStatus(
                          order.id,
                          nextStatus,
                          orderNoteInputs[order.id] || ''
                        );
                        showToast(
                          `Estado del pedido #${order.id} cambiado a "${nextStatus}".`
                        );
                      }}
                      className="px-3 py-2 rounded-xl bg-cream border border-beige-dark text-coffee font-semibold"
                    >
                      {ALL_ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>

                    <input
                      type="text"
                      value={orderNoteInputs[order.id] ?? order.adminNotes}
                      onChange={(e) =>
                        setOrderNoteInputs({
                          ...orderNoteInputs,
                          [order.id]: e.target.value,
                        })
                      }
                      placeholder="Observación administrativa o número de guía..."
                      className="flex-1 min-w-[220px] px-3.5 py-2 rounded-xl bg-cream border border-beige-dark text-coffee"
                    />

                    <button
                      type="button"
                      onClick={() => {
                        updateOrderStatus(
                          order.id,
                          order.status,
                          orderNoteInputs[order.id] || 'Observación registrada.'
                        );
                        showToast(`Observación guardada en el pedido #${order.id}`);
                      }}
                      className="px-4 py-2 rounded-full bg-beige hover:bg-beige-dark text-coffee font-semibold"
                    >
                      Guardar observación
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          MÓDULO 3: GESTIÓN DE PRODUCTOS E INVENTARIO
         ===================================================================== */}
      {activeTab === 'productos' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-serif text-2xl font-bold text-coffee">
                Catálogo de Productos ({products.length})
              </h2>
              <p className="text-xs text-coffee-light">
                Crea, edita, sube imágenes, actualiza referencias, precios en COP, descuentos e inventario.
              </p>
            </div>
            <button
              type="button"
              onClick={handleOpenNewProduct}
              className="inline-flex items-center gap-2 bg-coffee hover:bg-coffee-dark text-cream text-xs font-bold px-5 py-3 rounded-full shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Crear Nuevo Producto</span>
            </button>
          </div>

          {/* Product Modal Form if editingProduct is open */}
          {editingProduct && (
            <form
              onSubmit={handleSaveProductSubmit}
              className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-rose-accent shadow-soft-lg space-y-5 text-xs"
            >
              <div className="flex items-center justify-between border-b border-beige pb-3">
                <h3 className="font-serif text-2xl font-bold text-coffee">
                  {isNewProductMode ? 'Crear Nuevo Producto' : `Editar: ${editingProduct.name}`}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="text-coffee-light hover:text-coffee font-bold"
                >
                  Cancelar ✕
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block font-bold text-coffee mb-1">
                    Nombre comercial del producto *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingProduct.name}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, name: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-beige-dark"
                  />
                </div>

                <div>
                  <label className="block font-bold text-coffee mb-1">
                    Referencia o Código *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingProduct.reference}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        reference: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-beige-dark uppercase"
                  />
                </div>

                <div>
                  <label className="block font-bold text-coffee mb-1">
                    Marca / Línea Natura
                  </label>
                  <input
                    type="text"
                    list="brand-lines-list"
                    value={editingProduct.brandLine}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        brandLine: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-beige-dark"
                  />
                  <datalist id="brand-lines-list">
                    {BRAND_LINES.map((b) => (
                      <option key={b} value={b} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label className="block font-bold text-coffee mb-1">
                    Categoría Principal
                  </label>
                  <select
                    value={editingProduct.category}
                    onChange={(e) => {
                      const newCat = e.target.value as CategoryId;
                      const catObj = CATEGORIES.find((c) => c.id === newCat);
                      setEditingProduct({
                        ...editingProduct,
                        category: newCat,
                        subcategory: catObj?.subcategories[0]?.id || '',
                      });
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-beige-dark"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-coffee mb-1">
                    Subcategoría
                  </label>
                  <select
                    value={editingProduct.subcategory}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        subcategory: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-beige-dark"
                  >
                    {CATEGORIES.find(
                      (c) => c.id === editingProduct.category
                    )?.subcategories.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-coffee mb-1">
                    Precio Normal (COP) *
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={100}
                    required
                    value={editingProduct.regularPrice}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        regularPrice: Number(e.target.value),
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-beige-dark"
                  />
                </div>

                <div>
                  <label className="block font-bold text-coffee mb-1">
                    Precio Promocional (COP — Dejar 0 o vacío si no tiene oferta)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={100}
                    value={editingProduct.promoPrice || ''}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        promoPrice: e.target.value ? Number(e.target.value) : null,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-beige-dark"
                  />
                  {editingProduct.promoPrice &&
                    editingProduct.promoPrice < editingProduct.regularPrice && (
                      <span className="text-[11px] text-rose-deep font-bold mt-1 block">
                        Descuento calculado automáticamente:{' '}
                        {calculateDiscountPercent(
                          editingProduct.regularPrice,
                          editingProduct.promoPrice
                        )}
                        %
                      </span>
                    )}
                </div>

                <div>
                  <label className="block font-bold text-coffee mb-1">
                    Inventario / Stock Disponible *
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={editingProduct.stock}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        stock: Number(e.target.value),
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-beige-dark"
                  />
                </div>

                <div>
                  <label className="block font-bold text-coffee mb-1">
                    Contenido / Volumen (ej. 100 ml, 400 ml)
                  </label>
                  <input
                    type="text"
                    value={editingProduct.volumeOrWeight}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        volumeOrWeight: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-beige-dark"
                  />
                </div>

                <div>
                  <label className="block font-bold text-coffee mb-1">
                    Etiqueta de Promoción (Opcional)
                  </label>
                  <input
                    type="text"
                    value={editingProduct.promoLabel || ''}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        promoLabel: e.target.value,
                      })
                    }
                    placeholder="Ej. Oferta de Ciclo"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-beige-dark"
                  />
                </div>

                <div>
                  <label className="block font-bold text-coffee mb-1">
                    Vigencia de la Promoción
                  </label>
                  <input
                    type="date"
                    value={
                      editingProduct.promoValidUntil
                        ? editingProduct.promoValidUntil.slice(0, 10)
                        : ''
                    }
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        promoValidUntil: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-beige-dark"
                  />
                </div>

                {/* Filters Attributes */}
                <div>
                  <label className="block font-bold text-coffee mb-1">
                    Público
                  </label>
                  <select
                    value={editingProduct.audience}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        audience: e.target.value as AudienceType,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-beige-dark"
                  >
                    <option value="Femenino">Femenino</option>
                    <option value="Masculino">Masculino</option>
                    <option value="Unisex">Unisex</option>
                    <option value="Infantil">Infantil</option>
                    <option value="Todos">Todos</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-coffee mb-1">
                    Familia Olfativa
                  </label>
                  <select
                    value={editingProduct.olfactoryFamily}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        olfactoryFamily: e.target.value as OlfactoryFamily,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-beige-dark"
                  >
                    <option value="No aplica">No aplica</option>
                    <option value="Floral">Floral</option>
                    <option value="Amaderado">Amaderado</option>
                    <option value="Cítrico">Cítrico</option>
                    <option value="Dulce / Oriental">Dulce / Oriental</option>
                    <option value="Aromático / Herbal">Aromático / Herbal</option>
                    <option value="Frutal">Frutal</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-coffee mb-1">
                    Tipo de Piel / Cabello
                  </label>
                  <select
                    value={editingProduct.skinType}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        skinType: e.target.value as SkinType,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-beige-dark"
                  >
                    <option value="Todo tipo de piel">Todo tipo de piel</option>
                    <option value="Piel seca / Extra seca">Piel seca / Extra seca</option>
                    <option value="Piel mixta a grasa">Piel mixta a grasa</option>
                    <option value="Piel sensible">Piel sensible</option>
                    <option value="No aplica">No aplica</option>
                  </select>
                </div>

                <div className="sm:col-span-3">
                  <label className="block font-bold text-coffee mb-1">
                    Descripción completa del producto *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={editingProduct.description}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        description: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-beige-dark"
                  />
                </div>

                {/* Image URL or File Upload */}
                <div className="sm:col-span-3 space-y-2">
                  <label className="block font-bold text-coffee">
                    Fotografía Principal (URL o subir imagen desde tu equipo)
                  </label>
                  <div className="flex flex-wrap items-center gap-3">
                    <input
                      type="url"
                      value={editingProduct.images[0] || ''}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          images: [
                            e.target.value,
                            ...editingProduct.images.slice(1),
                          ],
                        })
                      }
                      placeholder="https://..."
                      className="flex-1 px-3.5 py-2.5 rounded-xl bg-cream border border-beige-dark"
                    />
                    <label className="inline-flex items-center gap-1.5 bg-beige hover:bg-beige-dark text-coffee font-bold px-4 py-2.5 rounded-xl cursor-pointer">
                      <Upload className="w-4 h-4" />
                      <span>Subir archivo de imagen</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageFileUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                {/* Flags */}
                <div className="sm:col-span-3 flex flex-wrap items-center gap-6 pt-2">
                  <label className="inline-flex items-center gap-2 cursor-pointer font-bold">
                    <input
                      type="checkbox"
                      checked={editingProduct.isAvailable}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          isAvailable: e.target.checked,
                        })
                      }
                    />
                    <span>Producto Activo / Disponible</span>
                  </label>

                  <label className="inline-flex items-center gap-2 cursor-pointer font-bold">
                    <input
                      type="checkbox"
                      checked={editingProduct.isFeatured}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          isFeatured: e.target.checked,
                        })
                      }
                    />
                    <span>Marcar como Destacado</span>
                  </label>

                  <label className="inline-flex items-center gap-2 cursor-pointer font-bold">
                    <input
                      type="checkbox"
                      checked={editingProduct.isNew}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          isNew: e.target.checked,
                        })
                      }
                    />
                    <span>Marcar como Novedad</span>
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-beige">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="px-5 py-2.5 rounded-full bg-beige text-coffee font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full bg-coffee text-cream font-bold"
                >
                  Guardar Producto
                </button>
              </div>
            </form>
          )}

          {/* Products Table */}
          <div className="bg-white rounded-3xl border border-beige-dark shadow-card overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-beige bg-cream/70 text-coffee-light uppercase text-[11px]">
                  <th className="py-3.5 px-4">Producto</th>
                  <th className="py-3.5 px-4">Referencia</th>
                  <th className="py-3.5 px-4">Precio Regular</th>
                  <th className="py-3.5 px-4">Precio Oferta</th>
                  <th className="py-3.5 px-4">Stock</th>
                  <th className="py-3.5 px-4">Estado</th>
                  <th className="py-3.5 px-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-beige">
                {products.map((prod) => {
                  const disc = calculateDiscountPercent(
                    prod.regularPrice,
                    prod.promoPrice
                  );
                  return (
                    <tr key={prod.id} className="hover:bg-cream/40">
                      <td className="py-3 px-4 flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl overflow-hidden border border-beige shrink-0">
                          <ProductImage
                            src={prod.images[0]}
                            alt={prod.name}
                            brandLine={prod.brandLine}
                            compact
                          />
                        </div>
                        <div>
                          <strong className="text-coffee block line-clamp-1">
                            {prod.name}
                          </strong>
                          <span className="text-coffee-light">
                            {prod.brandLine}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono font-bold text-coffee">
                        {prod.reference}
                      </td>
                      <td className="py-3 px-4 font-semibold">
                        {formatCOP(prod.regularPrice)}
                      </td>
                      <td className="py-3 px-4">
                        {prod.promoPrice ? (
                          <span className="font-bold text-rose-deep">
                            {formatCOP(prod.promoPrice)} (-{disc}%)
                          </span>
                        ) : (
                          <span className="text-coffee-light">Sin oferta</span>
                        )}
                      </td>
                      <td className="py-3 px-4 font-bold">{prod.stock}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            prod.isAvailable && prod.stock > 0
                              ? 'bg-sage-light text-sage-dark'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {prod.isAvailable && prod.stock > 0
                            ? 'Activo'
                            : 'Inactivo / Sin stock'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => {
                            setIsNewProductMode(false);
                            setEditingProduct(prod);
                            window.scrollTo({ top: 150, behavior: 'smooth' });
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-cream border border-beige-dark text-coffee hover:bg-rose-pastel/50 font-semibold"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Editar</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            deleteProduct(prod.id);
                            showToast(`Producto "${prod.name}" eliminado.`);
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-red-50 text-red-700 hover:bg-red-100 font-semibold"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =====================================================================
          MÓDULO 4: GESTIÓN DE PROMOCIONES Y BANNERS PUBLICITARIOS
         ===================================================================== */}
      {activeTab === 'promociones' && (
        <div className="space-y-8">
          <div className="bg-white rounded-3xl p-6 border border-beige-dark shadow-card space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-2xl font-bold text-coffee">
                  Banners Publicitarios de la Portada ({banners.length})
                </h2>
                <p className="text-xs text-coffee-light">
                  Personaliza los mensajes comerciales, fotografías y botones de los banners rotativos.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsNewBannerMode(true);
                  setEditingBanner({
                    id: `banner-${Date.now()}`,
                    title: 'Nueva promoción especial',
                    subtitle: 'Descubre descuentos exclusivos en tus líneas favoritas.',
                    tag: 'Promoción Especial',
                    ctaText: 'Ver Ofertas',
                    ctaLink: '/?ofertas=true#ofertas',
                    image:
                      `${import.meta.env.BASE_URL}images/catalog/rostro/chronos-kit-repuestos-45.jpg`,
                    bgTone: 'rose',
                    isActive: true,
                  });
                }}
                className="inline-flex items-center gap-1.5 bg-coffee text-cream text-xs font-bold px-5 py-2.5 rounded-full"
              >
                <Plus className="w-4 h-4" />
                <span>Nuevo Banner</span>
              </button>
            </div>

            {editingBanner && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await saveBanner(editingBanner, isNewBannerMode);
                  setEditingBanner(null);
                  showToast('Banner publicitario guardado.');
                }}
                className="bg-cream p-5 rounded-2xl border border-rose-accent space-y-4 text-xs"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold mb-1">Titular del Banner *</label>
                    <input
                      type="text"
                      required
                      value={editingBanner.title}
                      onChange={(e) =>
                        setEditingBanner({ ...editingBanner, title: e.target.value })
                      }
                      className="w-full px-3.5 py-2 rounded-xl bg-white border border-beige-dark"
                    />
                  </div>
                  <div>
                    <label className="block font-bold mb-1">Etiqueta Superior *</label>
                    <input
                      type="text"
                      required
                      value={editingBanner.tag}
                      onChange={(e) =>
                        setEditingBanner({ ...editingBanner, tag: e.target.value })
                      }
                      className="w-full px-3.5 py-2 rounded-xl bg-white border border-beige-dark"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-bold mb-1">Descripción / Subtítulo *</label>
                    <input
                      type="text"
                      required
                      value={editingBanner.subtitle}
                      onChange={(e) =>
                        setEditingBanner({
                          ...editingBanner,
                          subtitle: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2 rounded-xl bg-white border border-beige-dark"
                    />
                  </div>
                  <div>
                    <label className="block font-bold mb-1">URL de Fotografía *</label>
                    <input
                      type="url"
                      required
                      value={editingBanner.image}
                      onChange={(e) =>
                        setEditingBanner({ ...editingBanner, image: e.target.value })
                      }
                      className="w-full px-3.5 py-2 rounded-xl bg-white border border-beige-dark"
                    />
                  </div>
                  <div>
                    <label className="block font-bold mb-1">Texto del Botón *</label>
                    <input
                      type="text"
                      required
                      value={editingBanner.ctaText}
                      onChange={(e) =>
                        setEditingBanner({
                          ...editingBanner,
                          ctaText: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2 rounded-xl bg-white border border-beige-dark"
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <label className="inline-flex items-center gap-2 font-bold">
                    <input
                      type="checkbox"
                      checked={editingBanner.isActive}
                      onChange={(e) =>
                        setEditingBanner({
                          ...editingBanner,
                          isActive: e.target.checked,
                        })
                      }
                    />
                    <span>Banner Activo en Portada</span>
                  </label>
                  <div className="space-x-2">
                    <button
                      type="button"
                      onClick={() => setEditingBanner(null)}
                      className="px-4 py-2 rounded-full bg-white border border-beige-dark font-semibold"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-full bg-coffee text-cream font-bold"
                    >
                      Guardar Banner
                    </button>
                  </div>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {banners.map((b) => (
                <div
                  key={b.id}
                  className="flex items-center gap-4 p-4 rounded-2xl bg-cream border border-beige-dark"
                >
                  <img
                    src={b.image}
                    alt={b.title}
                    className="w-20 h-20 rounded-xl object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0 text-xs">
                    <span className="text-[10px] font-bold uppercase text-rose-deep">
                      {b.tag} • {b.isActive ? 'Activo' : 'Oculto'}
                    </span>
                    <h4 className="font-serif text-lg font-bold text-coffee truncate">
                      {b.title}
                    </h4>
                    <p className="text-coffee-light line-clamp-1">{b.subtitle}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <button
                        type="button"
                        onClick={() => {
                          setIsNewBannerMode(false);
                          setEditingBanner(b);
                        }}
                        className="text-xs font-bold text-coffee underline"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteBanner(b.id)}
                        className="text-xs font-bold text-red-700 underline"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MÓDULO 5: CONFIGURACIÓN GENERAL, WHATSAPP, BANCOS, ENVÍOS Y LEGAL
         ===================================================================== */}
      {activeTab === 'configuracion' && (
        <form
          onSubmit={handleSaveSettingsSubmit}
          className="bg-white rounded-3xl p-6 sm:p-8 border border-beige-dark shadow-card space-y-8 text-xs"
        >
          <div>
            <h2 className="font-serif text-2xl font-bold text-coffee">
              Configuración Integral de la Tienda (Sin Modificar Código)
            </h2>
            <p className="text-coffee-light mt-0.5">
              Configura tu nombre comercial, número de WhatsApp para pedidos, cuentas bancarias reales para transferencias, costos de envío y datos legales (Ley 1581 de 2012).
            </p>
          </div>

          {/* 1. Identidad & WhatsApp */}
          <div className="space-y-4 border-t border-beige pt-6">
            <h3 className="font-serif text-xl font-bold text-coffee">
              1. Identidad Comercial, WhatsApp y Redes Sociales
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-coffee mb-1">
                  Nombre de la Tienda *
                </label>
                <input
                  type="text"
                  required
                  value={draftSettings.storeName}
                  onChange={(e) =>
                    setDraftSettings({
                      ...draftSettings,
                      storeName: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-beige-dark"
                />
              </div>

              <div>
                <label className="block font-bold text-coffee mb-1">
                  Nombre de la Asesora / Consultora *
                </label>
                <input
                  type="text"
                  required
                  value={draftSettings.consultantName}
                  onChange={(e) =>
                    setDraftSettings({
                      ...draftSettings,
                      consultantName: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-beige-dark"
                />
              </div>

              <div>
                <label className="block font-bold text-coffee mb-1">
                  Texto Principal del Logotipo *
                </label>
                <input
                  type="text"
                  required
                  value={draftSettings.logoTextPrimary}
                  onChange={(e) =>
                    setDraftSettings({
                      ...draftSettings,
                      logoTextPrimary: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-beige-dark"
                />
              </div>

              <div>
                <label className="block font-bold text-coffee mb-1">
                  Número de WhatsApp Oficial (con indicativo 57, ej. 573101234567) *
                </label>
                <input
                  type="text"
                  required
                  value={draftSettings.whatsappNumber}
                  onChange={(e) =>
                    setDraftSettings({
                      ...draftSettings,
                      whatsappNumber: e.target.value.replace(/\D/g, ''),
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-beige-dark font-mono"
                />
              </div>

              <div>
                <label className="block font-bold text-coffee mb-1">
                  Correo de Atención al Cliente
                </label>
                <input
                  type="email"
                  value={draftSettings.supportEmail}
                  onChange={(e) =>
                    setDraftSettings({
                      ...draftSettings,
                      supportEmail: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-beige-dark"
                />
              </div>

              <div>
                <label className="block font-bold text-coffee mb-1">
                  Horario de Atención
                </label>
                <input
                  type="text"
                  value={draftSettings.businessHours}
                  onChange={(e) =>
                    setDraftSettings({
                      ...draftSettings,
                      businessHours: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-beige-dark"
                />
              </div>
            </div>
          </div>

          {/* 2. Métodos de Pago y Datos Bancarios Reales */}
          <div className="space-y-4 border-t border-beige pt-6">
            <h3 className="font-serif text-xl font-bold text-coffee">
              2. Métodos de Pago y Datos para Transferencia Bancaria
            </h3>
            <div className="flex flex-wrap items-center gap-6">
              <label className="inline-flex items-center gap-2 font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={draftSettings.enableContraentrega}
                  onChange={(e) =>
                    setDraftSettings({
                      ...draftSettings,
                      enableContraentrega: e.target.checked,
                    })
                  }
                />
                <span>Habilitar Pago Contraentrega</span>
              </label>

              <label className="inline-flex items-center gap-2 font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={draftSettings.enableTransferencia}
                  onChange={(e) =>
                    setDraftSettings({
                      ...draftSettings,
                      enableTransferencia: e.target.checked,
                    })
                  }
                />
                <span>Habilitar Pago por Transferencia Bancaria</span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
              <div>
                <label className="block font-bold text-coffee mb-1">
                  Banco o Entidad (Bancolombia, Nequi, Davivienda, etc.)
                </label>
                <input
                  type="text"
                  value={draftSettings.bankAccount.bankName}
                  onChange={(e) =>
                    setDraftSettings({
                      ...draftSettings,
                      bankAccount: {
                        ...draftSettings.bankAccount,
                        bankName: e.target.value,
                        isConfigured: true,
                      },
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-beige-dark"
                />
              </div>

              <div>
                <label className="block font-bold text-coffee mb-1">
                  Tipo de Cuenta
                </label>
                <select
                  value={draftSettings.bankAccount.accountType}
                  onChange={(e) =>
                    setDraftSettings({
                      ...draftSettings,
                      bankAccount: {
                        ...draftSettings.bankAccount,
                        accountType: e.target
                          .value as StoreSettings['bankAccount']['accountType'],
                        isConfigured: true,
                      },
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-beige-dark"
                >
                  <option value="Ahorros">Ahorros</option>
                  <option value="Corriente">Corriente</option>
                  <option value="Depósito de bajo monto (Nequi / Daviplata)">
                    Depósito de bajo monto (Nequi / Daviplata)
                  </option>
                  <option value="Por configurar">Por configurar</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-coffee mb-1">
                  Número de Cuenta
                </label>
                <input
                  type="text"
                  value={draftSettings.bankAccount.accountNumber}
                  onChange={(e) =>
                    setDraftSettings({
                      ...draftSettings,
                      bankAccount: {
                        ...draftSettings.bankAccount,
                        accountNumber: e.target.value,
                        isConfigured: true,
                      },
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-beige-dark font-mono"
                />
              </div>

              <div>
                <label className="block font-bold text-coffee mb-1">
                  Nombre del Titular de la Cuenta
                </label>
                <input
                  type="text"
                  value={draftSettings.bankAccount.holderName}
                  onChange={(e) =>
                    setDraftSettings({
                      ...draftSettings,
                      bankAccount: {
                        ...draftSettings.bankAccount,
                        holderName: e.target.value,
                        isConfigured: true,
                      },
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-beige-dark"
                />
              </div>

              <div>
                <label className="block font-bold text-coffee mb-1">
                  Documento del Titular (Solo si el banco lo exige para transferir)
                </label>
                <input
                  type="text"
                  value={draftSettings.bankAccount.holderDocument}
                  onChange={(e) =>
                    setDraftSettings({
                      ...draftSettings,
                      bankAccount: {
                        ...draftSettings.bankAccount,
                        holderDocument: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-beige-dark"
                />
              </div>

              <div>
                <label className="block font-bold text-coffee mb-1">
                  Llave Bre-B / Transfiya (Opcional)
                </label>
                <input
                  type="text"
                  value={draftSettings.bankAccount.paymentKey}
                  onChange={(e) =>
                    setDraftSettings({
                      ...draftSettings,
                      bankAccount: {
                        ...draftSettings.bankAccount,
                        paymentKey: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-beige-dark"
                />
              </div>
            </div>
          </div>

          {/* 3. Configuración de Envíos */}
          <div className="space-y-4 border-t border-beige pt-6">
            <h3 className="font-serif text-xl font-bold text-coffee">
              3. Costos de Envío, Cobertura y Tiempo Estimado (5 a 9 días calendario)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block font-bold text-coffee mb-1">
                  Costo Base de Envío (COP — 0 si se confirma por ciudad)
                </label>
                <input
                  type="number"
                  min={0}
                  step={500}
                  value={draftSettings.shipping.baseShippingCost}
                  onChange={(e) =>
                    setDraftSettings({
                      ...draftSettings,
                      shipping: {
                        ...draftSettings.shipping,
                        baseShippingCost: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-beige-dark"
                />
              </div>

              <div>
                <label className="block font-bold text-coffee mb-1">
                  Días Mínimos Estimados
                </label>
                <input
                  type="number"
                  min={1}
                  value={draftSettings.shipping.estimatedDaysMin}
                  onChange={(e) =>
                    setDraftSettings({
                      ...draftSettings,
                      shipping: {
                        ...draftSettings.shipping,
                        estimatedDaysMin: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-beige-dark"
                />
              </div>

              <div>
                <label className="block font-bold text-coffee mb-1">
                  Días Máximos Estimados
                </label>
                <input
                  type="number"
                  min={1}
                  value={draftSettings.shipping.estimatedDaysMax}
                  onChange={(e) =>
                    setDraftSettings({
                      ...draftSettings,
                      shipping: {
                        ...draftSettings.shipping,
                        estimatedDaysMax: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-beige-dark"
                />
              </div>
            </div>
          </div>

          {/* 4. Datos Legales del Responsable del Tratamiento (Ley 1581 de 2012) */}
          <div className="space-y-4 border-t border-beige pt-6">
            <h3 className="font-serif text-xl font-bold text-coffee">
              4. Datos Legales del Responsable del Tratamiento (Ley 1581 de 2012 y Ley 1480 de 2011)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-coffee mb-1">
                  Nombre Completo de la Responsable (Persona Natural)
                </label>
                <input
                  type="text"
                  value={draftSettings.legal.responsibleName}
                  onChange={(e) =>
                    setDraftSettings({
                      ...draftSettings,
                      legal: {
                        ...draftSettings.legal,
                        responsibleName: e.target.value,
                        isConfigured: true,
                      },
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-beige-dark"
                />
              </div>

              <div>
                <label className="block font-bold text-coffee mb-1">
                  Identificación Pública (Opcional — no exponer cédula completa sin necesidad legal)
                </label>
                <input
                  type="text"
                  value={draftSettings.legal.nitOrDocument}
                  onChange={(e) =>
                    setDraftSettings({
                      ...draftSettings,
                      legal: {
                        ...draftSettings.legal,
                        nitOrDocument: e.target.value,
                        isConfigured: true,
                      },
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-beige-dark"
                />
              </div>

              <div>
                <label className="block font-bold text-coffee mb-1">
                  Correo Oficial para Protección de Datos y PQRS
                </label>
                <input
                  type="text"
                  value={draftSettings.legal.contactEmail}
                  onChange={(e) =>
                    setDraftSettings({
                      ...draftSettings,
                      legal: {
                        ...draftSettings.legal,
                        contactEmail: e.target.value,
                        isConfigured: true,
                      },
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-beige-dark"
                />
              </div>

              <div>
                <label className="block font-bold text-coffee mb-1">
                  Dirección Comercial de Notificación (Opcional)
                </label>
                <input
                  type="text"
                  value={draftSettings.legal.physicalAddress}
                  onChange={(e) =>
                    setDraftSettings({
                      ...draftSettings,
                      legal: {
                        ...draftSettings.legal,
                        physicalAddress: e.target.value,
                        isConfigured: true,
                      },
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-beige-dark"
                />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-beige flex justify-end">
            <button
              type="submit"
              className="bg-coffee hover:bg-coffee-dark text-cream font-bold text-sm px-8 py-3.5 rounded-full shadow-soft transition-colors"
            >
              Guardar Toda la Configuración
            </button>
          </div>
        </form>
      )}

      {/* =====================================================================
          MÓDULO 6: REGISTRO DE AUDITORÍA Y SEGURIDAD
         ===================================================================== */}
      {activeTab === 'auditoria' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-beige-dark shadow-card space-y-6">
          <div>
            <h2 className="font-serif text-2xl font-bold text-coffee">
              Registro de Eventos Administrativos y Seguridad
            </h2>
            <p className="text-xs text-coffee-light">
              Bitácora auditable de inicios de sesión, creación de pedidos, verificación de transferencias y cambios de precios.
            </p>
          </div>

          {auditLogs.length === 0 ? (
            <p className="text-xs text-coffee-light">
              No hay eventos registrados aún en esta sesión.
            </p>
          ) : (
            <ul className="space-y-2.5 text-xs">
              {auditLogs.map((log) => (
                <li
                  key={log.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-cream p-3.5 rounded-2xl border border-beige"
                >
                  <div>
                    <span className="font-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-rose-pastel text-coffee mr-2">
                      {log.action}
                    </span>
                    <span className="text-coffee font-medium">{log.details}</span>
                  </div>
                  <div className="text-[11px] text-coffee-light shrink-0">
                    {log.actor} • {new Date(log.timestamp).toLocaleString('es-CO')}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};
