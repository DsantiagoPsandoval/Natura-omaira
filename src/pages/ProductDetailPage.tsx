import React, { useState, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  ArrowLeft,
  Plus,
  Minus,
  Check,
  Truck,
  ShieldCheck,
  Sparkles,
  MessageCircle,
  Star,
  CheckCircle2,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  calculateDiscountPercent,
  formatCOP,
  getEffectiveUnitPrice,
  isPromoActive,
} from '../utils/securityAndFormat';
import { ProductCard } from '../components/catalog/ProductCard';
import { ProductImage } from '../components/common/ProductImage';
import { buildWhatsAppUrl } from '../services/whatsappService';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { products, addToCart, settings } = useStore();
  const navigate = useNavigate();

  const product = useMemo(
    () => products.find((p) => p.slug === slug || p.id === slug),
    [products, slug]
  );

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return products
      .filter((p) => p.id !== product.id && (p.category === product.category || p.brandLine === product.brandLine))
      .slice(0, 4);
  }, [products, product]);

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-serif text-3xl font-bold text-coffee">
          Producto no encontrado
        </h1>
        <p className="text-sm text-coffee-light">
          El producto que buscas no existe o fue retirado del catálogo.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 bg-coffee text-cream text-xs font-semibold px-6 py-3 rounded-full"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver al catálogo
        </Link>
      </div>
    );
  }

  const promoActive = isPromoActive(
    product.regularPrice,
    product.promoPrice,
    product.promoValidUntil
  );
  const finalPrice = getEffectiveUnitPrice(
    product.regularPrice,
    product.promoPrice,
    product.promoValidUntil
  );
  const discountPercent = promoActive
    ? calculateDiscountPercent(product.regularPrice, finalPrice)
    : 0;
  const isOutOfStock = !product.isAvailable || product.stock <= 0;

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addToCart(product.id, quantity);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1800);
  };

  const handleBuyNow = () => {
    if (isOutOfStock) return;
    addToCart(product.id, quantity);
    navigate('/checkout');
  };

  const askProductWhatsAppUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `¡Hola! Estoy viendo el producto "${product.name}" (Ref: ${product.reference}) en ${settings.storeName} por valor de ${formatCOP(finalPrice)} y quisiera hacer una consulta.`
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-16">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-coffee-light">
        <Link to="/" className="hover:text-coffee underline">
          Inicio
        </Link>
        <span>/</span>
        <Link
          to={`/?categoria=${product.category}#catalogo`}
          className="hover:text-coffee capitalize"
        >
          {product.category.replace(/-/g, ' ')}
        </Link>
        <span>/</span>
        <span className="text-coffee font-semibold truncate max-w-xs">
          {product.name}
        </span>
      </nav>

      {/* Product Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 bg-white rounded-[2.5rem] p-6 sm:p-10 border border-beige-dark shadow-soft">
        {/* Left: Photo Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative aspect-square rounded-3xl overflow-hidden bg-[#FAF7F3] border border-beige-dark">
            <ProductImage
              src={product.images[selectedImageIdx] || product.images[0]}
              alt={product.name}
              brandLine={product.brandLine}
              reference={product.reference}
              loading="eager"
            />
            <div className="absolute top-4 left-4 flex flex-col gap-2">
              {discountPercent > 0 && (
                <span className="bg-rose-deep text-white text-xs font-bold px-3.5 py-1.5 rounded-full shadow-sm flex items-center gap-1 w-fit">
                  <Sparkles className="w-3.5 h-3.5" />
                  -{discountPercent}% OFF
                </span>
              )}
              {product.promoLabel && (
                <span className="bg-white/95 backdrop-blur-sm text-coffee text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full border border-beige-dark shadow-sm w-fit">
                  {product.promoLabel}
                </span>
              )}
            </div>
          </div>

          {product.images.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-1">
              {product.images.map((imgUrl, idx) => (
                <button
                  key={imgUrl + idx}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  className={`w-20 h-20 rounded-2xl overflow-hidden border-2 shrink-0 transition-all ${
                    selectedImageIdx === idx
                      ? 'border-rose-deep scale-105'
                      : 'border-beige-dark opacity-70 hover:opacity-100'
                  }`}
                >
                  <ProductImage
                    src={imgUrl}
                    alt={`${product.name} vista ${idx + 1}`}
                    brandLine={product.brandLine}
                    compact
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Product Commercial Info */}
        <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-widest text-sage-dark bg-sage-light px-3 py-1 rounded-full">
                {product.brandLine}
              </span>
              <span className="text-xs font-semibold text-coffee-light">
                Referencia: <strong className="text-coffee">{product.reference}</strong>
              </span>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-coffee leading-tight">
              {product.name}
            </h1>

            {/* Reviews strictly only if real reviews exist */}
            {product.reviews && product.reviews.length > 0 && (
              <div className="flex items-center gap-1.5 text-xs text-coffee">
                <Star className="w-4 h-4 text-amber-500 fill-current" />
                <span className="font-bold">
                  {(
                    product.reviews.reduce((a, b) => a + b.rating, 0) /
                    product.reviews.length
                  ).toFixed(1)}
                </span>
                <span className="text-coffee-light">
                  ({product.reviews.length} reseñas verificadas)
                </span>
              </div>
            )}

            {/* Price Box in COP */}
            <div className="bg-cream rounded-2xl p-5 border border-beige-dark space-y-1">
              {discountPercent > 0 ? (
                <>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-coffee-light line-through">
                      Precio regular: {formatCOP(product.regularPrice)}
                    </span>
                    <span className="text-xs font-bold text-rose-deep bg-rose-pastel/70 px-2.5 py-0.5 rounded-full">
                      Ahorras {formatCOP(product.regularPrice - finalPrice)} ({discountPercent}%)
                    </span>
                  </div>
                  <div className="text-3xl font-bold text-coffee">
                    {formatCOP(finalPrice)}{' '}
                    <span className="text-xs font-normal text-coffee-light">COP</span>
                  </div>
                </>
              ) : (
                <div className="text-3xl font-bold text-coffee">
                  {formatCOP(product.regularPrice)}{' '}
                  <span className="text-xs font-normal text-coffee-light">COP</span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs">
                <span className="text-coffee-light">
                  Contenido: <strong className="text-coffee">{product.volumeOrWeight}</strong>
                </span>
                {isOutOfStock ? (
                  <span className="text-red-700 font-bold">Producto agotado temporalmente</span>
                ) : (
                  <span className="text-sage-dark font-bold">
                    ✓ Disponible ({product.stock} unidades en inventario)
                  </span>
                )}
              </div>
            </div>

            <p className="text-sm text-coffee-light leading-relaxed">
              {product.description}
            </p>

            {/* Benefits List */}
            {product.benefits && product.benefits.length > 0 && (
              <div className="space-y-2 pt-1">
                <h2 className="font-serif text-lg font-bold text-coffee">
                  Beneficios y Características
                </h2>
                <ul className="space-y-1.5 text-xs text-coffee-light">
                  {product.benefits.map((b, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-sage-dark shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Technical Tags */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-2 text-xs">
              <div className="bg-cream p-2.5 rounded-xl border border-beige">
                <span className="text-[10px] uppercase text-coffee-light block">
                  Tipo de producto
                </span>
                <strong className="text-coffee">{product.productType}</strong>
              </div>
              <div className="bg-cream p-2.5 rounded-xl border border-beige">
                <span className="text-[10px] uppercase text-coffee-light block">
                  Público
                </span>
                <strong className="text-coffee">{product.audience}</strong>
              </div>
              {product.olfactoryFamily !== 'No aplica' && (
                <div className="bg-cream p-2.5 rounded-xl border border-beige">
                  <span className="text-[10px] uppercase text-coffee-light block">
                    Familia olfativa
                  </span>
                  <strong className="text-coffee">{product.olfactoryFamily}</strong>
                </div>
              )}
              {product.skinType !== 'No aplica' && (
                <div className="bg-cream p-2.5 rounded-xl border border-beige">
                  <span className="text-[10px] uppercase text-coffee-light block">
                    Tipo de piel
                  </span>
                  <strong className="text-coffee">{product.skinType}</strong>
                </div>
              )}
              {product.hairType !== 'No aplica' && (
                <div className="bg-cream p-2.5 rounded-xl border border-beige">
                  <span className="text-[10px] uppercase text-coffee-light block">
                    Tipo de cabello
                  </span>
                  <strong className="text-coffee">{product.hairType}</strong>
                </div>
              )}
            </div>
          </div>

          {/* Purchase Controls & Delivery Guarantee */}
          <div className="space-y-4 pt-4 border-t border-beige">
            {!isOutOfStock && (
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center bg-cream border border-beige-dark rounded-full px-3 py-2">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-1 text-coffee hover:text-rose-deep"
                    aria-label="Disminuir cantidad"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-4 text-sm font-bold text-coffee">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((q) => Math.min(product.stock, q + 1))
                    }
                    className="p-1 text-coffee hover:text-rose-deep"
                    aria-label="Aumentar cantidad"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAddToCart}
                  className={`flex-1 py-3.5 px-6 rounded-full font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition-all ${
                    justAdded
                      ? 'bg-sage-dark text-white'
                      : 'bg-coffee hover:bg-coffee-dark text-cream'
                  }`}
                >
                  {justAdded ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Agregado al Carrito</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" />
                      <span>Agregar al Carrito</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="w-full sm:w-auto bg-rose-pastel hover:bg-rose-accent hover:text-white text-coffee font-bold text-xs sm:text-sm py-3.5 px-6 rounded-full transition-colors"
                >
                  Comprar ahora
                </button>
              </div>
            )}

            <a
              href={askProductWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full border border-beige-dark text-xs font-semibold text-coffee hover:bg-cream transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#25D366]" />
              <span>Consultar sobre este producto por WhatsApp</span>
            </a>

            {/* Delivery & Payment Trust Notice */}
            <div className="bg-rose-pastel/30 rounded-2xl p-4 border border-rose-accent/30 space-y-1.5 text-xs text-coffee">
              <div className="flex items-center gap-2 font-bold">
                <Truck className="w-4 h-4 text-rose-deep shrink-0" />
                <span>
                  Tiempo estimado de entrega: {settings.shipping.estimatedDaysMin} a {settings.shipping.estimatedDaysMax} días calendario desde la confirmación de la compra.
                </span>
              </div>
              <div className="flex items-center gap-2 text-coffee-light">
                <ShieldCheck className="w-4 h-4 text-sage-dark shrink-0" />
                <span>
                  Disponible para Pago Contraentrega (sujeto a cobertura) y Transferencia Bancaria.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Usage Instructions */}
      {product.usageInstructions && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-beige-dark shadow-card">
          <h2 className="font-serif text-2xl font-bold text-coffee mb-2">
            Modo de Uso Recomendado
          </h2>
          <p className="text-xs sm:text-sm text-coffee-light leading-relaxed">
            {product.usageInstructions}
          </p>
        </div>
      )}

      {/* Related / Recommended Products */}
      {relatedProducts.length > 0 && (
        <section className="space-y-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-rose-deep">
              Completa tu ritual
            </span>
            <h2 className="font-serif text-3xl font-bold text-coffee mt-1">
              Productos Relacionados y Recomendados
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
