import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingBag,
  Eye,
  Plus,
  Minus,
  Check,
  Star,
  Sparkles,
} from 'lucide-react';
import { Product } from '../../types';
import { ProductImage } from '../common/ProductImage';
import { useStore } from '../../context/StoreContext';
import {
  calculateDiscountPercent,
  formatCOP,
  getEffectiveUnitPrice,
  isPromoActive,
} from '../../utils/securityAndFormat';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useStore();
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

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

  const averageRating =
    product.reviews && product.reviews.length > 0
      ? (
          product.reviews.reduce((sum, r) => sum + r.rating, 0) /
          product.reviews.length
        ).toFixed(1)
      : null;

  const handleAdd = () => {
    if (isOutOfStock) return;
    addToCart(product.id, quantity);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1600);
  };

  return (
    <article className="group bg-white rounded-3xl border border-beige-dark/80 shadow-card hover:shadow-soft-lg transition-all duration-300 flex flex-col overflow-hidden">
      {/* Product Image Header */}
      <div className="relative aspect-square bg-[#FAF7F3] overflow-hidden border-b border-beige/60">
        <Link to={`/producto/${product.slug}`} className="block w-full h-full">
          <ProductImage
            src={product.images[0]}
            alt={product.name}
            brandLine={product.brandLine}
            reference={product.reference}
            imgClassName="group-hover:scale-105 transition-transform duration-500"
          />
        </Link>

        {/* Badges Top Left */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 max-w-[70%]">
          {discountPercent > 0 && (
            <span className="inline-flex items-center gap-1 bg-rose-deep text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm w-fit">
              <Sparkles className="w-3 h-3" />
              -{discountPercent}% OFF
            </span>
          )}
          {product.promoLabel && (
            <span className="bg-white/95 backdrop-blur-sm text-coffee text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border border-beige-dark shadow-sm w-fit">
              {product.promoLabel}
            </span>
          )}
          {product.isNew && (
            <span className="bg-sage-dark text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-sm w-fit">
              Novedad
            </span>
          )}
        </div>

        {/* Availability Badge Top Right */}
        <div className="absolute top-3 right-3">
          {isOutOfStock ? (
            <span className="bg-coffee-dark/90 text-cream text-[10px] font-semibold px-2.5 py-1 rounded-full">
              Agotado
            </span>
          ) : (
            <span className="bg-white/90 backdrop-blur-sm text-sage-dark text-[10px] font-bold px-2.5 py-1 rounded-full border border-sage/40">
              Disponible ({product.stock})
            </span>
          )}
        </div>
      </div>

      {/* Product Body */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <div className="flex items-center justify-between gap-2 text-[11px] text-coffee-light font-semibold uppercase tracking-wider mb-1">
            <span className="text-sage-dark">{product.brandLine}</span>
            <span>{product.reference}</span>
          </div>

          <Link
            to={`/producto/${product.slug}`}
            className="block font-serif text-lg sm:text-xl font-bold text-coffee group-hover:text-rose-deep transition-colors line-clamp-2 leading-snug"
          >
            {product.name}
          </Link>

          <p className="text-xs text-coffee-light line-clamp-2 mt-1.5 leading-relaxed">
            {product.description}
          </p>

          {/* Show rating strictly ONLY if real reviews exist */}
          {averageRating && (
            <div className="flex items-center gap-1 mt-2 text-xs text-coffee">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-current" />
              <span className="font-bold">{averageRating}</span>
              <span className="text-coffee-light">
                ({product.reviews.length}{' '}
                {product.reviews.length === 1 ? 'reseña' : 'reseñas'})
              </span>
            </div>
          )}
        </div>

        <div className="pt-2 border-t border-beige space-y-3">
          {/* Pricing in COP */}
          <div className="flex items-baseline justify-between">
            <div>
              {discountPercent > 0 ? (
                <>
                  <span className="text-xs text-coffee-light line-through block">
                    Antes: {formatCOP(product.regularPrice)}
                  </span>
                  <span className="text-xl font-bold text-coffee">
                    {formatCOP(finalPrice)}
                  </span>
                </>
              ) : (
                <>
                  <span className="text-[11px] text-coffee-light block">
                    Precio regular
                  </span>
                  <span className="text-xl font-bold text-coffee">
                    {formatCOP(product.regularPrice)}
                  </span>
                </>
              )}
            </div>
            <span className="text-[11px] text-coffee-light font-medium bg-cream px-2.5 py-1 rounded-full border border-beige">
              {product.volumeOrWeight}
            </span>
          </div>

          {/* Quantity selector + Action buttons */}
          <div className="flex items-center gap-2">
            {!isOutOfStock && (
              <div
                className="inline-flex items-center bg-cream border border-beige-dark rounded-full px-1.5 py-1 shrink-0"
                aria-label="Selector de cantidad"
              >
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-1 text-coffee hover:text-rose-deep transition-colors"
                  aria-label="Disminuir cantidad"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-2 text-xs font-bold text-coffee min-w-[22px] text-center">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(product.stock, q + 1))
                  }
                  className="p-1 text-coffee hover:text-rose-deep transition-colors"
                  aria-label="Aumentar cantidad"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <button
              type="button"
              disabled={isOutOfStock}
              onClick={handleAdd}
              className={`flex-1 py-2.5 px-3 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 transition-all shadow-sm ${
                isOutOfStock
                  ? 'bg-beige text-coffee-light cursor-not-allowed'
                  : justAdded
                  ? 'bg-sage-dark text-white'
                  : 'bg-coffee hover:bg-coffee-dark text-cream'
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Agregado</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>{isOutOfStock ? 'Sin stock' : 'Agregar'}</span>
                </>
              )}
            </button>

            <Link
              to={`/producto/${product.slug}`}
              title="Ver detalles del producto"
              className="p-2.5 rounded-full bg-rose-pastel/50 hover:bg-rose-pastel text-coffee transition-colors shrink-0"
              aria-label={`Ver detalles de ${product.name}`}
            >
              <Eye className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
};
