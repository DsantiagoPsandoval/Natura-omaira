export type CategoryId =
  | 'perfumeria'
  | 'cuidados-corporales'
  | 'rostro'
  | 'maquillaje'
  | 'cabello'
  | 'infantil-y-regalos';

export interface SubcategoryInfo {
  id: string;
  name: string;
}

export interface CategoryInfo {
  id: CategoryId;
  name: string;
  shortName: string;
  description: string;
  image: string;
  subcategories: SubcategoryInfo[];
}

export type AudienceType = 'Femenino' | 'Masculino' | 'Unisex' | 'Infantil' | 'Todos';

export type OlfactoryFamily =
  | 'Floral'
  | 'Amaderado'
  | 'Cítrico'
  | 'Dulce / Oriental'
  | 'Aromático / Herbal'
  | 'Frutal'
  | 'No aplica';

export type FragranceType =
  | 'Eau de Parfum'
  | 'Eau de Toilette'
  | 'Body Splash'
  | 'Colonia'
  | 'No aplica';

export type SkinType =
  | 'Todo tipo de piel'
  | 'Piel seca / Extra seca'
  | 'Piel mixta a grasa'
  | 'Piel sensible'
  | 'No aplica';

export type HairType =
  | 'Todo tipo de cabello'
  | 'Cabello seco o dañado'
  | 'Cabello rizado'
  | 'Cabello liso'
  | 'Cabello químicamente tratado'
  | 'No aplica';

export interface ProductReview {
  id: string;
  author: string;
  rating: number;
  comment: string;
  date: string;
  verifiedPurchase: boolean;
}

export interface Product {
  id: string;
  reference: string;
  name: string;
  slug: string;
  brandLine: string; // e.g. "Natura Ekos", "Natura Tododia", "Natura Essencial", "Natura Kaiak", "Natura Chronos", "Natura Una", "Natura Lumina", "Mamãe e Bebê"
  category: CategoryId;
  subcategory: string;
  productType: string;
  description: string;
  benefits: string[];
  usageInstructions: string;
  volumeOrWeight: string;
  regularPrice: number; // in COP
  promoPrice: number | null; // in COP, null if no discount
  promoLabel?: string; // e.g. "Oferta de Ciclo", "Kits Regalo", "Edición Especial"
  promoValidUntil?: string; // ISO date string
  stock: number;
  isAvailable: boolean;
  isFeatured: boolean;
  isNew: boolean;
  isBestSeller: boolean;
  images: string[];
  audience: AudienceType;
  olfactoryFamily: OlfactoryFamily;
  fragranceType: FragranceType;
  skinType: SkinType;
  hairType: HairType;
  reviews: ProductReview[]; // Only show stars if reviews.length > 0
  createdAt: string;
}

export interface PromotionalBanner {
  id: string;
  title: string;
  subtitle: string;
  tag: string;
  ctaText: string;
  ctaLink: string;
  image: string;
  bgTone: 'rose' | 'beige' | 'sage' | 'coffee';
  isActive: boolean;
  validUntil?: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface ValidatedCartItem {
  product: Product;
  quantity: number;
  unitPrice: number;
  unitRegularPrice: number;
  discountPercent: number;
  lineSubtotal: number;
  lineSavings: number;
}

export type PaymentMethodType = 'contraentrega' | 'transferencia';

export type OrderStatus =
  | 'Pedido recibido'
  | 'Pendiente de confirmación'
  | 'Pendiente de pago'
  | 'Pago verificado'
  | 'Pedido confirmado'
  | 'En preparación'
  | 'Enviado'
  | 'Entregado'
  | 'Cancelado';

export interface CustomerData {
  fullName: string;
  documentNumber?: string; // Opcional salvo facturación o transportadora
  phone: string;
  email: string;
  department: string;
  city: string;
  neighborhood: string;
  address: string;
  apartmentOrInterior?: string;
  additionalNotes?: string;
  privacyConsentAccepted: boolean;
  privacyConsentTimestamp: string;
  marketingConsentAccepted: boolean;
}

export interface OrderItemSnapshot {
  productId: string;
  reference: string;
  name: string;
  brandLine: string;
  quantity: number;
  unitRegularPrice: number;
  unitFinalPrice: number;
  discountPercent: number;
  subtotal: number;
  image: string;
}

export interface OrderStatusHistoryItem {
  status: OrderStatus;
  timestamp: string;
  note: string;
  updatedBy: string;
}

export interface Order {
  id: string; // Unique order code e.g. NAT-2026-8492
  createdAt: string;
  updatedAt: string;
  customer: CustomerData;
  items: OrderItemSnapshot[];
  subtotalRegular: number;
  totalDiscount: number;
  subtotalFinal: number;
  shippingCost: number;
  total: number;
  paymentMethod: PaymentMethodType;
  paymentVerified: boolean;
  status: OrderStatus;
  estimatedDeliveryText: string;
  adminNotes: string;
  statusHistory: OrderStatusHistoryItem[];
  whatsappSent: boolean;
}

export interface BankAccountConfig {
  bankName: string;
  accountType: 'Ahorros' | 'Corriente' | 'Depósito de bajo monto (Nequi / Daviplata)' | 'Por configurar';
  accountNumber: string;
  holderName: string;
  holderDocument: string; // Optional
  paymentKey: string; // Llave Bre-B / Transfiya / QR info
  instructionsNote: string;
  isConfigured: boolean;
}

export interface ShippingConfig {
  baseShippingCost: number;
  freeShippingThreshold: number | null; // null if no free shipping threshold
  estimatedDaysMin: number;
  estimatedDaysMax: number;
  coverageZonesText: string;
  contraentregaAvailableCities: string[];
  restrictionsText: string;
  shippingCostNote: string;
}

export interface LegalEntityConfig {
  responsibleName: string;
  nitOrDocument: string;
  contactEmail: string;
  contactPhone: string;
  physicalCityAndDepartment: string;
  physicalAddress: string;
  superintendenceNote: string;
  isConfigured: boolean;
}

export interface StoreSettings {
  storeName: string;
  storeTagline: string;
  consultantName: string;
  consultantTitle: string;
  logoTextPrimary: string;
  logoTextSecondary: string;
  topBarMessage: string;
  whatsappNumber: string; // Format 573XXXXXXXXX
  instagramUrl: string;
  facebookUrl: string;
  supportEmail: string;
  businessHours: string;
  enableContraentrega: boolean;
  enableTransferencia: boolean;
  bankAccount: BankAccountConfig;
  shipping: ShippingConfig;
  legal: LegalEntityConfig;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  action: string;
  actor: string;
  details: string;
}
