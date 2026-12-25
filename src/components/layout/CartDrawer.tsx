import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  X,
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  Truck,
  Sparkles,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { ProductImage } from '../common/ProductImage';
import { formatCOP } from '../../utils/securityAndFormat';

export const CartDrawer: React.FC = () => {
  const {
    isCartDrawerOpen,
    setIsCartDrawerOpen,
    validatedCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    settings,
  } = useStore();
  const navigate = useNavigate();

  if (!isCartDrawerOpen) return null;

  const handleProceedToCheckout = () => {
    setIsCartDrawerOpen(false);
    navigate('/checkout');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={() => setIsCartDrawerOpen(false)}
        className="fixed inset-0 bg-coffee-dark/50 backdrop-blur-sm transition-opacity"
        aria-hidden="true"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-cream shadow-2xl flex flex-col justify-between">
          {/* Header */}
          <div className="p-5 bg-white border-b border-beige-dark flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-rose-pastel/70 flex items-center justify-center text-coffee">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-serif text-xl font-bold text-coffee">
                  Tu Carrito de Compras
                </h2>
                <p className="text-xs text-coffee-light">
                  {validatedCart.totalItemsCount}{' '}
                  {validatedCart.totalItemsCount === 1 ? 'producto seleccionado' : 'productos seleccionados'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsCartDrawerOpen(false)}
              className="p-2 rounded-full text-coffee-light hover:text-coffee hover:bg-beige/60 transition-colors"
              aria-label="Cerrar carrito"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Shipping Estimate Info Bar */}
          <div className="bg-rose-pastel/40 border-b border-rose-accent/30 px-5 py-2.5 flex items-center gap-2 text-xs text-coffee">
            <Truck className="w-4 h-4 text-rose-deep shrink-0" />
            <span>
              Tiempo estimado de entrega: <strong>{settings.shipping.estimatedDaysMin} a {settings.shipping.estimatedDaysMax} días calendario</strong> desde la confirmación del pedido.
            </span>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {validatedCart.items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4">
                <div className="w-20 h-20 rounded-full bg-beige flex items-center justify-center text-coffee-light mb-4">
                  <ShoppingBag className="w-10 h-10 stroke-[1.5]" />
                </div>
                <h3 className="font-serif text-2xl font-bold text-coffee mb-2">
                  Tu carrito está vacío
                </h3>
                <p className="text-sm text-coffee-light mb-6 max-w-xs">
                  Explora nuestras fragancias, pulpas hidratantes, tratamientos capilares y kits de regalo Natura.
                </p>
                <button
                  type="button"
                  onClick={() => setIsCartDrawerOpen(false)}
                  className="bg-coffee hover:bg-coffee-dark text-cream text-sm font-semibold px-6 py-3 rounded-full transition-colors shadow-sm"
                >
                  Explorar Catálogo
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between pb-1">
                  <span className="text-xs font-medium text-coffee-light">
                    Resumen actualizado en tiempo real
                  </span>
                  <button
                    type="button"
                    onClick={clearCart}
                    className="text-xs text-rose-deep hover:underline flex items-center gap-1 font-medium"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Vaciar carrito
                  </button>
                </div>

                {validatedCart.items.map((item) => (
                  <div
                    key={item.product.id}
                    className="bg-white rounded-2xl p-3.5 border border-beige-dark shadow-card flex gap-3.5 items-center"
                  >
                    <Link
                      to={`/producto/${item.product.slug}`}
                      onClick={() => setIsCartDrawerOpen(false)}
                      className="w-20 h-20 rounded-xl overflow-hidden bg-cream shrink-0 border border-beige"
                    >
                      <ProductImage
                        src={item.product.images[0]}
                        alt={item.product.name}
                        brandLine={item.product.brandLine}
                        compact
                      />
                    </Link>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-sage-dark block">
                            {item.product.brandLine} • {item.product.reference}
                          </span>
                          <Link
                            to={`/producto/${item.product.slug}`}
                            onClick={() => setIsCartDrawerOpen(false)}
                            className="text-sm font-semibold text-coffee hover:text-rose-deep line-clamp-2 leading-snug"
                          >
                            {item.product.name}
                          </Link>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.product.id)}
                          className="text-coffee-light/70 hover:text-red-600 p-1 transition-colors"
                          aria-label={`Eliminar ${item.product.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Price & Quantity Controls */}
                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <div>
                          {item.discountPercent > 0 && (
                            <span className="text-[11px] text-coffee-light line-through block">
                              {formatCOP(item.unitRegularPrice)} c/u
                            </span>
                          )}
                          <span className="text-sm font-bold text-coffee">
                            {formatCOP(item.lineSubtotal)}
                          </span>
                        </div>

                        <div className="inline-flex items-center bg-cream border border-beige-dark rounded-full px-1.5 py-0.5">
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQuantity(item.product.id, item.quantity - 1)
                            }
                            className="p-1 text-coffee hover:text-rose-deep transition-colors"
                            aria-label="Disminuir cantidad"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2.5 text-xs font-bold text-coffee">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQuantity(item.product.id, item.quantity + 1)
                            }
                            disabled={item.quantity >= item.product.stock}
                            className="p-1 text-coffee hover:text-rose-deep disabled:opacity-40 transition-colors"
                            aria-label="Aumentar cantidad"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>

          {/* Footer Totals & Actions */}
          {validatedCart.items.length > 0 && (
            <div className="p-5 bg-white border-t border-beige-dark space-y-4">
              <div className="space-y-1.5 text-sm">
                {validatedCart.totalDiscount > 0 && (
                  <>
                    <div className="flex justify-between text-xs text-coffee-light">
                      <span>Precio regular:</span>
                      <span className="line-through">
                        {formatCOP(validatedCart.subtotalRegular)}
                      </span>
                    </div>
                    <div className="flex justify-between text-xs font-semibold text-sage-dark">
                      <span className="flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5" />
                        Descuento aplicado:
                      </span>
                      <span>-{formatCOP(validatedCart.totalDiscount)}</span>
                    </div>
                  </>
                )}
                <div className="flex justify-between text-coffee-light text-xs">
                  <span>Subtotal productos:</span>
                  <span className="font-semibold text-coffee">
                    {formatCOP(validatedCart.subtotalFinal)}
                  </span>
                </div>
                <div className="flex justify-between text-coffee-light text-xs">
                  <span>Envío estimado:</span>
                  <span>
                    {validatedCart.shippingCost > 0
                      ? formatCOP(validatedCart.shippingCost)
                      : 'Se confirma en el checkout'}
                  </span>
                </div>
                <div className="flex justify-between items-baseline pt-2 border-t border-beige text-base font-bold text-coffee">
                  <span>Total estimado (COP):</span>
                  <span className="text-xl font-serif">{formatCOP(validatedCart.total)}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                <button
                  type="button"
                  onClick={handleProceedToCheckout}
                  className="w-full bg-coffee hover:bg-coffee-dark text-cream font-semibold py-3.5 px-6 rounded-full shadow-soft flex items-center justify-center gap-2 transition-all"
                >
                  <span>Continuar al Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsCartDrawerOpen(false)}
                  className="w-full bg-beige/70 hover:bg-beige text-coffee font-medium py-2.5 px-6 rounded-full text-xs transition-colors"
                >
                  Seguir comprando
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
