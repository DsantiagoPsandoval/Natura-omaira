import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Truck,
  CreditCard,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  MessageCircle,
  Copy,
  Check,
  ArrowLeft,
  Sparkles,
  FileText,
  PackageSearch,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductImage } from '../components/common/ProductImage';
import { COLOMBIAN_DEPARTMENTS } from '../data/initialCatalog';
import { CustomerData, Order, PaymentMethodType } from '../types';
import {
  formatCOP,
  isValidColombianPhone,
  isValidEmail,
} from '../utils/securityAndFormat';
import {
  buildOrderWhatsAppMessage,
  buildPaymentReceiptWhatsAppUrl,
  buildWhatsAppUrl,
} from '../services/whatsappService';

export const CheckoutPage: React.FC = () => {
  const {
    validatedCart,
    settings,
    createValidatedOrder,
    clearCart,
    markOrderWhatsAppSent,
  } = useStore();

  // Form state
  const [fullName, setFullName] = useState('');
  const [documentNumber, setDocumentNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState('Bogotá D.C.');
  const [city, setCity] = useState('Bogotá D.C.');
  const [customCity, setCustomCity] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [address, setAddress] = useState('');
  const [apartmentOrInterior, setApartmentOrInterior] = useState('');
  const [additionalNotes, setAdditionalNotes] = useState('');

  // Mandatory & optional consents (Unchecked by default per Ley 1581 de 2012)
  const [privacyConsentAccepted, setPrivacyConsentAccepted] = useState(false);
  const [marketingConsentAccepted, setMarketingConsentAccepted] = useState(false);

  // Payment method selection
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>(
    settings.enableContraentrega ? 'contraentrega' : 'transferencia'
  );

  // Validation errors & Submission states
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [copiedBankField, setCopiedBankField] = useState(false);

  const availableCities = useMemo(
    () => COLOMBIAN_DEPARTMENTS[department] || [],
    [department]
  );

  const effectiveCity = city === '__OTRA__' ? customCity.trim() : city;

  const isCityInContraentregaList = useMemo(() => {
    if (!effectiveCity) return false;
    return settings.shipping.contraentregaAvailableCities.some(
      (c) => c.toLowerCase() === effectiveCity.toLowerCase()
    );
  }, [effectiveCity, settings.shipping.contraentregaAvailableCities]);

  const handleDepartmentChange = (newDept: string) => {
    setDepartment(newDept);
    const cities = COLOMBIAN_DEPARTMENTS[newDept] || [];
    setCity(cities[0] || '__OTRA__');
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (fullName.trim().length < 4) {
      newErrors.fullName = 'Ingresa tu nombre y apellido completo.';
    }
    if (!isValidColombianPhone(phone)) {
      newErrors.phone =
        'Ingresa un número de celular colombiano válido de 10 dígitos (ej. 3001234567).';
    }
    if (!isValidEmail(email)) {
      newErrors.email = 'Ingresa un correo electrónico válido.';
    }
    if (!department.trim()) {
      newErrors.department = 'Selecciona tu departamento.';
    }
    if (!effectiveCity || effectiveCity.length < 2) {
      newErrors.city = 'Indica tu ciudad o municipio de entrega.';
    }
    if (neighborhood.trim().length < 2) {
      newErrors.neighborhood = 'Ingresa el barrio o sector.';
    }
    if (address.trim().length < 6) {
      newErrors.address =
        'Ingresa la dirección completa de entrega (calle/carrera, número).';
    }
    if (!privacyConsentAccepted) {
      newErrors.privacyConsent =
        'Debes autorizar expresamente el tratamiento de tus datos personales conforme a la Ley 1581 de 2012 para continuar.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleConfirmOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (isSubmitting || confirmedOrder) return; // Prevent duplicate order creation on double-click
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const customerPayload: CustomerData = {
        fullName,
        documentNumber: documentNumber.trim() || undefined,
        phone,
        email,
        department,
        city: effectiveCity,
        neighborhood,
        address,
        apartmentOrInterior: apartmentOrInterior.trim() || undefined,
        additionalNotes: additionalNotes.trim() || undefined,
        privacyConsentAccepted,
        privacyConsentTimestamp: new Date().toISOString(),
        marketingConsentAccepted,
      };

      const result = await createValidatedOrder(customerPayload, paymentMethod);
      if (!result.success || !result.order) {
        setSubmitError(
          result.error || 'Ocurrió un error al registrar el pedido. Intenta nuevamente.'
        );
        setIsSubmitting(false);
        return;
      }

      // Preserve confirmedOrder snapshot in component state BEFORE clearing the active cart
      setConfirmedOrder(result.order);
      clearCart();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyBankDetails = () => {
    const text = `Banco: ${settings.bankAccount.bankName}\nTipo: ${settings.bankAccount.accountType}\nCuenta: ${settings.bankAccount.accountNumber}\nTitular: ${settings.bankAccount.holderName}`;
    navigator.clipboard.writeText(text);
    setCopiedBankField(true);
    setTimeout(() => setCopiedBankField(false), 2000);
  };

  // =========================================================================
  // VIEW 1: VISUAL CONFIRMATION SCREEN BEFORE REDIRECTING TO WHATSAPP
  // =========================================================================
  if (confirmedOrder) {
    const whatsappMessage = buildOrderWhatsAppMessage(confirmedOrder, settings);
    const whatsappOrderUrl = buildWhatsAppUrl(
      settings.whatsappNumber,
      whatsappMessage
    );
    const whatsappReceiptUrl = buildPaymentReceiptWhatsAppUrl(
      confirmedOrder,
      settings
    );

    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="bg-white rounded-[2.5rem] p-6 sm:p-10 border border-beige-dark shadow-soft-lg space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-beige pb-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-sage-light text-sage-dark flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-sage-dark">
                  Pedido Pre-Registrado con Éxito
                </span>
                <h1 className="font-serif text-3xl sm:text-4xl font-bold text-coffee">
                  Pedido #{confirmedOrder.id}
                </h1>
              </div>
            </div>

            <div className="bg-rose-pastel/50 border border-rose-accent/40 px-4 py-2 rounded-2xl text-right">
              <span className="text-[11px] uppercase tracking-wider text-coffee-light block">
                Estado actual
              </span>
              <strong className="text-sm font-bold text-coffee">
                {confirmedOrder.status}
              </strong>
            </div>
          </div>

          {/* Crucial Step Notice: User must click to send via WhatsApp */}
          <div className="bg-gradient-to-r from-rose-pastel/50 via-cream to-beige p-5 rounded-2xl border border-rose-accent/50 space-y-3">
            <h2 className="font-serif text-2xl font-bold text-coffee flex items-center gap-2">
              <MessageCircle className="w-6 h-6 text-[#25D366]" />
              <span>Paso final obligatorio: Envía tu pedido por WhatsApp</span>
            </h2>
            <p className="text-xs sm:text-sm text-coffee-light leading-relaxed">
              Tu pedido <strong>#{confirmedOrder.id}</strong> ha sido registrado en el sistema con estado{' '}
              <strong>&ldquo;{confirmedOrder.status}&rdquo;</strong>. Presiona el botón verde a continuación para abrir WhatsApp con el resumen completo y enviarlo a nuestra asesora para confirmar tu compra.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={whatsappOrderUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => markOrderWhatsAppSent(confirmedOrder.id)}
                className="inline-flex items-center justify-center gap-2.5 bg-[#25D366] hover:bg-[#1ebe5a] text-white font-bold text-sm px-7 py-4 rounded-full shadow-soft transition-all hover:scale-[1.01]"
              >
                <MessageCircle className="w-5 h-5" />
                <span>ENVIAR PEDIDO POR WHATSAPP AHORA</span>
              </a>

              {confirmedOrder.paymentMethod === 'transferencia' && (
                <a
                  href={whatsappReceiptUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-coffee hover:bg-coffee-dark text-cream font-bold text-xs sm:text-sm px-6 py-4 rounded-full shadow-sm transition-all"
                >
                  <CreditCard className="w-4 h-4 text-rose-pastel" />
                  <span>ENVIAR COMPROBANTE POR WHATSAPP</span>
                </a>
              )}
            </div>
          </div>

          {/* Transfer Instructions if Transferencia was chosen */}
          {confirmedOrder.paymentMethod === 'transferencia' && (
            <div className="bg-cream rounded-2xl p-5 border border-beige-dark space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  Datos para Transferencia Bancaria
                </h3>
                <span className="text-[11px] font-bold bg-amber-100 text-amber-900 px-3 py-1 rounded-full">
                  Pendiente de verificación
                </span>
              </div>
              <p className="text-xs text-coffee-light">
                Recuerda que las transferencias no se marcan como pagadas automáticamente. Tu pedido permanecerá como <strong>&ldquo;Pendiente de pago&rdquo;</strong> hasta que la administradora verifique el comprobante.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-white p-4 rounded-xl border border-beige">
                <div>
                  <span className="text-coffee-light block">Banco / Entidad:</span>
                  <strong className="text-coffee">{settings.bankAccount.bankName}</strong>
                </div>
                <div>
                  <span className="text-coffee-light block">Tipo de cuenta:</span>
                  <strong className="text-coffee">{settings.bankAccount.accountType}</strong>
                </div>
                <div>
                  <span className="text-coffee-light block">Número de cuenta:</span>
                  <strong className="text-coffee">{settings.bankAccount.accountNumber}</strong>
                </div>
                <div>
                  <span className="text-coffee-light block">Titular:</span>
                  <strong className="text-coffee">{settings.bankAccount.holderName}</strong>
                </div>
                {settings.bankAccount.holderDocument && (
                  <div>
                    <span className="text-coffee-light block">Documento del titular:</span>
                    <strong className="text-coffee">{settings.bankAccount.holderDocument}</strong>
                  </div>
                )}
                {settings.bankAccount.paymentKey && (
                  <div>
                    <span className="text-coffee-light block">Llave / Identificador de pago:</span>
                    <strong className="text-coffee">{settings.bankAccount.paymentKey}</strong>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Preserved Order & Cart Summary */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            <div className="bg-cream rounded-2xl p-5 border border-beige-dark space-y-2 text-xs">
              <h3 className="font-serif text-lg font-bold text-coffee border-b border-beige pb-2">
                Datos del Cliente y Entrega
              </h3>
              <p>
                <strong>Cliente:</strong> {confirmedOrder.customer.fullName}
              </p>
              <p>
                <strong>Teléfono:</strong> {confirmedOrder.customer.phone}
              </p>
              <p>
                <strong>Correo:</strong> {confirmedOrder.customer.email}
              </p>
              <p>
                <strong>Ubicación:</strong> {confirmedOrder.customer.city},{' '}
                {confirmedOrder.customer.department}
              </p>
              <p>
                <strong>Barrio:</strong> {confirmedOrder.customer.neighborhood}
              </p>
              <p>
                <strong>Dirección:</strong> {confirmedOrder.customer.address}{' '}
                {confirmedOrder.customer.apartmentOrInterior || ''}
              </p>
              <p className="pt-2 text-coffee font-semibold flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-rose-deep shrink-0" />
                <span>
                  Entrega estimada: {settings.shipping.estimatedDaysMin} a{' '}
                  {settings.shipping.estimatedDaysMax} días calendario desde la confirmación.
                </span>
              </p>
            </div>

            <div className="bg-cream rounded-2xl p-5 border border-beige-dark space-y-3 text-xs">
              <h3 className="font-serif text-lg font-bold text-coffee border-b border-beige pb-2">
                Resumen de Productos
              </h3>
              <ul className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {confirmedOrder.items.map((item) => (
                  <li
                    key={item.productId}
                    className="flex items-center justify-between gap-2"
                  >
                    <span className="text-coffee">
                      {item.name} <strong>x {item.quantity}</strong>
                    </span>
                    <span className="font-bold text-coffee shrink-0">
                      {formatCOP(item.subtotal)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="border-t border-beige pt-2 space-y-1">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <strong>{formatCOP(confirmedOrder.subtotalFinal)}</strong>
                </div>
                {confirmedOrder.totalDiscount > 0 && (
                  <div className="flex justify-between text-sage-dark font-semibold">
                    <span>Descuento aplicado:</span>
                    <span>-{formatCOP(confirmedOrder.totalDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Envío:</span>
                  <span>
                    {confirmedOrder.shippingCost > 0
                      ? formatCOP(confirmedOrder.shippingCost)
                      : 'Por confirmar según destino'}
                  </span>
                </div>
                <div className="flex justify-between text-base font-bold text-coffee pt-1 border-t border-beige">
                  <span>Total Pedido:</span>
                  <span>{formatCOP(confirmedOrder.total)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Preview of Generated WhatsApp Message */}
          <div className="bg-cream/70 rounded-2xl p-4 border border-beige-dark">
            <span className="text-[11px] font-bold uppercase tracking-wider text-coffee-light block mb-2">
              Vista previa del mensaje preparado para WhatsApp:
            </span>
            <pre className="text-xs text-coffee whitespace-pre-wrap font-sans bg-white p-4 rounded-xl border border-beige max-h-60 overflow-y-auto">
              {whatsappMessage}
            </pre>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <Link
              to={`/seguimiento?pedido=${encodeURIComponent(confirmedOrder.id)}`}
              className="inline-flex items-center gap-2 text-xs font-bold text-rose-deep hover:underline"
            >
              <PackageSearch className="w-4 h-4" />
              <span>Consultar seguimiento de este pedido (#{confirmedOrder.id})</span>
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-xs font-semibold text-coffee hover:underline"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Volver a la tienda</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW 2: EMPTY CART GUARD
  // =========================================================================
  if (validatedCart.items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-5">
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-coffee">
          Tu carrito de compras está vacío
        </h1>
        <p className="text-sm text-coffee-light max-w-md mx-auto">
          Agrega tus productos favoritos del catálogo antes de continuar al proceso de checkout.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 bg-coffee text-cream text-xs font-semibold px-6 py-3.5 rounded-full"
        >
          <ArrowLeft className="w-4 h-4" />
          Explorar Catálogo
        </Link>
      </div>
    );
  }

  // =========================================================================
  // VIEW 3: CHECKOUT FORM + PAYMENT METHODS + ORDER SUMMARY
  // =========================================================================
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="mb-8">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-coffee-light hover:text-coffee mb-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Seguir comprando
        </Link>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-coffee">
          Finalizar Compra — Checkout Seguro
        </h1>
        <p className="text-xs sm:text-sm text-coffee-light mt-1">
          Completa tus datos de entrega, elige tu modalidad de pago (Contraentrega o Transferencia Bancaria) y confirma tu pedido por WhatsApp. No solicitamos contraseñas ni tarjetas bancarias en este formulario.
        </p>
      </div>

      {/* Prominent Shipping Policy Reminder Banner in Checkout */}
      <div className="bg-rose-pastel/40 border border-rose-accent/50 rounded-2xl p-4 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3">
          <Truck className="w-5 h-5 text-rose-deep shrink-0 mt-0.5 sm:mt-0" />
          <div className="text-xs text-coffee">
            <strong>Recibe tus productos en la comodidad de tu hogar:</strong> Tiempo estimado de entrega de{' '}
            <strong>
              {settings.shipping.estimatedDaysMin} a {settings.shipping.estimatedDaysMax} días calendario desde la confirmación de la compra
            </strong>{' '}
            (sujeto a ubicación, transportadora y verificación del pedido).
          </div>
        </div>
        <Link
          to="/politicas/envios"
          className="text-xs font-bold text-rose-deep underline shrink-0"
        >
          Ver política de envíos
        </Link>
      </div>

      {submitError && (
        <div className="bg-red-50 border border-red-300 text-red-900 rounded-2xl p-4 mb-6 flex items-center gap-3 text-xs font-medium">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
          <span>{submitError}</span>
        </div>
      )}

      <form
        onSubmit={handleConfirmOrder}
        noValidate
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        {/* Left Column: Customer Data, Shipping Data, Payment Method Cards & Consents */}
        <div className="lg:col-span-7 space-y-8">
          {/* 1. DATOS PERSONALES */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-beige-dark shadow-card space-y-5">
            <div className="border-b border-beige pb-3">
              <span className="text-[11px] font-bold uppercase tracking-widest text-rose-deep">
                Paso 1 de 3
              </span>
              <h2 className="font-serif text-2xl font-bold text-coffee">
                Datos Personales del Comprador
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="sm:col-span-2">
                <label className="block font-bold text-coffee mb-1.5">
                  Nombre completo <span className="text-rose-deep">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ej. Laura Camila Gómez"
                  className={`w-full px-4 py-3 rounded-xl bg-cream border ${
                    errors.fullName ? 'border-red-500' : 'border-beige-dark'
                  } text-coffee focus:outline-none focus:border-rose-accent`}
                />
                {errors.fullName && (
                  <p className="text-red-600 mt-1">{errors.fullName}</p>
                )}
              </div>

              <div>
                <label className="block font-bold text-coffee mb-1.5">
                  Teléfono celular (WhatsApp) <span className="text-rose-deep">*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Ej. 3001234567"
                  className={`w-full px-4 py-3 rounded-xl bg-cream border ${
                    errors.phone ? 'border-red-500' : 'border-beige-dark'
                  } text-coffee focus:outline-none focus:border-rose-accent`}
                />
                {errors.phone && (
                  <p className="text-red-600 mt-1">{errors.phone}</p>
                )}
              </div>

              <div>
                <label className="block font-bold text-coffee mb-1.5">
                  Correo electrónico <span className="text-rose-deep">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ejemplo@correo.com"
                  className={`w-full px-4 py-3 rounded-xl bg-cream border ${
                    errors.email ? 'border-red-500' : 'border-beige-dark'
                  } text-coffee focus:outline-none focus:border-rose-accent`}
                />
                {errors.email && (
                  <p className="text-red-600 mt-1">{errors.email}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="block font-bold text-coffee mb-1.5">
                  Número de documento (C.C. / NIT — Opcional, solo si se requiere para guía de transportadora o facturación)
                </label>
                <input
                  type="text"
                  value={documentNumber}
                  onChange={(e) => setDocumentNumber(e.target.value)}
                  placeholder="Opcional"
                  className="w-full px-4 py-3 rounded-xl bg-cream border border-beige-dark text-coffee focus:outline-none focus:border-rose-accent"
                />
              </div>
            </div>
          </div>

          {/* 2. DATOS DE ENTREGA */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-beige-dark shadow-card space-y-5">
            <div className="border-b border-beige pb-3">
              <span className="text-[11px] font-bold uppercase tracking-widest text-rose-deep">
                Paso 2 de 3
              </span>
              <h2 className="font-serif text-2xl font-bold text-coffee">
                Dirección y Datos de Entrega en Colombia
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-bold text-coffee mb-1.5">
                  Departamento <span className="text-rose-deep">*</span>
                </label>
                <select
                  value={department}
                  onChange={(e) => handleDepartmentChange(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-cream border border-beige-dark text-coffee focus:outline-none focus:border-rose-accent"
                >
                  {Object.keys(COLOMBIAN_DEPARTMENTS).map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-coffee mb-1.5">
                  Ciudad o Municipio <span className="text-rose-deep">*</span>
                </label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-cream border border-beige-dark text-coffee focus:outline-none focus:border-rose-accent"
                >
                  {availableCities.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                  <option value="__OTRA__">Otro municipio...</option>
                </select>
              </div>

              {city === '__OTRA__' && (
                <div className="sm:col-span-2">
                  <label className="block font-bold text-coffee mb-1.5">
                    Escribe tu municipio <span className="text-rose-deep">*</span>
                  </label>
                  <input
                    type="text"
                    value={customCity}
                    onChange={(e) => setCustomCity(e.target.value)}
                    placeholder="Nombre del municipio"
                    className={`w-full px-4 py-3 rounded-xl bg-cream border ${
                      errors.city ? 'border-red-500' : 'border-beige-dark'
                    } text-coffee`}
                  />
                  {errors.city && (
                    <p className="text-red-600 mt-1">{errors.city}</p>
                  )}
                </div>
              )}

              <div>
                <label className="block font-bold text-coffee mb-1.5">
                  Barrio / Sector <span className="text-rose-deep">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={neighborhood}
                  onChange={(e) => setNeighborhood(e.target.value)}
                  placeholder="Ej. Chapinero / El Poblado / Ciudad Jardín"
                  className={`w-full px-4 py-3 rounded-xl bg-cream border ${
                    errors.neighborhood ? 'border-red-500' : 'border-beige-dark'
                  } text-coffee focus:outline-none focus:border-rose-accent`}
                />
                {errors.neighborhood && (
                  <p className="text-red-600 mt-1">{errors.neighborhood}</p>
                )}
              </div>

              <div>
                <label className="block font-bold text-coffee mb-1.5">
                  Apartamento, Torre, Interior o Conjunto (Opcional)
                </label>
                <input
                  type="text"
                  value={apartmentOrInterior}
                  onChange={(e) => setApartmentOrInterior(e.target.value)}
                  placeholder="Ej. Torre 2 Apto 401"
                  className="w-full px-4 py-3 rounded-xl bg-cream border border-beige-dark text-coffee focus:outline-none focus:border-rose-accent"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-bold text-coffee mb-1.5">
                  Dirección completa <span className="text-rose-deep">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Ej. Calle 85 # 15 - 24"
                  className={`w-full px-4 py-3 rounded-xl bg-cream border ${
                    errors.address ? 'border-red-500' : 'border-beige-dark'
                  } text-coffee focus:outline-none focus:border-rose-accent`}
                />
                {errors.address && (
                  <p className="text-red-600 mt-1">{errors.address}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="block font-bold text-coffee mb-1.5">
                  Indicaciones adicionales para la entrega (Opcional)
                </label>
                <textarea
                  rows={2}
                  value={additionalNotes}
                  onChange={(e) => setAdditionalNotes(e.target.value)}
                  placeholder="Ej. Dejar en portería o llamar al llegar."
                  className="w-full px-4 py-2.5 rounded-xl bg-cream border border-beige-dark text-coffee focus:outline-none focus:border-rose-accent"
                />
              </div>
            </div>
          </div>

          {/* 3. MÉTODOS DE PAGO (OBLIGATORIO: CONTRAENTREGA Y TRANSFERENCIA BANCARIA) */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-beige-dark shadow-card space-y-5">
            <div className="border-b border-beige pb-3">
              <span className="text-[11px] font-bold uppercase tracking-widest text-rose-deep">
                Paso 3 de 3
              </span>
              <h2 className="font-serif text-2xl font-bold text-coffee">
                Selecciona tu Método de Pago
              </h2>
              <p className="text-xs text-coffee-light mt-0.5">
                Elige una de las dos modalidades disponibles. Al seleccionar una tarjeta verás las condiciones e instrucciones actualizadas.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* OPCIÓN A: PAGO CONTRAENTREGA */}
              {settings.enableContraentrega && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod('contraentrega')}
                  className={`text-left p-5 rounded-2xl border-2 transition-all flex flex-col justify-between ${
                    paymentMethod === 'contraentrega'
                      ? 'border-coffee bg-rose-pastel/30 shadow-soft'
                      : 'border-beige-dark bg-cream/60 hover:bg-cream'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-xl bg-white border border-beige-dark flex items-center justify-center text-coffee">
                        <Truck className="w-5 h-5 text-rose-deep" />
                      </div>
                      <span
                        className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
                          paymentMethod === 'contraentrega'
                            ? 'bg-coffee text-cream'
                            : 'bg-beige text-coffee-light'
                        }`}
                      >
                        {paymentMethod === 'contraentrega'
                          ? '✓ Seleccionado'
                          : 'Seleccionar'}
                      </span>
                    </div>

                    <h3 className="font-serif text-xl font-bold text-coffee">
                      Pago contraentrega
                    </h3>
                    <p className="text-xs text-coffee-light leading-relaxed">
                      &ldquo;Realiza tu pedido y paga cuando recibas tus productos, sujeto a disponibilidad de esta modalidad en tu zona&rdquo;.
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-beige-dark/60 text-[11px] text-coffee-light">
                    {isCityInContraentregaList ? (
                      <span className="text-sage-dark font-semibold">
                        ✓ Cobertura principal disponible en {effectiveCity} (sujeta a validación de dirección por la asesora).
                      </span>
                    ) : (
                      <span className="text-amber-800 font-semibold">
                        ⚠ En {effectiveCity || 'tu municipio'} la cobertura contraentrega será verificada por la asesora antes del despacho.
                      </span>
                    )}
                  </div>
                </button>
              )}

              {/* OPCIÓN B: PAGO POR TRANSFERENCIA BANCARIA */}
              {settings.enableTransferencia && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod('transferencia')}
                  className={`text-left p-5 rounded-2xl border-2 transition-all flex flex-col justify-between ${
                    paymentMethod === 'transferencia'
                      ? 'border-coffee bg-rose-pastel/30 shadow-soft'
                      : 'border-beige-dark bg-cream/60 hover:bg-cream'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-xl bg-white border border-beige-dark flex items-center justify-center text-coffee">
                        <CreditCard className="w-5 h-5 text-sage-dark" />
                      </div>
                      <span
                        className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
                          paymentMethod === 'transferencia'
                            ? 'bg-coffee text-cream'
                            : 'bg-beige text-coffee-light'
                        }`}
                      >
                        {paymentMethod === 'transferencia'
                          ? '✓ Seleccionado'
                          : 'Seleccionar'}
                      </span>
                    </div>

                    <h3 className="font-serif text-xl font-bold text-coffee">
                      Pago por transferencia bancaria
                    </h3>
                    <p className="text-xs text-coffee-light leading-relaxed">
                      &ldquo;Realiza el pago mediante transferencia y envía tu comprobante para validar tu pedido&rdquo;.
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-beige-dark/60 text-[11px] text-coffee-light">
                    <span>
                      Estado inicial: <strong>Pendiente de verificación</strong> hasta que la administradora confirme el pago.
                    </span>
                  </div>
                </button>
              )}
            </div>

            {/* Dynamic Payment Instructions Panel */}
            {paymentMethod === 'contraentrega' ? (
              <div className="bg-cream rounded-2xl p-4 border border-beige-dark text-xs space-y-1.5 text-coffee">
                <p className="font-bold">
                  Condiciones de Pago Contraentrega:
                </p>
                <ul className="list-disc pl-4 space-y-1 text-coffee-light">
                  <li>
                    El pedido se considera confirmado cuando la asesora valida la cobertura de la transportadora en tu barrio y confirma el despacho por WhatsApp.
                  </li>
                  <li>
                    Asegúrate de contar con el valor exacto en efectivo al momento de la entrega en tu domicilio.
                  </li>
                  <li>
                    Tiempo estimado de entrega: <strong>5 a 9 días calendario desde la confirmación del pedido</strong>.
                  </li>
                </ul>
              </div>
            ) : (
              <div className="bg-cream rounded-2xl p-5 border border-beige-dark text-xs space-y-3 text-coffee">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-bold text-sm">
                    Datos Bancarios Configurados por la Administradora:
                  </p>
                  <button
                    type="button"
                    onClick={handleCopyBankDetails}
                    className="inline-flex items-center gap-1 text-xs font-semibold bg-white px-3 py-1 rounded-full border border-beige-dark hover:bg-rose-pastel/40"
                  >
                    {copiedBankField ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-sage-dark" />
                        <span>Copiado</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copiar datos</span>
                      </>
                    )}
                  </button>
                </div>

                {!settings.bankAccount.isConfigured && (
                  <div className="bg-amber-50 border border-amber-300 text-amber-900 p-3 rounded-xl text-[11px]">
                    Nota: Los datos bancarios se encuentran pendientes de personalización por la administradora en el Panel Admin &gt; Configuración. Al confirmar tu pedido, la asesora te compartirá los datos reales por WhatsApp.
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 bg-white p-4 rounded-xl border border-beige">
                  <div>
                    <span className="text-coffee-light block">Banco:</span>
                    <strong>{settings.bankAccount.bankName}</strong>
                  </div>
                  <div>
                    <span className="text-coffee-light block">Tipo de cuenta:</span>
                    <strong>{settings.bankAccount.accountType}</strong>
                  </div>
                  <div>
                    <span className="text-coffee-light block">Número de cuenta:</span>
                    <strong>{settings.bankAccount.accountNumber}</strong>
                  </div>
                  <div>
                    <span className="text-coffee-light block">Titular:</span>
                    <strong>{settings.bankAccount.holderName}</strong>
                  </div>
                  {settings.bankAccount.holderDocument && (
                    <div>
                      <span className="text-coffee-light block">Documento del titular:</span>
                      <strong>{settings.bankAccount.holderDocument}</strong>
                    </div>
                  )}
                  {settings.bankAccount.paymentKey && (
                    <div>
                      <span className="text-coffee-light block">Llave o identificador de pago:</span>
                      <strong>{settings.bankAccount.paymentKey}</strong>
                    </div>
                  )}
                </div>

                <p className="text-coffee-light leading-relaxed">
                  {settings.bankAccount.instructionsNote} Al finalizar este paso se habilitará el botón <strong>&ldquo;ENVIAR COMPROBANTE POR WHATSAPP&rdquo;</strong> con tu número único de pedido.
                </p>
              </div>
            )}
          </div>

          {/* 4. AUTORIZACIÓN DE DATOS PERSONALES (LEY 1581 DE 2012) */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-beige-dark shadow-card space-y-4 text-xs">
            <h3 className="font-serif text-xl font-bold text-coffee flex items-center gap-2">
              <FileText className="w-5 h-5 text-rose-deep" />
              <span>Protección de Datos Personales y Políticas Legales</span>
            </h3>

            {/* Mandatory Privacy Checkbox (Unchecked by default) */}
            <div className="space-y-1">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={privacyConsentAccepted}
                  onChange={(e) => setPrivacyConsentAccepted(e.target.checked)}
                  className="mt-1 rounded text-coffee focus:ring-rose-accent"
                />
                <span className="text-coffee leading-relaxed">
                  <strong>Autorización previa e informada (Ley 1581 de 2012):</strong> Autorizo de manera libre, previa, expresa e informada a <strong>{settings.legal.responsibleName}</strong> (Responsable del Tratamiento en {settings.storeName}) para tratar mis datos personales conforme a la{' '}
                  <Link
                    to="/politicas/tratamiento-de-datos"
                    target="_blank"
                    className="text-rose-deep font-bold underline"
                  >
                    Política de Tratamiento de Datos Personales
                  </Link>{' '}
                  y la{' '}
                  <Link
                    to="/politicas/privacidad"
                    target="_blank"
                    className="text-rose-deep font-bold underline"
                  >
                    Política de Privacidad
                  </Link>
                  , y declaro conocer los{' '}
                  <Link
                    to="/politicas/terminos"
                    target="_blank"
                    className="text-rose-deep font-bold underline"
                  >
                    Términos y Condiciones
                  </Link>
                  ,{' '}
                  <Link
                    to="/politicas/cambios-y-garantias"
                    target="_blank"
                    className="text-rose-deep font-bold underline"
                  >
                    Cambios y Devoluciones
                  </Link>{' '}
                  y{' '}
                  <Link
                    to="/politicas/envios"
                    target="_blank"
                    className="text-rose-deep font-bold underline"
                  >
                    Envíos y Entregas
                  </Link>{' '}
                  para la gestión y despacho de mi pedido. <span className="text-rose-deep">*</span>
                </span>
              </label>
              {errors.privacyConsent && (
                <p className="text-red-600 pl-7 font-semibold">
                  {errors.privacyConsent}
                </p>
              )}
            </div>

            {/* Optional & Separate Marketing Checkbox (Unchecked by default, non-conditioning) */}
            <div>
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={marketingConsentAccepted}
                  onChange={(e) => setMarketingConsentAccepted(e.target.checked)}
                  className="mt-1 rounded text-coffee focus:ring-rose-accent"
                />
                <span className="text-coffee-light leading-relaxed">
                  <strong>Autorización opcional de comunicaciones comerciales:</strong> Autorizo recibir información sobre lanzamientos de ciclo, promociones especiales y consejos de cuidado personal por WhatsApp o correo electrónico. (Esta casilla es opcional y no condiciona tu compra).
                </span>
              </label>
            </div>
          </div>
        </div>

        {/* Right Column: Order Summary Before Confirming */}
        <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-6">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-beige-dark shadow-soft space-y-6">
            <h2 className="font-serif text-2xl font-bold text-coffee border-b border-beige pb-3">
              Resumen de tu Pedido
            </h2>

            <ul className="space-y-3.5 max-h-80 overflow-y-auto pr-1">
              {validatedCart.items.map((item) => (
                <li
                  key={item.product.id}
                  className="flex items-center gap-3 bg-cream p-3 rounded-2xl border border-beige"
                >
                  <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0 border border-beige">
                    <ProductImage
                      src={item.product.images[0]}
                      alt={item.product.name}
                      brandLine={item.product.brandLine}
                      compact
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] font-bold uppercase text-sage-dark block">
                      {item.product.brandLine} • {item.product.reference}
                    </span>
                    <p className="text-xs font-bold text-coffee truncate">
                      {item.product.name}
                    </p>
                    <p className="text-[11px] text-coffee-light">
                      Cantidad: <strong>{item.quantity}</strong> ×{' '}
                      {formatCOP(item.unitPrice)}
                    </p>
                  </div>
                  <div className="text-right">
                    {item.discountPercent > 0 && (
                      <span className="text-[10px] text-coffee-light line-through block">
                        {formatCOP(item.unitRegularPrice * item.quantity)}
                      </span>
                    )}
                    <span className="text-xs font-bold text-coffee">
                      {formatCOP(item.lineSubtotal)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>

            <div className="border-t border-beige pt-4 space-y-2 text-xs">
              {validatedCart.totalDiscount > 0 && (
                <>
                  <div className="flex justify-between text-coffee-light">
                    <span>Subtotal precio regular:</span>
                    <span className="line-through">
                      {formatCOP(validatedCart.subtotalRegular)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sage-dark font-bold">
                    <span className="flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      Ahorro en promociones:
                    </span>
                    <span>-{formatCOP(validatedCart.totalDiscount)}</span>
                  </div>
                </>
              )}
              <div className="flex justify-between text-coffee">
                <span>Subtotal productos:</span>
                <strong>{formatCOP(validatedCart.subtotalFinal)}</strong>
              </div>
              <div className="flex justify-between text-coffee-light">
                <span>Costo de envío:</span>
                <span>
                  {validatedCart.shippingCost > 0
                    ? formatCOP(validatedCart.shippingCost)
                    : 'Por confirmar según municipio'}
                </span>
              </div>
              <div className="flex justify-between items-baseline text-base font-bold text-coffee pt-3 border-t border-beige">
                <span>Total a pagar (COP):</span>
                <span className="font-serif text-2xl">
                  {formatCOP(validatedCart.total)}
                </span>
              </div>
            </div>

            {/* Estimated Delivery Box in Summary */}
            <div className="bg-cream rounded-2xl p-4 border border-beige-dark text-xs space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-coffee">
                <Truck className="w-4 h-4 text-rose-deep shrink-0" />
                <span>
                  Tiempo estimado de entrega: {settings.shipping.estimatedDaysMin} a{' '}
                  {settings.shipping.estimatedDaysMax} días calendario
                </span>
              </div>
              <p className="text-[11px] text-coffee-light leading-relaxed">
                Contados a partir de la confirmación oficial del pedido (cuando la asesora confirma tu pedido contraentrega o verifica el comprobante de transferencia).
              </p>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-coffee hover:bg-coffee-dark disabled:opacity-50 text-cream font-bold text-sm py-4 px-6 rounded-full shadow-soft hover:shadow-soft-lg transition-all flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-5 h-5 text-[#25D366]" />
              <span>
                {isSubmitting
                  ? 'Registrando pedido...'
                  : 'CONFIRMAR PEDIDO Y PREPARAR WHATSAPP'}
              </span>
            </button>

            <div className="space-y-2 text-[11px] text-coffee-light text-center">
              <div className="flex items-center justify-center gap-2">
                <ShieldCheck className="w-4 h-4 text-sage-dark shrink-0" />
                <span>
                  Precios validados en Pesos Colombianos (COP). Tus datos están protegidos conforme a la Ley 1581 de 2012.
                </span>
              </div>
              <p>
                Consulta la{' '}
                <Link to="/politicas/informacion-vendedor" className="text-rose-deep underline font-semibold">
                  Información del vendedor
                </Link>{' '}
                o el portal de la{' '}
                <a
                  href="https://www.sic.gov.co/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-rose-deep underline font-semibold"
                >
                  Superintendencia de Industria y Comercio (SIC)
                </a>
                .
              </p>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
