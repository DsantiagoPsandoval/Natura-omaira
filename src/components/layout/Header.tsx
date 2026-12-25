import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  ShoppingBag,
  Search,
  Menu,
  X,
  Truck,
  Sparkles,
  PackageSearch,
  ShieldCheck,
  ChevronDown,
  Phone,
  Lock,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { CATEGORIES, BRAND_LINES } from '../../data/initialCatalog';

interface HeaderProps {
  onQuickSearch?: (query: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ onQuickSearch }) => {
  const { settings, validatedCart, setIsCartDrawerOpen, isAdminAuthenticated } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onQuickSearch) {
      onQuickSearch(searchInput);
    }
    if (location.pathname !== '/') {
      navigate(`/?buscar=${encodeURIComponent(searchInput.trim())}#catalogo`);
    } else {
      navigate(`/?buscar=${encodeURIComponent(searchInput.trim())}#catalogo`);
      const el = document.getElementById('catalogo');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-beige-dark/60 shadow-soft transition-all">
      {/* Top Commercial Bar */}
      <div className="bg-coffee text-cream text-xs py-2 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-medium tracking-wide">
            <Sparkles className="w-3.5 h-3.5 text-rose-pastel shrink-0" />
            <span>
              Descubre tu esencia | Productos Natura | Atención personalizada
            </span>
          </div>
          <div className="hidden md:flex items-center gap-5 text-[11px] text-beige">
            <span className="flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-rose-pastel" />
              Entrega estimada: {settings.shipping.estimatedDaysMin} a {settings.shipping.estimatedDaysMax} días calendario desde la confirmación
            </span>
            <Link
              to="/seguimiento"
              className="hover:text-rose-pastel underline underline-offset-2 transition-colors flex items-center gap-1"
            >
              <PackageSearch className="w-3.5 h-3.5" />
              Rastrear mi pedido
            </Link>
          </div>
        </div>
      </div>

      {/* Main Header Bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-3.5">
        <div className="flex items-center justify-between gap-2 sm:gap-4">
          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-1.5 sm:p-2 rounded-full text-coffee hover:bg-rose-pastel/40 transition-colors shrink-0"
            aria-label="Abrir menú principal"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>

          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2 sm:gap-3 group min-w-0 shrink">
            <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-gradient-to-br from-rose-pastel via-beige to-sage/40 border border-rose-accent/40 flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform shrink-0">
              <svg
                viewBox="0 0 36 36"
                className="w-5 h-5 sm:w-6 sm:h-6 text-coffee fill-current"
                aria-hidden="true"
              >
                <path d="M18 4C12.5 9.5 9 15.2 9 20.5C9 25.7 13 30 18 30C23 30 27 25.7 27 20.5C27 15.2 23.5 9.5 18 4ZM18 27.5C14.3 27.5 11.5 24.4 11.5 20.5C11.5 17 13.7 12.7 18 8.1C22.3 12.7 24.5 17 24.5 20.5C24.5 24.4 21.7 27.5 18 27.5Z" />
                <path d="M18 13C16.8 15.8 15.5 18.2 15.5 20.5C15.5 22.2 16.6 23.5 18 23.5C19.4 23.5 20.5 22.2 20.5 20.5C20.5 18.2 19.2 15.8 18 13Z" />
              </svg>
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-serif text-xl sm:text-3xl font-bold tracking-wider text-coffee leading-none">
                {settings.logoTextPrimary}
              </span>
              <span className="text-[8.5px] sm:text-[10px] uppercase tracking-[0.14em] sm:tracking-[0.22em] text-coffee-light font-medium mt-0.5 truncate">
                {settings.logoTextSecondary}
              </span>
            </div>
          </Link>

          {/* Search Bar (Desktop & Tablet) */}
          <form
            onSubmit={handleSearchSubmit}
            className="hidden md:flex flex-1 max-w-md mx-4 relative"
          >
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Buscar perfume, crema, referencia (ej. REF-EK01, Ekos, Kaiak)..."
              className="w-full pl-10 pr-24 py-2.5 text-sm bg-cream border border-beige-dark rounded-full text-coffee placeholder:text-coffee-light/60 focus:outline-none focus:border-rose-accent focus:ring-2 focus:ring-rose-pastel transition-all"
            />
            <Search className="w-4 h-4 text-coffee-light absolute left-3.5 top-1/2 -translate-y-1/2" />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 bg-coffee hover:bg-coffee-dark text-cream text-xs font-medium px-3.5 py-1.5 rounded-full transition-colors"
            >
              Buscar
            </button>
          </form>

          {/* Quick Actions: Order Tracking, Admin & Cart */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <Link
              to="/seguimiento"
              className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium text-coffee hover:bg-beige/70 transition-colors"
              title="Consultar el estado de tu pedido"
            >
              <PackageSearch className="w-4 h-4 text-rose-deep" />
              <span className="hidden xl:inline">Estado de pedido</span>
            </Link>

            <Link
              to="/admin"
              className="flex items-center gap-1.5 px-2 sm:px-3 py-2 rounded-full text-xs font-medium text-coffee-light hover:text-coffee hover:bg-beige/70 transition-colors"
              title="Panel Administrativo de la Asesora"
            >
              <Lock className="w-3.5 h-3.5 text-sage-dark" />
              <span className="hidden lg:inline">
                {isAdminAuthenticated ? 'Panel Admin' : 'Administración'}
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setIsCartDrawerOpen(true)}
              className="relative flex items-center gap-1.5 sm:gap-2 bg-rose-pastel/70 hover:bg-rose-pastel text-coffee px-2.5 sm:px-3.5 py-2 rounded-full font-medium text-sm transition-all shadow-sm"
              aria-label="Abrir carrito de compras"
            >
              <ShoppingBag className="w-5 h-5 text-coffee" />
              <span className="hidden sm:inline text-xs font-semibold">Mi Carrito</span>
              <span className="inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 text-xs font-bold bg-coffee text-cream rounded-full">
                {validatedCart.totalItemsCount}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <form onSubmit={handleSearchSubmit} className="mt-3 md:hidden relative">
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Buscar por nombre, línea o referencia..."
            className="w-full pl-9 pr-20 py-2 text-sm bg-cream border border-beige-dark rounded-full text-coffee placeholder:text-coffee-light/60 focus:outline-none focus:border-rose-accent"
          />
          <Search className="w-4 h-4 text-coffee-light absolute left-3 top-1/2 -translate-y-1/2" />
          <button
            type="submit"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 bg-coffee text-cream text-xs px-3 py-1 rounded-full"
          >
            Buscar
          </button>
        </form>
      </div>

      {/* Primary Desktop Navigation Bar with Dropdowns */}
      <nav
        aria-label="Navegación principal"
        className="hidden lg:block border-t border-beige-dark/50 bg-cream/70"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ul className="flex items-center justify-center gap-1 xl:gap-2 py-2 text-xs xl:text-sm font-medium text-coffee">
            <li>
              <Link
                to="/"
                className="px-3 py-1.5 rounded-full hover:bg-rose-pastel/50 transition-colors inline-block"
              >
                Inicio
              </Link>
            </li>
            <li>
              <Link
                to="/?ofertas=true#ofertas"
                className="px-3 py-1.5 rounded-full bg-rose-pastel/60 text-coffee font-semibold hover:bg-rose-accent hover:text-white transition-colors inline-flex items-center gap-1"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Ofertas
              </Link>
            </li>

            {CATEGORIES.map((cat) => (
              <li
                key={cat.id}
                className="relative group"
                onMouseEnter={() => setActiveDropdown(cat.id)}
                onMouseLeave={() => setActiveDropdown(null)}
              >
                <Link
                  to={`/?categoria=${cat.id}#catalogo`}
                  className="px-3 py-1.5 rounded-full hover:bg-rose-pastel/50 transition-colors inline-flex items-center gap-1"
                >
                  <span>{cat.shortName}</span>
                  <ChevronDown className="w-3.5 h-3.5 opacity-60 group-hover:rotate-180 transition-transform" />
                </Link>

                {/* Subcategory Mega-Dropdown */}
                {activeDropdown === cat.id && (
                  <div className="absolute left-0 top-full pt-2 w-64 z-50">
                    <div className="bg-white rounded-2xl shadow-soft-lg border border-beige-dark p-4">
                      <p className="font-serif text-base font-bold text-coffee border-b border-beige pb-2 mb-2">
                        {cat.name}
                      </p>
                      <ul className="space-y-1.5">
                        {cat.subcategories.map((sub) => (
                          <li key={sub.id}>
                            <Link
                              to={`/?categoria=${cat.id}&subcategoria=${sub.id}#catalogo`}
                              onClick={() => setActiveDropdown(null)}
                              className="block px-2.5 py-1.5 rounded-lg text-xs text-coffee-light hover:text-coffee hover:bg-cream transition-colors"
                            >
                              {sub.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </li>
            ))}

            {/* Brands / Líneas dropdown */}
            <li
              className="relative group"
              onMouseEnter={() => setActiveDropdown('marcas')}
              onMouseLeave={() => setActiveDropdown(null)}
            >
              <button
                type="button"
                className="px-3 py-1.5 rounded-full hover:bg-rose-pastel/50 transition-colors inline-flex items-center gap-1"
              >
                <span>Marcas y Líneas</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-60" />
              </button>
              {activeDropdown === 'marcas' && (
                <div className="absolute left-0 top-full pt-2 w-60 z-50">
                  <div className="bg-white rounded-2xl shadow-soft-lg border border-beige-dark p-4">
                    <p className="font-serif text-base font-bold text-coffee border-b border-beige pb-2 mb-2">
                      Líneas Natura
                    </p>
                    <ul className="grid grid-cols-1 gap-1">
                      {BRAND_LINES.map((brand) => (
                        <li key={brand}>
                          <Link
                            to={`/?marca=${encodeURIComponent(brand)}#catalogo`}
                            onClick={() => setActiveDropdown(null)}
                            className="block px-2.5 py-1.5 rounded-lg text-xs text-coffee-light hover:text-coffee hover:bg-cream transition-colors"
                          >
                            {brand}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </li>

            <li>
              <button
                type="button"
                onClick={() => {
                  if (location.pathname !== '/') {
                    navigate('/');
                    setTimeout(() => {
                      document.getElementById('preguntas-frecuentes')?.scrollIntoView({ behavior: 'smooth' });
                    }, 100);
                  } else {
                    document.getElementById('preguntas-frecuentes')?.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                className="px-3 py-1.5 rounded-full hover:bg-rose-pastel/50 transition-colors inline-block"
              >
                Preguntas frecuentes
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => {
                  if (location.pathname !== '/') {
                    navigate('/');
                    setTimeout(() => {
                      document.getElementById('contacto')?.scrollIntoView({ behavior: 'smooth' });
                    }, 100);
                  } else {
                    document.getElementById('contacto')?.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                className="px-3 py-1.5 rounded-full hover:bg-rose-pastel/50 transition-colors inline-block"
              >
                Contacto
              </button>
            </li>
          </ul>
        </div>
      </nav>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-t border-beige-dark px-4 pt-3 pb-6 space-y-4 max-h-[80vh] overflow-y-auto shadow-soft-lg">
          <div className="flex flex-col space-y-1">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2.5 rounded-xl font-medium text-coffee hover:bg-cream"
            >
              Inicio
            </Link>
            <Link
              to="/?ofertas=true#ofertas"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2.5 rounded-xl font-semibold text-rose-deep bg-rose-pastel/30 flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              Ofertas especiales
            </Link>

            <div className="pt-2 pb-1 px-3 text-[11px] font-bold uppercase tracking-wider text-coffee-light">
              Categorías del Catálogo
            </div>
            {CATEGORIES.map((cat) => (
              <div key={cat.id} className="space-y-1">
                <Link
                  to={`/?categoria=${cat.id}#catalogo`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-xl font-medium text-coffee hover:bg-cream"
                >
                  {cat.name}
                </Link>
                <div className="pl-6 flex flex-wrap gap-1.5 pb-1">
                  {cat.subcategories.map((sub) => (
                    <Link
                      key={sub.id}
                      to={`/?categoria=${cat.id}&subcategoria=${sub.id}#catalogo`}
                      onClick={() => setMobileMenuOpen(false)}
                      className="text-xs px-2.5 py-1 rounded-full bg-cream border border-beige-dark text-coffee-light"
                    >
                      {sub.name}
                    </Link>
                  ))}
                </div>
              </div>
            ))}

            <div className="border-t border-beige my-2 pt-2 space-y-1">
              <Link
                to="/seguimiento"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl font-medium text-coffee hover:bg-cream"
              >
                <PackageSearch className="w-4 h-4 text-rose-deep" />
                Consultar estado de mi pedido
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (location.pathname !== '/') {
                    navigate('/');
                    setTimeout(() => {
                      document.getElementById('preguntas-frecuentes')?.scrollIntoView({ behavior: 'smooth' });
                    }, 100);
                  } else {
                    document.getElementById('preguntas-frecuentes')?.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                className="w-full text-left block px-3 py-2.5 rounded-xl font-medium text-coffee hover:bg-cream"
              >
                Preguntas frecuentes
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (location.pathname !== '/') {
                    navigate('/');
                    setTimeout(() => {
                      document.getElementById('contacto')?.scrollIntoView({ behavior: 'smooth' });
                    }, 100);
                  } else {
                    document.getElementById('contacto')?.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                className="w-full text-left flex items-center gap-2 px-3 py-2.5 rounded-xl font-medium text-coffee hover:bg-cream"
              >
                <Phone className="w-4 h-4 text-sage-dark" />
                Contacto y atención personalizada
              </button>
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl font-medium text-coffee-light hover:bg-cream"
              >
                <ShieldCheck className="w-4 h-4 text-sage-dark" />
                Panel Administrativo
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
