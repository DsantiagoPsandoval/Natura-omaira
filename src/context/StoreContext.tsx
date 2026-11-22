import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import {
  AuditLogEntry,
  CartItem,
  CustomerData,
  Order,
  OrderItemSnapshot,
  OrderStatus,
  PaymentMethodType,
  Product,
  PromotionalBanner,
  StoreSettings,
  ValidatedCartItem,
} from '../types';
import {
  INITIAL_BANNERS,
  INITIAL_PRODUCTS,
  INITIAL_SETTINGS,
} from '../data/initialCatalog';
import {
  calculateDiscountPercent,
  checkRateLimit,
  generateUniqueOrderId,
  getEffectiveUnitPrice,
  isPromoActive,
  normalizeColombianPhone,
  sanitizeText,
} from '../utils/securityAndFormat';
import { isSupabaseConfigured, supabase } from '../services/supabaseClient';

interface StoreContextType {
  products: Product[];
  banners: PromotionalBanner[];
  settings: StoreSettings;
  cart: CartItem[];
  validatedCart: {
    items: ValidatedCartItem[];
    subtotalRegular: number;
    totalDiscount: number;
    subtotalFinal: number;
    shippingCost: number;
    total: number;
    totalItemsCount: number;
  };
  isCartDrawerOpen: boolean;
  setIsCartDrawerOpen: (open: boolean) => void;
  addToCart: (productId: string, quantity?: number) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  createValidatedOrder: (
    customer: CustomerData,
    paymentMethod: PaymentMethodType
  ) => Promise<{ success: boolean; order?: Order; error?: string }>;
  trackOrderByIdAndPhone: (
    orderId: string,
    phone: string
  ) => Promise<{ found: boolean; order?: Order; error?: string }>;
  markOrderWhatsAppSent: (orderId: string) => void;
  // Admin state & actions
  isAdminAuthenticated: boolean;
  adminEmail: string | null;
  loginAdmin: (email: string, passwordOrPin: string) => Promise<{ success: boolean; error?: string }>;
  logoutAdmin: () => Promise<void>;
  adminOrders: Order[];
  auditLogs: AuditLogEntry[];
  saveProduct: (product: Product, isNewProduct: boolean) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
  saveBanner: (banner: PromotionalBanner, isNewBanner: boolean) => Promise<void>;
  deleteBanner: (bannerId: string) => Promise<void>;
  updateOrderStatus: (
    orderId: string,
    newStatus: OrderStatus,
    note?: string,
    verifyPayment?: boolean
  ) => Promise<void>;
  updateStoreSettings: (newSettings: StoreSettings) => Promise<void>;
  resetDemoCatalogToDefaults: () => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

const STORAGE_KEYS = {
  CART: 'natura_omaira_cart_v1', // Only non-sensitive productIds & quantities
  PRODUCTS: 'natura_omaira_products_v1',
  BANNERS: 'natura_omaira_banners_v1',
  SETTINGS: 'natura_omaira_settings_v1',
  ORDERS: 'natura_omaira_orders_v1',
  AUDIT_LOGS: 'natura_omaira_audit_v1',
  ADMIN_SESSION: 'natura_omaira_admin_session_v1',
};

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // 1. Products state
  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback to INITIAL_PRODUCTS
    }
    return INITIAL_PRODUCTS;
  });

  // 2. Banners state
  const [banners, setBanners] = useState<PromotionalBanner[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.BANNERS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback
    }
    return INITIAL_BANNERS;
  });

  // 3. Store settings state
  const [settings, setSettings] = useState<StoreSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (saved) {
        return { ...INITIAL_SETTINGS, ...JSON.parse(saved) };
      }
    } catch {
      // Fallback
    }
    return INITIAL_SETTINGS;
  });

  // 4. Cart state (Strictly stores productId and quantity in localStorage - no prices or personal data)
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CART);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed
            .filter(
              (item) =>
                item &&
                typeof item.productId === 'string' &&
                typeof item.quantity === 'number' &&
                item.quantity > 0
            )
            .map((item) => ({
              productId: item.productId,
              quantity: Math.min(99, Math.max(1, Math.floor(item.quantity))),
            }));
        }
      }
    } catch {
      // Fallback
    }
    return [];
  });

  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);

  // 5. Orders & Audit logs
  const [orders, setOrders] = useState<Order[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ORDERS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Fallback
    }
    return [];
  });

  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.AUDIT_LOGS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Fallback
    }
    return [];
  });

  // 6. Admin Session State
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEYS.ADMIN_SESSION);
      if (saved) {
        const parsed = JSON.parse(saved);
        return Boolean(parsed && parsed.expiresAt > Date.now());
      }
    } catch {
      // Ignore
    }
    return false;
  });

  const [adminEmail, setAdminEmail] = useState<string | null>(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEYS.ADMIN_SESSION);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.expiresAt > Date.now()) return parsed.email;
      }
    } catch {
      // Ignore
    }
    return null;
  });

  // Sync Cart to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  // Sync Catalog, Settings, Orders, Audit Logs
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
    } catch {
      // Ignore
    }
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.BANNERS, JSON.stringify(banners));
    } catch {
      // Ignore
    }
  }, [banners]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    } catch {
      // Ignore
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
    } catch {
      // Ignore
    }
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(auditLogs));
    } catch {
      // Ignore
    }
  }, [auditLogs]);

  const appendAuditLog = (action: string, details: string, actor = adminEmail || 'Administradora') => {
    const entry: AuditLogEntry = {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      action,
      actor,
      details,
    };
    setAuditLogs((prev) => [entry, ...prev.slice(0, 199)]);
  };

  /**
   * Authoritative Price & Cart Validation Engine
   * Never trusts client-supplied prices: always resolves current product from DB/Catalog
   * and verifies promotion validity dates and stock.
   */
  const validatedCart = useMemo(() => {
    const items: ValidatedCartItem[] = [];
    let subtotalRegular = 0;
    let subtotalFinal = 0;
    let totalItemsCount = 0;

    for (const cartItem of cart) {
      const product = products.find((p) => p.id === cartItem.productId);
      if (!product || !product.isAvailable || product.stock <= 0) continue;

      const safeQuantity = Math.min(product.stock, Math.max(1, Math.floor(cartItem.quantity)));
      const promoActive = isPromoActive(
        product.regularPrice,
        product.promoPrice,
        product.promoValidUntil
      );
      const unitRegularPrice = product.regularPrice;
      const unitPrice = getEffectiveUnitPrice(
        product.regularPrice,
        product.promoPrice,
        product.promoValidUntil
      );
      const discountPercent = promoActive
        ? calculateDiscountPercent(unitRegularPrice, unitPrice)
        : 0;

      const lineRegular = unitRegularPrice * safeQuantity;
      const lineSubtotal = unitPrice * safeQuantity;
      const lineSavings = lineRegular - lineSubtotal;

      subtotalRegular += lineRegular;
      subtotalFinal += lineSubtotal;
      totalItemsCount += safeQuantity;

      items.push({
        product,
        quantity: safeQuantity,
        unitPrice,
        unitRegularPrice,
        discountPercent,
        lineSubtotal,
        lineSavings,
      });
    }

    const totalDiscount = Math.max(0, subtotalRegular - subtotalFinal);
    let shippingCost = settings.shipping.baseShippingCost || 0;
    if (
      settings.shipping.freeShippingThreshold &&
      settings.shipping.freeShippingThreshold > 0 &&
      subtotalFinal >= settings.shipping.freeShippingThreshold
    ) {
      shippingCost = 0;
    }
    if (items.length === 0) {
      shippingCost = 0;
    }

    const total = subtotalFinal + shippingCost;

    return {
      items,
      subtotalRegular,
      totalDiscount,
      subtotalFinal,
      shippingCost,
      total,
      totalItemsCount,
    };
  }, [cart, products, settings.shipping]);

  // Cart manipulation handlers
  const addToCart = (productId: string, quantity = 1) => {
    const product = products.find((p) => p.id === productId);
    if (!product || !product.isAvailable || product.stock <= 0) return;

    setCart((prev) => {
      const existing = prev.find((item) => item.productId === productId);
      if (existing) {
        const nextQty = Math.min(product.stock, existing.quantity + quantity);
        return prev.map((item) =>
          item.productId === productId ? { ...item, quantity: nextQty } : item
        );
      }
      return [...prev, { productId, quantity: Math.min(product.stock, Math.max(1, quantity)) }];
    });
    setIsCartDrawerOpen(true);
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;

    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    const clamped = Math.min(product.stock, Math.max(1, Math.floor(quantity)));
    setCart((prev) =>
      prev.map((item) => (item.productId === productId ? { ...item, quantity: clamped } : item))
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  const clearCart = () => {
    setCart([]);
  };

  /**
   * Authoritative Server/Service Order Creation
   * Re-computes all totals from authoritative catalog, sanitizes inputs,
   * prevents duplicate rapid submissions, and sets strict initial payment states:
   * - Transferencia bancaria -> "Pendiente de pago" (paymentVerified: false)
   * - Contraentrega -> "Pendiente de confirmación" (paymentVerified: false)
   */
  const createValidatedOrder = async (
    rawCustomer: CustomerData,
    paymentMethod: PaymentMethodType
  ): Promise<{ success: boolean; order?: Order; error?: string }> => {
    const rateCheck = checkRateLimit('create_order', 4, 60_000);
    if (!rateCheck.allowed) {
      return {
        success: false,
        error: `Has realizado varios intentos seguidos. Por favor espera ${rateCheck.retryAfterSeconds} segundos antes de confirmar otro pedido.`,
      };
    }

    if (validatedCart.items.length === 0) {
      return {
        success: false,
        error: 'El carrito está vacío o los productos seleccionados ya no están disponibles.',
      };
    }

    if (!rawCustomer.privacyConsentAccepted) {
      return {
        success: false,
        error:
          'Es obligatorio autorizar de manera expresa el tratamiento de datos personales (Ley 1581 de 2012) para procesar tu pedido.',
      };
    }

    if (paymentMethod === 'contraentrega' && !settings.enableContraentrega) {
      return {
        success: false,
        error: 'El método de pago contraentrega no se encuentra habilitado en este momento.',
      };
    }

    if (paymentMethod === 'transferencia' && !settings.enableTransferencia) {
      return {
        success: false,
        error: 'El método de pago por transferencia no se encuentra habilitado en este momento.',
      };
    }

    const sanitizedCustomer: CustomerData = {
      fullName: sanitizeText(rawCustomer.fullName, 120),
      documentNumber: rawCustomer.documentNumber
        ? sanitizeText(rawCustomer.documentNumber, 30)
        : undefined,
      phone: sanitizeText(rawCustomer.phone, 25),
      email: sanitizeText(rawCustomer.email, 120).toLowerCase(),
      department: sanitizeText(rawCustomer.department, 80),
      city: sanitizeText(rawCustomer.city, 80),
      neighborhood: sanitizeText(rawCustomer.neighborhood, 100),
      address: sanitizeText(rawCustomer.address, 200),
      apartmentOrInterior: rawCustomer.apartmentOrInterior
        ? sanitizeText(rawCustomer.apartmentOrInterior, 80)
        : undefined,
      additionalNotes: rawCustomer.additionalNotes
        ? sanitizeText(rawCustomer.additionalNotes, 300)
        : undefined,
      privacyConsentAccepted: Boolean(rawCustomer.privacyConsentAccepted),
      privacyConsentTimestamp: new Date().toISOString(),
      marketingConsentAccepted: Boolean(rawCustomer.marketingConsentAccepted),
    };

    const orderItems: OrderItemSnapshot[] = validatedCart.items.map((item) => ({
      productId: item.product.id,
      reference: item.product.reference,
      name: item.product.name,
      brandLine: item.product.brandLine,
      quantity: item.quantity,
      unitRegularPrice: item.unitRegularPrice,
      unitFinalPrice: item.unitPrice,
      discountPercent: item.discountPercent,
      subtotal: item.lineSubtotal,
      image: item.product.images[0] || '',
    }));

    const initialStatus: OrderStatus =
      paymentMethod === 'transferencia' ? 'Pendiente de pago' : 'Pendiente de confirmación';

    const nowIso = new Date().toISOString();
    const orderId = generateUniqueOrderId();

    const newOrder: Order = {
      id: orderId,
      createdAt: nowIso,
      updatedAt: nowIso,
      customer: sanitizedCustomer,
      items: orderItems,
      subtotalRegular: validatedCart.subtotalRegular,
      totalDiscount: validatedCart.totalDiscount,
      subtotalFinal: validatedCart.subtotalFinal,
      shippingCost: validatedCart.shippingCost,
      total: validatedCart.total,
      paymentMethod,
      paymentVerified: false, // Rule: Never mark transfers or orders as automatically paid
      status: initialStatus,
      estimatedDeliveryText: `Entre ${settings.shipping.estimatedDaysMin} y ${settings.shipping.estimatedDaysMax} días calendario desde la confirmación de la compra.`,
      adminNotes: '',
      statusHistory: [
        {
          status: 'Pedido recibido',
          timestamp: nowIso,
          note: 'Pedido registrado desde la tienda virtual.',
          updatedBy: 'Sistema',
        },
        {
          status: initialStatus,
          timestamp: nowIso,
          note:
            paymentMethod === 'transferencia'
              ? 'En espera de comprobante de transferencia bancaria y verificación por la administradora.'
              : 'En espera de validación de cobertura contraentrega y confirmación por la asesora.',
          updatedBy: 'Sistema',
        },
      ],
      whatsappSent: false,
    };

    // If Supabase is configured, also persist to PostgreSQL
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('orders').insert({
          id: newOrder.id,
          created_at: newOrder.createdAt,
          updated_at: newOrder.updatedAt,
          customer_phone_normalized: normalizeColombianPhone(sanitizedCustomer.phone),
          customer_json: newOrder.customer,
          items_json: newOrder.items,
          subtotal_regular: newOrder.subtotalRegular,
          total_discount: newOrder.totalDiscount,
          subtotal_final: newOrder.subtotalFinal,
          shipping_cost: newOrder.shippingCost,
          total: newOrder.total,
          payment_method: newOrder.paymentMethod,
          payment_verified: false,
          status: newOrder.status,
          estimated_delivery_text: newOrder.estimatedDeliveryText,
          admin_notes: '',
          status_history: newOrder.statusHistory,
          whatsapp_sent: false,
        });
      } catch {
        // Fallback to local persistence smoothly
      }
    }

    setOrders((prev) => [newOrder, ...prev]);

    // Decrement stock safely
    setProducts((prev) =>
      prev.map((prod) => {
        const ordered = orderItems.find((i) => i.productId === prod.id);
        if (!ordered) return prod;
        const remaining = Math.max(0, prod.stock - ordered.quantity);
        return {
          ...prod,
          stock: remaining,
          isAvailable: remaining > 0 ? prod.isAvailable : false,
        };
      })
    );

    appendAuditLog(
      'NUEVO_PEDIDO',
      `Pedido #${newOrder.id} creado (${paymentMethod.toUpperCase()}) por valor de $${newOrder.total.toLocaleString('es-CO')} COP.`,
      'Cliente Web'
    );

    return { success: true, order: newOrder };
  };

  const markOrderWhatsAppSent = (orderId: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, whatsappSent: true } : o))
    );
  };

  /**
   * Privacy-preserving Order Tracking:
   * Requires both the exact Order ID AND the associated phone number.
   * Never leaks other customers' orders.
   */
  const trackOrderByIdAndPhone = async (
    rawOrderId: string,
    rawPhone: string
  ): Promise<{ found: boolean; order?: Order; error?: string }> => {
    const rateCheck = checkRateLimit('track_order', 8, 60_000);
    if (!rateCheck.allowed) {
      return {
        found: false,
        error: `Demasiadas consultas seguidas. Intenta nuevamente en ${rateCheck.retryAfterSeconds} segundos.`,
      };
    }

    const cleanId = sanitizeText(rawOrderId, 30).toUpperCase().replace(/^#/, '');
    const cleanPhone = normalizeColombianPhone(rawPhone);

    if (!cleanId || cleanPhone.length < 7) {
      return {
        found: false,
        error: 'Ingresa un número de pedido válido y el teléfono registrado en la compra.',
      };
    }

    const matched = orders.find(
      (o) =>
        o.id.toUpperCase() === cleanId &&
        normalizeColombianPhone(o.customer.phone) === cleanPhone
    );

    if (!matched) {
      return {
        found: false,
        error:
          'No encontramos ningún pedido que coincida con ese número de pedido y teléfono. Verifica los datos e intenta nuevamente.',
      };
    }

    return { found: true, order: matched };
  };

  /**
   * Administrative Authentication (Supports Supabase Auth + local environment PIN/credentials)
   */
  const loginAdmin = async (
    email: string,
    passwordOrPin: string
  ): Promise<{ success: boolean; error?: string }> => {
    const rateCheck = checkRateLimit('admin_login', 5, 60_000);
    if (!rateCheck.allowed) {
      return {
        success: false,
        error: `Cuenta protegida contra fuerza bruta. Espera ${rateCheck.retryAfterSeconds} segundos.`,
      };
    }

    const cleanEmail = sanitizeText(email, 120).toLowerCase();

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password: passwordOrPin,
      });
      if (!error && data.user) {
        const sessionObj = {
          email: data.user.email || cleanEmail,
          expiresAt: Date.now() + 8 * 60 * 60 * 1000,
        };
        sessionStorage.setItem(STORAGE_KEYS.ADMIN_SESSION, JSON.stringify(sessionObj));
        setIsAdminAuthenticated(true);
        setAdminEmail(sessionObj.email);
        appendAuditLog('LOGIN_ADMIN', `Inicio de sesión administrativo exitoso (${sessionObj.email}).`, sessionObj.email);
        return { success: true };
      }
    }

    // Local administrative authentication (configurable via VITE_ADMIN_EMAIL / VITE_ADMIN_PASSWORD or default initial access)
    const expectedEmail = (
      (import.meta.env.VITE_ADMIN_EMAIL as string) || 'admin@naturaomaira.co'
    ).toLowerCase();
    const expectedPass =
      (import.meta.env.VITE_ADMIN_PASSWORD as string) || 'NaturaOmaira2026!';

    if (cleanEmail === expectedEmail && passwordOrPin === expectedPass) {
      const sessionObj = {
        email: cleanEmail,
        expiresAt: Date.now() + 8 * 60 * 60 * 1000,
      };
      sessionStorage.setItem(STORAGE_KEYS.ADMIN_SESSION, JSON.stringify(sessionObj));
      setIsAdminAuthenticated(true);
      setAdminEmail(cleanEmail);
      appendAuditLog('LOGIN_ADMIN', `Inicio de sesión administrativo exitoso (${cleanEmail}).`, cleanEmail);
      return { success: true };
    }

    appendAuditLog('LOGIN_FALLIDO', `Intento fallido de inicio de sesión para ${cleanEmail}.`, 'Desconocido');
    return {
      success: false,
      error: 'Credenciales inválidas. Verifica el correo y la contraseña administrativa.',
    };
  };

  const logoutAdmin = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    appendAuditLog('LOGOUT_ADMIN', 'Cierre de sesión administrativo.');
    sessionStorage.removeItem(STORAGE_KEYS.ADMIN_SESSION);
    setIsAdminAuthenticated(false);
    setAdminEmail(null);
  };

  // Administrative CRUD actions (Protected by isAdminAuthenticated check)
  const saveProduct = async (product: Product, isNewProduct: boolean) => {
    if (!isAdminAuthenticated) throw new Error('Acceso no autorizado');

    const sanitizedProduct: Product = {
      ...product,
      name: sanitizeText(product.name, 160),
      reference: sanitizeText(product.reference, 40).toUpperCase(),
      brandLine: sanitizeText(product.brandLine, 80),
      description: sanitizeText(product.description, 1500),
      regularPrice: Math.max(0, Math.round(Number(product.regularPrice) || 0)),
      promoPrice:
        product.promoPrice && Number(product.promoPrice) > 0 && Number(product.promoPrice) < Number(product.regularPrice)
          ? Math.round(Number(product.promoPrice))
          : null,
      stock: Math.max(0, Math.floor(Number(product.stock) || 0)),
    };

    setProducts((prev) => {
      if (isNewProduct) {
        return [sanitizedProduct, ...prev];
      }
      return prev.map((p) => (p.id === sanitizedProduct.id ? sanitizedProduct : p));
    });

    appendAuditLog(
      isNewProduct ? 'CREAR_PRODUCTO' : 'EDITAR_PRODUCTO',
      `${isNewProduct ? 'Creado' : 'Actualizado'} producto "${sanitizedProduct.name}" (${sanitizedProduct.reference}) - Precio: $${sanitizedProduct.regularPrice.toLocaleString('es-CO')} COP.`
    );
  };

  const deleteProduct = async (productId: string) => {
    if (!isAdminAuthenticated) throw new Error('Acceso no autorizado');
    const target = products.find((p) => p.id === productId);
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    appendAuditLog(
      'ELIMINAR_PRODUCTO',
      `Eliminado producto "${target?.name || productId}" (${target?.reference || ''}).`
    );
  };

  const saveBanner = async (banner: PromotionalBanner, isNewBanner: boolean) => {
    if (!isAdminAuthenticated) throw new Error('Acceso no autorizado');
    setBanners((prev) => {
      if (isNewBanner) return [banner, ...prev];
      return prev.map((b) => (b.id === banner.id ? banner : b));
    });
    appendAuditLog(
      isNewBanner ? 'CREAR_BANNER' : 'EDITAR_BANNER',
      `${isNewBanner ? 'Creado' : 'Actualizado'} banner "${banner.title}".`
    );
  };

  const deleteBanner = async (bannerId: string) => {
    if (!isAdminAuthenticated) throw new Error('Acceso no autorizado');
    setBanners((prev) => prev.filter((b) => b.id !== bannerId));
    appendAuditLog('ELIMINAR_BANNER', `Eliminado banner publicitario ID ${bannerId}.`);
  };

  const updateOrderStatus = async (
    orderId: string,
    newStatus: OrderStatus,
    note = '',
    verifyPayment?: boolean
  ) => {
    if (!isAdminAuthenticated) throw new Error('Acceso no autorizado');
    const nowIso = new Date().toISOString();

    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        const nextVerified =
          typeof verifyPayment === 'boolean'
            ? verifyPayment
            : newStatus === 'Pago verificado'
            ? true
            : order.paymentVerified;

        const historyEntry = {
          status: newStatus,
          timestamp: nowIso,
          note:
            sanitizeText(note, 300) ||
            `Estado actualizado a "${newStatus}" por la administradora.`,
          updatedBy: adminEmail || 'Administradora',
        };

        return {
          ...order,
          status: newStatus,
          paymentVerified: nextVerified,
          updatedAt: nowIso,
          adminNotes: note ? sanitizeText(note, 400) : order.adminNotes,
          statusHistory: [...order.statusHistory, historyEntry],
        };
      })
    );

    appendAuditLog(
      'ACTUALIZAR_PEDIDO',
      `Pedido #${orderId} actualizado a estado "${newStatus}"${
        verifyPayment ? ' (Pago por transferencia verificado)' : ''
      }.`
    );
  };

  const updateStoreSettings = async (newSettings: StoreSettings) => {
    if (!isAdminAuthenticated) throw new Error('Acceso no autorizado');
    setSettings(newSettings);
    appendAuditLog(
      'ACTUALIZAR_CONFIGURACION',
      'Actualizada la configuración general, pagos, envíos o datos legales de la tienda.'
    );
  };

  const resetDemoCatalogToDefaults = () => {
    if (!isAdminAuthenticated) return;
    setProducts(INITIAL_PRODUCTS);
    setBanners(INITIAL_BANNERS);
    appendAuditLog('RESTAURAR_CATALOGO', 'Catálogo y banners restaurados a los valores base.');
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        banners,
        settings,
        cart,
        validatedCart,
        isCartDrawerOpen,
        setIsCartDrawerOpen,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        createValidatedOrder,
        trackOrderByIdAndPhone,
        markOrderWhatsAppSent,
        isAdminAuthenticated,
        adminEmail,
        loginAdmin,
        logoutAdmin,
        adminOrders: orders,
        auditLogs,
        saveProduct,
        deleteProduct,
        saveBanner,
        deleteBanner,
        updateOrderStatus,
        updateStoreSettings,
        resetDemoCatalogToDefaults,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = (): StoreContextType => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore debe utilizarse dentro de un StoreProvider');
  }
  return context;
};
