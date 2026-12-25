import React, { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Sparkles,
  Truck,
  ShieldCheck,
  Search,
  SlidersHorizontal,
  X,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Phone,
  Clock,
  Instagram,
  Facebook,
  Mail,
  MessageCircle,
  CheckCircle2,
  CreditCard,
  RotateCcw,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  BRAND_LINES,
  CATEGORIES,
  FAQ_ITEMS,
} from '../data/initialCatalog';
import {
  AudienceType,
  CategoryId,
  FragranceType,
  HairType,
  OlfactoryFamily,
  SkinType,
} from '../types';
import {
  calculateDiscountPercent,
  formatCOP,
  getEffectiveUnitPrice,
  isPromoActive,
} from '../utils/securityAndFormat';
import { ProductCard } from '../components/catalog/ProductCard';
import { buildWhatsAppUrl } from '../services/whatsappService';

export const HomePage: React.FC = () => {
  const { products, banners, settings } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  // Banner Carousel index
  const activeBanners = useMemo(
    () => banners.filter((b) => b.isActive),
    [banners]
  );
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);

  // Filters State
  const [searchQuery, setSearchQuery] = useState(
    searchParams.get('buscar') || ''
  );
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'todas'>(
    (searchParams.get('categoria') as CategoryId) || 'todas'
  );
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>(
    searchParams.get('subcategoria') || 'todas'
  );
  const [selectedBrand, setSelectedBrand] = useState<string>(
    searchParams.get('marca') || 'todas'
  );
  const [selectedAudience, setSelectedAudience] = useState<AudienceType | 'todas'>('todas');
  const [selectedOlfactory, setSelectedOlfactory] = useState<OlfactoryFamily | 'todas'>('todas');
  const [selectedFragranceType, setSelectedFragranceType] = useState<FragranceType | 'todas'>('todas');
  const [selectedSkinType, setSelectedSkinType] = useState<SkinType | 'todas'>('todas');
  const [selectedHairType, setSelectedHairType] = useState<HairType | 'todas'>('todas');
  const [minDiscountTier, setMinDiscountTier] = useState<number>(0); // 0, 20, 30, 40, 50
  const [onlyOffers, setOnlyOffers] = useState<boolean>(
    searchParams.get('ofertas') === 'true'
  );
  const [onlyFeatured, setOnlyFeatured] = useState<boolean>(false);
  const [maxPriceFilter, setMaxPriceFilter] = useState<number>(350000);
  const [sortBy, setSortBy] = useState<
    'destacados' | 'mas-vendidos' | 'precio-menor' | 'precio-mayor' | 'novedades' | 'ofertas'
  >('destacados');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  // Active Promotion tier tab in the "Ofertas especiales para consentirte" section
  const [activePromoTab, setActivePromoTab] = useState<'todas' | 20 | 30 | 40 | 50>('todas');

  // FAQ Accordion State
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  // Sync URL query parameters to filter states
  useEffect(() => {
    const catParam = searchParams.get('categoria') as CategoryId | null;
    const subParam = searchParams.get('subcategoria');
    const brandParam = searchParams.get('marca');
    const searchParam = searchParams.get('buscar');
    const offersParam = searchParams.get('ofertas');

    if (catParam && CATEGORIES.some((c) => c.id === catParam)) {
      setSelectedCategory(catParam);
    } else if (!catParam) {
      setSelectedCategory('todas');
    }

    setSelectedSubcategory(subParam || 'todas');
    setSelectedBrand(brandParam || 'todas');
    if (searchParam !== null) setSearchQuery(searchParam);
    if (offersParam === 'true') setOnlyOffers(true);
  }, [searchParams]);

  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedCategory('todas');
    setSelectedSubcategory('todas');
    setSelectedBrand('todas');
    setSelectedAudience('todas');
    setSelectedOlfactory('todas');
    setSelectedFragranceType('todas');
    setSelectedSkinType('todas');
    setSelectedHairType('todas');
    setMinDiscountTier(0);
    setOnlyOffers(false);
    setOnlyFeatured(false);
    setMaxPriceFilter(350000);
    setSortBy('destacados');
    setSearchParams({});
  };

  // Promotional products strictly calculated from real regularPrice and promoPrice
  const promotionalProducts = useMemo(() => {
    return products
      .filter((p) => {
        const active = isPromoActive(p.regularPrice, p.promoPrice, p.promoValidUntil);
        if (!active) return false;
        const pct = calculateDiscountPercent(p.regularPrice, p.promoPrice);
        if (activePromoTab === 'todas') return pct > 0;
        if (activePromoTab === 50) return pct >= 50;
        if (activePromoTab === 40) return pct >= 40 && pct < 50;
        if (activePromoTab === 30) return pct >= 30 && pct < 40;
        if (activePromoTab === 20) return pct >= 20 && pct < 30;
        return true;
      })
      .sort((a, b) => {
        const pctA = calculateDiscountPercent(a.regularPrice, a.promoPrice);
        const pctB = calculateDiscountPercent(b.regularPrice, b.promoPrice);
        return pctB - pctA;
      });
  }, [products, activePromoTab]);

  // Filtered and sorted main catalog
  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return products
      .filter((product) => {
        const effectivePrice = getEffectiveUnitPrice(
          product.regularPrice,
          product.promoPrice,
          product.promoValidUntil
        );
        const promoActive = isPromoActive(
          product.regularPrice,
          product.promoPrice,
          product.promoValidUntil
        );
        const discountPct = promoActive
          ? calculateDiscountPercent(product.regularPrice, effectivePrice)
          : 0;

        if (query) {
          const matchesName = product.name.toLowerCase().includes(query);
          const matchesRef = product.reference.toLowerCase().includes(query);
          const matchesBrand = product.brandLine.toLowerCase().includes(query);
          const matchesType = product.productType.toLowerCase().includes(query);
          const matchesDesc = product.description.toLowerCase().includes(query);
          if (!matchesName && !matchesRef && !matchesBrand && !matchesType && !matchesDesc) {
            return false;
          }
        }

        if (selectedCategory !== 'todas' && product.category !== selectedCategory) {
          return false;
        }
        if (selectedSubcategory !== 'todas' && product.subcategory !== selectedSubcategory) {
          return false;
        }
        if (selectedBrand !== 'todas' && product.brandLine !== selectedBrand) {
          return false;
        }
        if (selectedAudience !== 'todas' && product.audience !== selectedAudience) {
          return false;
        }
        if (selectedOlfactory !== 'todas' && product.olfactoryFamily !== selectedOlfactory) {
          return false;
        }
        if (
          selectedFragranceType !== 'todas' &&
          product.fragranceType !== selectedFragranceType
        ) {
          return false;
        }
        if (selectedSkinType !== 'todas' && product.skinType !== selectedSkinType) {
          return false;
        }
        if (selectedHairType !== 'todas' && product.hairType !== selectedHairType) {
          return false;
        }
        if (onlyOffers && discountPct <= 0) {
          return false;
        }
        if (minDiscountTier > 0 && discountPct < minDiscountTier) {
          return false;
        }
        if (onlyFeatured && !product.isFeatured) {
          return false;
        }
        if (effectivePrice > maxPriceFilter) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        const priceA = getEffectiveUnitPrice(a.regularPrice, a.promoPrice, a.promoValidUntil);
        const priceB = getEffectiveUnitPrice(b.regularPrice, b.promoPrice, b.promoValidUntil);
        const discA = calculateDiscountPercent(a.regularPrice, a.promoPrice);
        const discB = calculateDiscountPercent(b.regularPrice, b.promoPrice);

        switch (sortBy) {
          case 'precio-menor':
            return priceA - priceB;
          case 'precio-mayor':
            return priceB - priceA;
          case 'mas-vendidos':
            return Number(b.isBestSeller) - Number(a.isBestSeller);
          case 'novedades':
            return (
              Number(b.isNew) - Number(a.isNew) ||
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
            );
          case 'ofertas':
            return discB - discA;
          case 'destacados':
          default:
            return (
              Number(b.isFeatured) - Number(a.isFeatured) ||
              Number(b.images.length > 0) - Number(a.images.length > 0)
            );
        }
      });
  }, [
    products,
    searchQuery,
    selectedCategory,
    selectedSubcategory,
    selectedBrand,
    selectedAudience,
    selectedOlfactory,
    selectedFragranceType,
    selectedSkinType,
    selectedHairType,
    onlyOffers,
    minDiscountTier,
    onlyFeatured,
    maxPriceFilter,
    sortBy,
  ]);

  const currentCategoryInfo = useMemo(
    () => CATEGORIES.find((c) => c.id === selectedCategory),
    [selectedCategory]
  );

  const whatsappDirectUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `¡Hola! Te escribo desde ${settings.storeName}. Quisiera recibir asesoría para elegir mis productos Natura.`
  );

  return (
    <div className="space-y-16 pb-16">
      {/* =====================================================================
          1. HERO SECTION - PORTADA PUBLICITARIA DE ALTO IMPACTO
         ===================================================================== */}
      <section className="relative overflow-hidden bg-gradient-to-br from-rose-pastel/60 via-cream to-beige pt-8 pb-14 lg:py-16 border-b border-beige-dark/60">
        {/* Subtle organic decorative circles */}
        <div
          className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-rose-pastel/50 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-sage/25 blur-3xl"
          aria-hidden="true"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Hero Left Copy */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 bg-white/90 backdrop-blur-sm border border-rose-accent/40 px-4 py-1.5 rounded-full text-xs font-semibold text-coffee shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-rose-deep" />
                <span>{settings.consultantTitle}</span>
              </div>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-coffee leading-[1.1] tracking-tight">
                Tu belleza, tu esencia, <span className="italic text-rose-deep font-normal">tu momento</span>.
              </h1>

              <p className="text-base sm:text-lg text-coffee-light leading-relaxed max-w-2xl">
                Descubre productos que transforman tus momentos en experiencias especiales. Encuentra tus fragancias favoritas, productos para cuidar tu piel y detalles para consentirte.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to="/#catalogo"
                  className="bg-coffee hover:bg-coffee-dark text-cream font-semibold text-xs sm:text-sm uppercase tracking-wider px-7 py-4 rounded-full shadow-soft hover:shadow-soft-lg transition-all"
                >
                  EXPLORAR CATÁLOGO
                </Link>
                <Link
                  to="/#ofertas"
                  className="bg-white hover:bg-rose-pastel/60 text-coffee border border-rose-accent font-semibold text-xs sm:text-sm uppercase tracking-wider px-7 py-4 rounded-full shadow-sm transition-all flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4 text-rose-deep" />
                  DESCUBRIR OFERTAS
                </Link>
              </div>

              {/* Mandatory Hero Banner Message + Shipping Estimate Banner */}
              <div className="pt-3 space-y-2.5">
                <div className="bg-white/90 backdrop-blur-sm border border-beige-dark rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-rose-pastel flex items-center justify-center text-coffee shrink-0">
                      <CheckCircle2 className="w-5 h-5 text-rose-deep" />
                    </div>
                    <p className="text-xs sm:text-sm font-semibold text-coffee">
                      &ldquo;Compra fácil, recibe en casa y disfruta de tu esencia favorita&rdquo;.
                    </p>
                  </div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-sage-dark bg-sage-light px-3 py-1 rounded-full shrink-0 self-start sm:self-center">
                    Contraentrega y Transferencia
                  </span>
                </div>

                <div className="bg-coffee text-cream rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <Truck className="w-4 h-4 text-rose-pastel shrink-0" />
                    <span>
                      <strong>Recibe tus productos en la comodidad de tu hogar:</strong> Entrega estimada entre{' '}
                      <strong className="text-rose-pastel">
                        {settings.shipping.estimatedDaysMin} y {settings.shipping.estimatedDaysMax} días calendario
                      </strong>{' '}
                      desde la confirmación de la compra.
                    </span>
                  </div>
                  <Link
                    to="/politicas/envios"
                    className="text-rose-pastel underline hover:text-white font-medium shrink-0"
                  >
                    Ver condiciones
                  </Link>
                </div>
              </div>
            </div>

            {/* Hero Right Visual Composition */}
            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                <div className="aspect-[4/5] rounded-[2.5rem] overflow-hidden shadow-soft-lg border-4 border-white bg-beige relative">
                  <img
                    src={`${import.meta.env.BASE_URL}images/catalog/perfumeria/perfume-ilia-secreto-50ml.jpg`}
                    alt="Eau de Parfum Ilía Secreto — Perfumería Natura en Colombia"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-coffee-dark/70 via-transparent to-transparent" />
                  <div className="absolute bottom-6 left-6 right-6 text-white">
                    <span className="text-[11px] uppercase tracking-widest text-rose-pastel font-semibold block">
                      Perfumería &amp; Bienestar
                    </span>
                    <p className="font-serif text-2xl font-bold mt-0.5">
                      Biodiversidad y óleos esenciales únicos
                    </p>
                  </div>
                </div>

                {/* Floating Secondary Card 1 */}
                <div className="hidden sm:flex items-center gap-3 bg-white/95 backdrop-blur-md p-3.5 rounded-2xl shadow-soft-lg border border-beige-dark absolute -bottom-5 -left-6 max-w-[230px] animate-float">
                  <img
                    src={`${import.meta.env.BASE_URL}images/catalog/cuidados-corporales/tododia-rutina-mora-durazno.jpg`}
                    alt="Cuidado corporal Natura Tododia"
                    className="w-12 h-12 rounded-xl object-cover shrink-0"
                  />
                  <div>
                    <span className="text-[10px] font-bold uppercase text-sage-dark block">
                      Cuidado Corporal
                    </span>
                    <p className="text-xs font-bold text-coffee leading-tight">
                      Nutrición prebiótica y castaña
                    </p>
                  </div>
                </div>

                {/* Floating Secondary Card 2 */}
                <div className="hidden sm:flex items-center gap-2.5 bg-white/95 backdrop-blur-md px-4 py-2.5 rounded-full shadow-soft-lg border border-rose-accent/40 absolute -top-4 -right-4">
                  <ShieldCheck className="w-4 h-4 text-sage-dark" />
                  <span className="text-xs font-bold text-coffee">
                    Productos 100% Originales
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. QUICK CATEGORY SHOWCASE
         ===================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-rose-deep">
              Explora por mundo
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-coffee mt-1">
              Categorías de Belleza y Bienestar
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-coffee-light max-w-md">
            Selecciona una categoría para filtrar inmediatamente el catálogo sin recargar la página.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCategory(isSelected ? 'todas' : cat.id);
                  setSelectedSubcategory('todas');
                  const el = document.getElementById('catalogo');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                className={`group text-left rounded-3xl p-3.5 transition-all border ${
                  isSelected
                    ? 'bg-rose-pastel/60 border-rose-deep shadow-soft'
                    : 'bg-white hover:bg-cream border-beige-dark shadow-card'
                }`}
              >
                <div className="aspect-square rounded-2xl overflow-hidden mb-3 bg-beige">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <h3 className="font-serif text-lg font-bold text-coffee group-hover:text-rose-deep transition-colors leading-tight">
                  {cat.shortName}
                </h3>
                <p className="text-[11px] text-coffee-light mt-0.5 line-clamp-1">
                  {cat.subcategories.length} subcategorías
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* =====================================================================
          3. PROMOTIONAL BANNERS CAROUSEL (CONFIGURABLE FROM ADMIN)
         ===================================================================== */}
      {activeBanners.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative rounded-[2rem] overflow-hidden shadow-soft-lg border border-beige-dark">
            {activeBanners.map((banner, idx) => {
              if (idx !== currentBannerIndex % activeBanners.length) return null;
              const toneClasses =
                banner.bgTone === 'rose'
                  ? 'from-rose-pastel via-cream to-beige text-coffee'
                  : banner.bgTone === 'sage'
                  ? 'from-sage-light via-cream to-beige text-coffee'
                  : banner.bgTone === 'coffee'
                  ? 'from-coffee-dark via-coffee to-coffee-light text-cream'
                  : 'from-beige via-cream to-rose-pastel/40 text-coffee';

              return (
                <div
                  key={banner.id}
                  className={`bg-gradient-to-r ${toneClasses} grid grid-cols-1 lg:grid-cols-12 items-center`}
                >
                  <div className="lg:col-span-7 p-8 sm:p-12 space-y-4">
                    <span className="inline-block text-[11px] font-bold uppercase tracking-widest px-3.5 py-1 rounded-full bg-white/80 text-coffee">
                      {banner.tag}
                    </span>
                    <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight">
                      {banner.title}
                    </h2>
                    <p className="text-sm sm:text-base opacity-90 max-w-xl leading-relaxed">
                      {banner.subtitle}
                    </p>
                    <div className="pt-2">
                      <Link
                        to={banner.ctaLink}
                        className="inline-flex items-center gap-2 bg-coffee hover:bg-coffee-dark text-cream text-xs sm:text-sm font-semibold px-6 py-3.5 rounded-full shadow-sm transition-colors"
                      >
                        <span>{banner.ctaText}</span>
                        <ChevronRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                  <div className="lg:col-span-5 h-64 lg:h-80 w-full overflow-hidden">
                    <img
                      src={banner.image}
                      alt={banner.title}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>
                </div>
              );
            })}

            {activeBanners.length > 1 && (
              <div className="absolute bottom-4 right-4 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setCurrentBannerIndex(
                      (prev) => (prev - 1 + activeBanners.length) % activeBanners.length
                    )
                  }
                  className="w-9 h-9 rounded-full bg-white/90 hover:bg-white text-coffee flex items-center justify-center shadow-sm"
                  aria-label="Banner anterior"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setCurrentBannerIndex((prev) => (prev + 1) % activeBanners.length)
                  }
                  className="w-9 h-9 rounded-full bg-white/90 hover:bg-white text-coffee flex items-center justify-center shadow-sm"
                  aria-label="Siguiente banner"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* =====================================================================
          4. OFERTAS Y PROMOCIONES ("Ofertas especiales para consentirte")
             Con pestañas por porcentaje real (20%, 30%, 40%, 50%)
         ===================================================================== */}
      <section
        id="ofertas"
        className="bg-gradient-to-b from-rose-pastel/35 to-cream py-14 border-y border-beige-dark/60"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-rose-deep">
                <Sparkles className="w-4 h-4" />
                <span>Promociones de Ciclo Vigentes</span>
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-coffee mt-1">
                Ofertas especiales para consentirte
              </h2>
              <p className="text-xs sm:text-sm text-coffee-light mt-1">
                Porcentajes de descuento calculados automáticamente sobre el precio regular en COP.
              </p>
            </div>

            {/* Discount Tier Tabs (20%, 30%, 40%, 50%) */}
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'todas', label: 'Todas las ofertas' },
                  { id: 20, label: '20% DTO' },
                  { id: 30, label: '30% DTO' },
                  { id: 40, label: '40% DTO' },
                  { id: 50, label: '50% DTO' },
                ] as const
              ).map((tab) => (
                <button
                  key={String(tab.id)}
                  type="button"
                  onClick={() => setActivePromoTab(tab.id)}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                    activePromoTab === tab.id
                      ? 'bg-coffee text-cream shadow-sm'
                      : 'bg-white text-coffee hover:bg-rose-pastel/50 border border-beige-dark'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* 4 Thematic Promotional Highlight Mini-Banners */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <button
              type="button"
              onClick={() => {
                setOnlyOffers(true);
                const el = document.getElementById('catalogo');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className="text-left bg-white p-4 rounded-2xl border border-beige-dark shadow-card hover:border-rose-accent transition-all"
            >
              <span className="text-[10px] font-bold uppercase tracking-wider text-rose-deep block">
                Ofertas de Temporada
              </span>
              <p className="font-serif text-lg font-bold text-coffee mt-0.5">
                Descuentos de ciclo activo
              </p>
              <span className="text-xs text-coffee-light mt-1 inline-block">
                Filtrar ofertas →
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedCategory('infantil-y-regalos');
                const el = document.getElementById('catalogo');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className="text-left bg-white p-4 rounded-2xl border border-beige-dark shadow-card hover:border-rose-accent transition-all"
            >
              <span className="text-[10px] font-bold uppercase tracking-wider text-sage-dark block">
                Combos y Kits de Regalo
              </span>
              <p className="font-serif text-lg font-bold text-coffee mt-0.5">
                Estuches listos para regalar
              </p>
              <span className="text-xs text-coffee-light mt-1 inline-block">
                Ver kits especiales →
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setOnlyFeatured(true);
                const el = document.getElementById('catalogo');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className="text-left bg-white p-4 rounded-2xl border border-beige-dark shadow-card hover:border-rose-accent transition-all"
            >
              <span className="text-[10px] font-bold uppercase tracking-wider text-coffee-light block">
                Productos Destacados
              </span>
              <p className="font-serif text-lg font-bold text-coffee mt-0.5">
                Los favoritos de nuestras clientas
              </p>
              <span className="text-xs text-coffee-light mt-1 inline-block">
                Ver destacados →
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMinDiscountTier(30);
                const el = document.getElementById('catalogo');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className="text-left bg-white p-4 rounded-2xl border border-beige-dark shadow-card hover:border-rose-accent transition-all"
            >
              <span className="text-[10px] font-bold uppercase tracking-wider text-rose-deep block">
                Tiempo Limitado
              </span>
              <p className="font-serif text-lg font-bold text-coffee mt-0.5">
                Ahorra 30% a 50% en seleccionados
              </p>
              <span className="text-xs text-coffee-light mt-1 inline-block">
                Ver super ofertas →
              </span>
            </button>
          </div>

          {/* Promotional Products Grid */}
          {promotionalProducts.length === 0 ? (
            <div className="bg-white rounded-3xl p-8 text-center border border-beige-dark">
              <p className="text-sm text-coffee-light">
                No hay productos en este rango exacto de descuento en este momento.
              </p>
              <button
                type="button"
                onClick={() => setActivePromoTab('todas')}
                className="mt-3 text-xs font-bold text-rose-deep underline"
              >
                Ver todas las promociones disponibles
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {promotionalProducts.slice(0, 4).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* =====================================================================
          5. CATÁLOGO COMERCIAL COMPLETO + BUSCADOR Y FILTROS AVANZADOS
         ===================================================================== */}
      <section id="catalogo" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-beige-dark pb-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-sage-dark">
              Catálogo Oficial de la Tienda
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-coffee mt-1">
              {currentCategoryInfo ? currentCategoryInfo.name : 'Todos nuestros productos'}
            </h2>
            <p className="text-xs sm:text-sm text-coffee-light mt-1">
              {currentCategoryInfo
                ? currentCategoryInfo.description
                : 'Precios en Pesos Colombianos (COP). Filtra por categoría, línea, familia olfativa, tipo de piel o cabello.'}
            </p>
          </div>

          {/* Search, Toggle Advanced Filters & Sort Bar */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-[240px] flex-1 sm:flex-initial">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar por nombre o referencia..."
                className="w-full pl-9 pr-4 py-2 text-xs bg-white border border-beige-dark rounded-full text-coffee focus:outline-none focus:border-rose-accent"
              />
              <Search className="w-3.5 h-3.5 text-coffee-light absolute left-3.5 top-1/2 -translate-y-1/2" />
            </div>

            <button
              type="button"
              onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold border transition-colors ${
                showAdvancedFilters
                  ? 'bg-coffee text-cream border-coffee'
                  : 'bg-white text-coffee border-beige-dark hover:bg-beige/50'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filtros avanzados</span>
            </button>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              aria-label="Ordenar productos por"
              className="px-4 py-2 rounded-full text-xs font-semibold bg-white border border-beige-dark text-coffee focus:outline-none focus:border-rose-accent"
            >
              <option value="destacados">Ordenar: Destacados</option>
              <option value="mas-vendidos">Ordenar: Más vendidos</option>
              <option value="ofertas">Ordenar: Mayor descuento</option>
              <option value="precio-menor">Ordenar: Precio menor a mayor</option>
              <option value="precio-mayor">Ordenar: Precio mayor a menor</option>
              <option value="novedades">Ordenar: Novedades</option>
            </select>
          </div>
        </div>

        {/* Category Pills & Subcategory Pills */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('todas');
                setSelectedSubcategory('todas');
              }}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                selectedCategory === 'todas'
                  ? 'bg-coffee text-cream shadow-sm'
                  : 'bg-white text-coffee hover:bg-beige border border-beige-dark'
              }`}
            >
              Todas las categorías ({products.length})
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat.id);
                  setSelectedSubcategory('todas');
                }}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                  selectedCategory === cat.id
                    ? 'bg-coffee text-cream shadow-sm'
                    : 'bg-white text-coffee hover:bg-beige border border-beige-dark'
                }`}
              >
                {cat.shortName}
              </button>
            ))}
          </div>

          {/* Subcategory filter pills when a category is active */}
          {currentCategoryInfo && (
            <div className="flex flex-wrap items-center gap-2 pl-2 pt-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-coffee-light mr-1">
                Subcategoría:
              </span>
              <button
                type="button"
                onClick={() => setSelectedSubcategory('todas')}
                className={`px-3 py-1 rounded-full text-xs font-medium ${
                  selectedSubcategory === 'todas'
                    ? 'bg-rose-deep text-white'
                    : 'bg-cream border border-beige-dark text-coffee-light hover:text-coffee'
                }`}
              >
                Todas
              </button>
              {currentCategoryInfo.subcategories.map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setSelectedSubcategory(sub.id)}
                  className={`px-3 py-1 rounded-full text-xs font-medium ${
                    selectedSubcategory === sub.id
                      ? 'bg-rose-deep text-white'
                      : 'bg-cream border border-beige-dark text-coffee-light hover:text-coffee'
                  }`}
                >
                  {sub.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Advanced Multi-Criteria Filters Drawer/Panel */}
        {showAdvancedFilters && (
          <div className="bg-white rounded-3xl p-6 border border-beige-dark shadow-soft space-y-5">
            <div className="flex items-center justify-between border-b border-beige pb-3">
              <h3 className="font-serif text-xl font-bold text-coffee">
                Filtros Avanzados de Cosmética y Perfumería
              </h3>
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-xs font-semibold text-rose-deep hover:underline flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Limpiar filtros
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              {/* Marca o Línea */}
              <div>
                <label className="block font-bold text-coffee mb-1.5">
                  Marca o Línea Natura
                </label>
                <select
                  value={selectedBrand}
                  onChange={(e) => setSelectedBrand(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-cream border border-beige-dark text-coffee"
                >
                  <option value="todas">Todas las líneas</option>
                  {BRAND_LINES.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              {/* Público */}
              <div>
                <label className="block font-bold text-coffee mb-1.5">
                  Público
                </label>
                <select
                  value={selectedAudience}
                  onChange={(e) =>
                    setSelectedAudience(e.target.value as AudienceType | 'todas')
                  }
                  className="w-full p-2.5 rounded-xl bg-cream border border-beige-dark text-coffee"
                >
                  <option value="todas">Todos</option>
                  <option value="Femenino">Femenino</option>
                  <option value="Masculino">Masculino</option>
                  <option value="Unisex">Unisex</option>
                  <option value="Infantil">Infantil</option>
                </select>
              </div>

              {/* Familia olfativa */}
              <div>
                <label className="block font-bold text-coffee mb-1.5">
                  Familia Olfativa
                </label>
                <select
                  value={selectedOlfactory}
                  onChange={(e) =>
                    setSelectedOlfactory(e.target.value as OlfactoryFamily | 'todas')
                  }
                  className="w-full p-2.5 rounded-xl bg-cream border border-beige-dark text-coffee"
                >
                  <option value="todas">Todas las familias</option>
                  <option value="Floral">Floral</option>
                  <option value="Amaderado">Amaderado</option>
                  <option value="Cítrico">Cítrico</option>
                  <option value="Dulce / Oriental">Dulce / Oriental</option>
                  <option value="Aromático / Herbal">Aromático / Herbal</option>
                  <option value="Frutal">Frutal</option>
                </select>
              </div>

              {/* Tipo de fragancia */}
              <div>
                <label className="block font-bold text-coffee mb-1.5">
                  Tipo de Fragancia
                </label>
                <select
                  value={selectedFragranceType}
                  onChange={(e) =>
                    setSelectedFragranceType(e.target.value as FragranceType | 'todas')
                  }
                  className="w-full p-2.5 rounded-xl bg-cream border border-beige-dark text-coffee"
                >
                  <option value="todas">Todos los tipos</option>
                  <option value="Eau de Parfum">Eau de Parfum</option>
                  <option value="Eau de Toilette">Eau de Toilette</option>
                  <option value="Body Splash">Body Splash</option>
                  <option value="Colonia">Colonia</option>
                </select>
              </div>

              {/* Tipo de piel */}
              <div>
                <label className="block font-bold text-coffee mb-1.5">
                  Tipo de Piel
                </label>
                <select
                  value={selectedSkinType}
                  onChange={(e) =>
                    setSelectedSkinType(e.target.value as SkinType | 'todas')
                  }
                  className="w-full p-2.5 rounded-xl bg-cream border border-beige-dark text-coffee"
                >
                  <option value="todas">Todo tipo de piel</option>
                  <option value="Piel seca / Extra seca">Piel seca / Extra seca</option>
                  <option value="Piel mixta a grasa">Piel mixta a grasa</option>
                  <option value="Piel sensible">Piel sensible</option>
                </select>
              </div>

              {/* Tipo de cabello */}
              <div>
                <label className="block font-bold text-coffee mb-1.5">
                  Tipo de Cabello
                </label>
                <select
                  value={selectedHairType}
                  onChange={(e) =>
                    setSelectedHairType(e.target.value as HairType | 'todas')
                  }
                  className="w-full p-2.5 rounded-xl bg-cream border border-beige-dark text-coffee"
                >
                  <option value="todas">Todos los tipos de cabello</option>
                  <option value="Cabello seco o dañado">Cabello seco o dañado</option>
                  <option value="Cabello rizado">Cabello rizado</option>
                  <option value="Cabello liso">Cabello liso</option>
                  <option value="Cabello químicamente tratado">
                    Cabello químicamente tratado
                  </option>
                </select>
              </div>

              {/* Porcentaje mínimo de descuento */}
              <div>
                <label className="block font-bold text-coffee mb-1.5">
                  Descuento mínimo
                </label>
                <select
                  value={minDiscountTier}
                  onChange={(e) => setMinDiscountTier(Number(e.target.value))}
                  className="w-full p-2.5 rounded-xl bg-cream border border-beige-dark text-coffee"
                >
                  <option value={0}>Cualquier descuento</option>
                  <option value={20}>Desde 20% de descuento</option>
                  <option value={30}>Desde 30% de descuento</option>
                  <option value={40}>Desde 40% de descuento</option>
                  <option value={50}>Desde 50% de descuento</option>
                </select>
              </div>

              {/* Precio máximo en COP */}
              <div>
                <label className="block font-bold text-coffee mb-1.5">
                  Precio máximo: <span className="text-rose-deep">{formatCOP(maxPriceFilter)}</span>
                </label>
                <input
                  type="range"
                  min={20000}
                  max={350000}
                  step={10000}
                  value={maxPriceFilter}
                  onChange={(e) => setMaxPriceFilter(Number(e.target.value))}
                  className="w-full accent-coffee mt-2"
                />
              </div>
            </div>

            {/* Checkboxes for Offers and Featured */}
            <div className="flex flex-wrap items-center gap-6 pt-2 border-t border-beige text-xs">
              <label className="inline-flex items-center gap-2 cursor-pointer font-semibold text-coffee">
                <input
                  type="checkbox"
                  checked={onlyOffers}
                  onChange={(e) => setOnlyOffers(e.target.checked)}
                  className="rounded text-coffee focus:ring-rose-accent"
                />
                <span>Solo productos en oferta</span>
              </label>

              <label className="inline-flex items-center gap-2 cursor-pointer font-semibold text-coffee">
                <input
                  type="checkbox"
                  checked={onlyFeatured}
                  onChange={(e) => setOnlyFeatured(e.target.checked)}
                  className="rounded text-coffee focus:ring-rose-accent"
                />
                <span>Solo productos destacados</span>
              </label>
            </div>
          </div>
        )}

        {/* Active Filter Chips Summary */}
        {(selectedCategory !== 'todas' ||
          selectedSubcategory !== 'todas' ||
          selectedBrand !== 'todas' ||
          searchQuery.trim() !== '' ||
          onlyOffers ||
          onlyFeatured ||
          minDiscountTier > 0) && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-coffee-light font-medium">
              Mostrando {filteredProducts.length} resultados:
            </span>
            {searchQuery.trim() && (
              <span className="inline-flex items-center gap-1 bg-rose-pastel/60 text-coffee px-3 py-1 rounded-full font-medium">
                Búsqueda: &ldquo;{searchQuery}&rdquo;
                <button type="button" onClick={() => setSearchQuery('')}>
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            )}
            {selectedCategory !== 'todas' && (
              <span className="inline-flex items-center gap-1 bg-beige text-coffee px-3 py-1 rounded-full font-medium">
                Categoría: {currentCategoryInfo?.shortName}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('todas');
                    setSelectedSubcategory('todas');
                  }}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            )}
            {selectedBrand !== 'todas' && (
              <span className="inline-flex items-center gap-1 bg-beige text-coffee px-3 py-1 rounded-full font-medium">
                Línea: {selectedBrand}
                <button type="button" onClick={() => setSelectedBrand('todas')}>
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            )}
            {onlyOffers && (
              <span className="inline-flex items-center gap-1 bg-rose-pastel text-coffee px-3 py-1 rounded-full font-medium">
                En promoción
                <button type="button" onClick={() => setOnlyOffers(false)}>
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            )}
            <button
              type="button"
              onClick={clearAllFilters}
              className="text-rose-deep font-semibold underline ml-2"
            >
              Ver todo el catálogo
            </button>
          </div>
        )}

        {/* Main Products Grid */}
        {filteredProducts.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-beige-dark shadow-card max-w-xl mx-auto my-8">
            <h3 className="font-serif text-2xl font-bold text-coffee mb-2">
              No encontramos productos con esos filtros
            </h3>
            <p className="text-sm text-coffee-light mb-6">
              Intenta ampliar tu búsqueda o restablecer los filtros para explorar todo el catálogo disponible.
            </p>
            <button
              type="button"
              onClick={clearAllFilters}
              className="bg-coffee hover:bg-coffee-dark text-cream text-xs font-semibold px-6 py-3 rounded-full transition-colors"
            >
              Restablecer todos los filtros
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* =====================================================================
          6. SECCIÓN DESTACADA: INFORMACIÓN Y POLÍTICA DE ENVÍOS
             "Recibe tus productos en la comodidad de tu hogar"
         ===================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-beige via-cream to-rose-pastel/40 rounded-[2.5rem] p-8 sm:p-12 border border-beige-dark shadow-soft">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 bg-white px-3.5 py-1.5 rounded-full text-xs font-bold text-coffee border border-beige-dark">
                <Truck className="w-4 h-4 text-rose-deep" />
                <span>Logística y Despachos en Colombia</span>
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-coffee">
                Recibe tus productos en la comodidad de tu hogar
              </h2>
              <p className="text-sm sm:text-base text-coffee-light leading-relaxed">
                Tiempo estimado de entrega:{' '}
                <strong className="text-coffee underline decoration-rose-accent decoration-2">
                  Entre {settings.shipping.estimatedDaysMin} y {settings.shipping.estimatedDaysMax} días calendario desde la confirmación de la compra.
                </strong>
              </p>
              <p className="text-xs text-coffee-light leading-relaxed">
                Este plazo corresponde a un tiempo estimado que puede variar según tu ubicación o municipio, la transportadora asignada, disponibilidad del producto o circunstancias externas de transporte. El conteo de días inicia únicamente cuando la compra ha sido confirmada (no desde que agregas productos al carrito).
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="bg-white/90 p-4 rounded-2xl border border-beige-dark">
                  <div className="flex items-center gap-2 font-bold text-xs text-coffee mb-1">
                    <Truck className="w-4 h-4 text-sage-dark" />
                    <span>¿Cuándo se confirma en Contraentrega?</span>
                  </div>
                  <p className="text-xs text-coffee-light">
                    Cuando nuestra asesora valida la cobertura en tu dirección, acepta y confirma oficialmente tu pedido vía WhatsApp.
                  </p>
                </div>

                <div className="bg-white/90 p-4 rounded-2xl border border-beige-dark">
                  <div className="flex items-center gap-2 font-bold text-xs text-coffee mb-1">
                    <CreditCard className="w-4 h-4 text-rose-deep" />
                    <span>¿Cuándo se confirma en Transferencia?</span>
                  </div>
                  <p className="text-xs text-coffee-light">
                    Cuando envías tu comprobante de pago, la administradora verifica la transferencia y marca el pedido como confirmado.
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-beige-dark shadow-card space-y-4">
              <h3 className="font-serif text-2xl font-bold text-coffee">
                Cobertura y Condiciones
              </h3>
              <ul className="space-y-3 text-xs text-coffee-light">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-sage-dark shrink-0 mt-0.5" />
                  <span>{settings.shipping.coverageZonesText}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-sage-dark shrink-0 mt-0.5" />
                  <span>{settings.shipping.restrictionsText}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-sage-dark shrink-0 mt-0.5" />
                  <span>{settings.shipping.shippingCostNote}</span>
                </li>
              </ul>
              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  to="/politicas/envios"
                  className="text-xs font-bold text-coffee hover:text-rose-deep underline"
                >
                  Leer Política de Envíos completa →
                </Link>
                <Link
                  to="/seguimiento"
                  className="text-xs font-bold text-rose-deep hover:underline"
                >
                  Consultar estado de mi pedido →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          7. PREGUNTAS FRECUENTES (FAQ ACCORDION)
         ===================================================================== */}
      <section
        id="preguntas-frecuentes"
        className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24"
      >
        <div className="text-center space-y-2 mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-rose-deep">
            Resolvemos tus dudas
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-coffee">
            Preguntas Frecuentes
          </h2>
          <p className="text-xs sm:text-sm text-coffee-light max-w-xl mx-auto">
            Todo lo que necesitas saber sobre envíos, pago contraentrega, transferencias bancarias, originalidad y garantías en Colombia.
          </p>
        </div>

        <div className="space-y-3">
          {FAQ_ITEMS.map((faq, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div
                key={faq.question}
                className="bg-white rounded-2xl border border-beige-dark shadow-card overflow-hidden transition-all"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-cream/60 transition-colors"
                  aria-expanded={isOpen}
                >
                  <span className="font-serif text-lg sm:text-xl font-bold text-coffee">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-rose-deep shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 pt-1 text-xs sm:text-sm text-coffee-light leading-relaxed border-t border-beige/60">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* =====================================================================
          8. CONTACTO Y REDES SOCIALES
         ===================================================================== */}
      <section
        id="contacto"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24"
      >
        <div className="bg-white rounded-[2.5rem] p-8 sm:p-12 border border-beige-dark shadow-soft grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="text-xs font-bold uppercase tracking-widest text-sage-dark">
              Atención Personalizada en Colombia
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-coffee">
              ¿Necesitas asesoría para elegir tu fragancia o rutina ideal?
            </h2>
            <p className="text-sm text-coffee-light leading-relaxed max-w-xl">
              Converse directamente con <strong>{settings.consultantName}</strong>. Recibe recomendaciones según tu tipo de piel, cabello o familia olfativa preferida, y consulta disponibilidad o promociones vigentes.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-xs">
              <div className="flex items-start gap-3 p-4 rounded-2xl bg-cream border border-beige-dark">
                <Phone className="w-5 h-5 text-rose-deep shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-coffee block">Teléfono y WhatsApp Directo</span>
                  <a
                    href={whatsappDirectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-coffee-light hover:text-rose-deep transition-colors"
                  >
                    {settings.legal.contactPhone || `+${settings.whatsappNumber}`}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 rounded-2xl bg-cream border border-beige-dark">
                <Mail className="w-5 h-5 text-rose-deep shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-coffee block">Correo Electrónico y PQRS</span>
                  <a
                    href={`mailto:${settings.supportEmail}`}
                    className="text-coffee-light hover:text-rose-deep transition-colors break-all"
                  >
                    {settings.supportEmail}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 rounded-2xl bg-cream border border-beige-dark sm:col-span-2">
                <Clock className="w-5 h-5 text-sage-dark shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-coffee block">Horarios de Atención y Canales del Consumidor</span>
                  <span className="text-coffee-light block">{settings.businessHours}</span>
                  <span className="text-[11px] text-coffee-light block mt-1">
                    Titular y responsable: <strong>{settings.legal.responsibleName}</strong> (persona natural · comercio electrónico independiente en Colombia).{' '}
                    <Link to="/politicas/informacion-vendedor" className="text-rose-deep font-semibold underline">
                      Ver información legal y protección de datos
                    </Link>
                    .
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-gradient-to-br from-rose-pastel/60 to-beige p-8 rounded-3xl border border-rose-accent/30 text-center space-y-5">
            <div className="w-14 h-14 rounded-full bg-white text-coffee mx-auto flex items-center justify-center shadow-sm">
              <MessageCircle className="w-7 h-7 text-[#25D366]" />
            </div>
            <h3 className="font-serif text-2xl font-bold text-coffee">
              Atención inmediata por WhatsApp
            </h3>
            <p className="text-xs text-coffee-light leading-relaxed">
              Haz clic en el botón para iniciar una conversación directa con nuestra asesora o síguenos en nuestras redes sociales.
            </p>
            <a
              href={whatsappDirectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1ebe5a] text-white font-bold text-xs sm:text-sm py-3.5 px-6 rounded-full shadow-sm transition-all"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Hablar con la Asesora por WhatsApp</span>
            </a>

            <div className="flex items-center justify-center gap-4 pt-2">
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-coffee hover:text-rose-deep"
              >
                <Instagram className="w-4 h-4" />
                <span>Instagram</span>
              </a>
              <a
                href={settings.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-coffee hover:text-rose-deep"
              >
                <Facebook className="w-4 h-4" />
                <span>Facebook</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
