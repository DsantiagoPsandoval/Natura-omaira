import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  PackageSearch,
  Truck,
  CheckCircle2,
  Clock,
  AlertCircle,
  MessageCircle,
  CreditCard,
  ShieldCheck,
  ArrowLeft,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Order, OrderStatus } from '../types';
import { formatCOP } from '../utils/securityAndFormat';
import {
  buildPaymentReceiptWhatsAppUrl,
  buildWhatsAppUrl,
} from '../services/whatsappService';

const ORDERED_STATUSES: OrderStatus[] = [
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

export const OrderTrackingPage: React.FC = () => {
  const { trackOrderByIdAndPhone, settings } = useStore();
  const [searchParams] = useSearchParams();

  const [orderIdInput, setOrderIdInput] = useState(
    searchParams.get('pedido') || ''
  );
  const [phoneInput, setPhoneInput] = useState('');
  const [searchedOrder, setSearchedOrder] = useState<Order | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    const paramId = searchParams.get('pedido');
    if (paramId) setOrderIdInput(paramId);
  }, [searchParams]);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSearchedOrder(null);
    setIsSearching(true);

    try {
      const result = await trackOrderByIdAndPhone(orderIdInput, phoneInput);
      if (!result.found || !result.order) {
        setErrorMsg(
          result.error ||
            'No encontramos un pedido con esos datos. Verifica el número de pedido y el teléfono asociado.'
        );
      } else {
        setSearchedOrder(result.order);
      }
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
      <div className="text-center space-y-2">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-coffee-light hover:text-coffee mb-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver a la tienda
        </Link>
        <div className="w-14 h-14 rounded-full bg-rose-pastel/70 text-coffee mx-auto flex items-center justify-center shadow-sm">
          <PackageSearch className="w-7 h-7 text-rose-deep" />
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-coffee">
          Consulta el estado de tu pedido
        </h1>
        <p className="text-xs sm:text-sm text-coffee-light max-w-xl mx-auto">
          Ingresa tu número único de pedido (ej. <strong>NAT-261122-4829</strong>) y el número de teléfono celular registrado en la compra. Por privacidad y seguridad, solo se muestra la información al titular que suministre ambos datos.
        </p>
      </div>

      {/* Lookup Form */}
      <form
        onSubmit={handleLookup}
        className="bg-white rounded-3xl p-6 sm:p-8 border border-beige-dark shadow-soft space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-bold text-coffee mb-1.5">
              Número de Pedido <span className="text-rose-deep">*</span>
            </label>
            <input
              type="text"
              required
              value={orderIdInput}
              onChange={(e) => setOrderIdInput(e.target.value)}
              placeholder="Ej. NAT-261122-1234"
              className="w-full px-4 py-3 rounded-xl bg-cream border border-beige-dark text-coffee uppercase focus:outline-none focus:border-rose-accent"
            />
          </div>

          <div>
            <label className="block font-bold text-coffee mb-1.5">
              Número de Teléfono Asociado <span className="text-rose-deep">*</span>
            </label>
            <input
              type="tel"
              required
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
              placeholder="Ej. 3001234567"
              className="w-full px-4 py-3 rounded-xl bg-cream border border-beige-dark text-coffee focus:outline-none focus:border-rose-accent"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isSearching}
          className="w-full sm:w-auto bg-coffee hover:bg-coffee-dark text-cream font-bold text-xs sm:text-sm px-8 py-3.5 rounded-full shadow-sm transition-all flex items-center justify-center gap-2"
        >
          <PackageSearch className="w-4 h-4" />
          <span>{isSearching ? 'Consultando...' : 'Consultar Estado del Pedido'}</span>
        </button>

        {errorMsg && (
          <div className="bg-red-50 border border-red-200 text-red-900 rounded-2xl p-4 flex items-center gap-3 text-xs">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
      </form>

      {/* Order Status Result Card */}
      {searchedOrder && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-beige-dark shadow-soft-lg space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-beige pb-5">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-sage-dark">
                Pedido Verificado
              </span>
              <h2 className="font-serif text-3xl font-bold text-coffee">
                #{searchedOrder.id}
              </h2>
              <p className="text-xs text-coffee-light mt-0.5">
                Registrado el{' '}
                {new Date(searchedOrder.createdAt).toLocaleDateString('es-CO', {
                  day: '2-digit',
                  month: 'long',
                  year: 'numeric',
                })}{' '}
                • Ciudad de destino: <strong>{searchedOrder.customer.city}</strong>
              </p>
            </div>

            <div className="bg-rose-pastel/60 border border-rose-accent px-5 py-3 rounded-2xl text-right">
              <span className="text-[10px] font-bold uppercase tracking-wider text-coffee-light block">
                Estado actual del pedido
              </span>
              <span className="font-serif text-xl font-bold text-coffee">
                {searchedOrder.status}
              </span>
            </div>
          </div>

          {/* All 9 Official Possible Statuses Reference & Progress */}
          <div className="space-y-3">
            <h3 className="font-serif text-lg font-bold text-coffee">
              Etapas del Pedido
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
              {ORDERED_STATUSES.map((st, idx) => {
                const isCurrent = searchedOrder.status === st;
                const wasReached = searchedOrder.statusHistory.some(
                  (h) => h.status === st
                );
                return (
                  <div
                    key={st}
                    className={`p-3 rounded-xl border flex items-center gap-2 ${
                      isCurrent
                        ? 'bg-coffee text-cream border-coffee font-bold shadow-sm'
                        : wasReached
                        ? 'bg-sage-light/70 text-coffee border-sage font-semibold'
                        : 'bg-cream/50 text-coffee-light border-beige'
                    }`}
                  >
                    <span className="w-5 h-5 rounded-full text-[10px] flex items-center justify-center bg-white/20 border border-current shrink-0">
                      {idx + 1}
                    </span>
                    <span className="truncate">{st}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Payment Verification & Delivery Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="bg-cream p-4 rounded-2xl border border-beige-dark space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-coffee">
                <CreditCard className="w-4 h-4 text-rose-deep" />
                <span>
                  Modalidad de Pago:{' '}
                  {searchedOrder.paymentMethod === 'contraentrega'
                    ? 'Pago Contraentrega'
                    : 'Transferencia Bancaria'}
                </span>
              </div>
              <p className="text-coffee-light">
                Estado del pago:{' '}
                <strong className="text-coffee">
                  {searchedOrder.paymentVerified
                    ? 'Pago verificado por la administradora'
                    : searchedOrder.paymentMethod === 'transferencia'
                    ? 'Pendiente de verificación de comprobante'
                    : 'Se paga al recibir el pedido'}
                </strong>
              </p>
              {searchedOrder.paymentMethod === 'transferencia' &&
                !searchedOrder.paymentVerified && (
                  <div className="pt-2">
                    <a
                      href={buildPaymentReceiptWhatsAppUrl(searchedOrder, settings)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 bg-coffee text-cream font-bold px-4 py-2 rounded-full text-[11px]"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
                      <span>ENVIAR COMPROBANTE POR WHATSAPP</span>
                    </a>
                  </div>
                )}
            </div>

            <div className="bg-cream p-4 rounded-2xl border border-beige-dark space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-coffee">
                <Truck className="w-4 h-4 text-sage-dark" />
                <span>Tiempo Estimado de Entrega</span>
              </div>
              <p className="text-coffee-light">
                <strong>
                  Entre {settings.shipping.estimatedDaysMin} y{' '}
                  {settings.shipping.estimatedDaysMax} días calendario
                </strong>{' '}
                contados desde la confirmación oficial de la compra.
              </p>
            </div>
          </div>

          {/* Order Items & Timeline History */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            <div className="space-y-3">
              <h3 className="font-serif text-lg font-bold text-coffee border-b border-beige pb-2">
                Productos del Pedido
              </h3>
              <ul className="space-y-2 text-xs">
                {searchedOrder.items.map((item) => (
                  <li
                    key={item.productId}
                    className="flex justify-between items-center bg-cream p-3 rounded-xl border border-beige"
                  >
                    <div>
                      <span className="font-bold text-coffee block">
                        {item.name}
                      </span>
                      <span className="text-coffee-light">
                        Ref: {item.reference} • Cant: {item.quantity}
                      </span>
                    </div>
                    <strong className="text-coffee">
                      {formatCOP(item.subtotal)}
                    </strong>
                  </li>
                ))}
              </ul>
              <div className="flex justify-between items-center pt-2 border-t border-beige text-sm font-bold text-coffee">
                <span>Total del Pedido:</span>
                <span>{formatCOP(searchedOrder.total)}</span>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="font-serif text-lg font-bold text-coffee border-b border-beige pb-2">
                Historial de Actualizaciones
              </h3>
              <ol className="space-y-3 text-xs">
                {searchedOrder.statusHistory.map((h, i) => (
                  <li
                    key={h.timestamp + i}
                    className="flex items-start gap-3 bg-cream p-3 rounded-xl border border-beige"
                  >
                    <CheckCircle2 className="w-4 h-4 text-sage-dark shrink-0 mt-0.5" />
                    <div>
                      <div className="flex items-center gap-2">
                        <strong className="text-coffee">{h.status}</strong>
                        <span className="text-[10px] text-coffee-light flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(h.timestamp).toLocaleString('es-CO')}
                        </span>
                      </div>
                      <p className="text-coffee-light mt-0.5">{h.note}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className="pt-4 border-t border-beige flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-coffee-light flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-sage-dark" />
              Consulta protegida: no exponemos datos sensibles ni pedidos de otros clientes.
            </span>
            <a
              href={buildWhatsAppUrl(
                settings.whatsappNumber,
                `¡Hola! Quisiera consultar sobre mi pedido #${searchedOrder.id} que se encuentra en estado "${searchedOrder.status}".`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-coffee hover:text-rose-deep underline"
            >
              <MessageCircle className="w-4 h-4 text-[#25D366]" />
              <span>Consultar con la asesora por WhatsApp</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
};
