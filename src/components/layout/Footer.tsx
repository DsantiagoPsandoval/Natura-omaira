import React from 'react';
import { Link } from 'react-router-dom';
import {
  Truck,
  ShieldCheck,
  Clock,
  Mail,
  Phone,
  Instagram,
  Facebook,
  Heart,
  FileText,
  CreditCard,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { CATEGORIES } from '../../data/initialCatalog';
import { buildWhatsAppUrl } from '../../services/whatsappService';

export const Footer: React.FC = () => {
  const { settings } = useStore();

  const whatsappContactUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `¡Hola! Visité ${settings.storeName} y me gustaría recibir asesoría personalizada.`
  );

  return (
    <footer className="bg-coffee text-cream pt-14 pb-8 border-t border-coffee-light/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Highlight Trust & Shipping Bar */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-12 mb-12 border-b border-coffee-light/30">
          <div className="flex items-start gap-4 bg-coffee-dark/50 p-5 rounded-2xl border border-coffee-light/20">
            <div className="p-3 rounded-xl bg-rose-pastel/20 text-rose-pastel shrink-0">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-serif text-lg font-bold text-white">
                Envíos a toda Colombia
              </h3>
              <p className="text-xs text-beige mt-1 leading-relaxed">
                Tiempo estimado de entrega: <strong>entre {settings.shipping.estimatedDaysMin} y {settings.shipping.estimatedDaysMax} días calendario</strong> desde la confirmación de la compra.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4 bg-coffee-dark/50 p-5 rounded-2xl border border-coffee-light/20">
            <div className="p-3 rounded-xl bg-sage/20 text-sage-light shrink-0">
              <CreditCard className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-serif text-lg font-bold text-white">
                Métodos de Pago Flexibles
              </h3>
              <p className="text-xs text-beige mt-1 leading-relaxed">
                Elige <strong>Pago Contraentrega</strong> (sujeto a cobertura en tu zona) o <strong>Transferencia Bancaria</strong> con verificación de comprobante por WhatsApp.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4 bg-coffee-dark/50 p-5 rounded-2xl border border-coffee-light/20">
            <div className="p-3 rounded-xl bg-rose-pastel/20 text-rose-pastel shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-serif text-lg font-bold text-white">
                Compra Confiable y Original
              </h3>
              <p className="text-xs text-beige mt-1 leading-relaxed">
                Productos Natura originales sellados, atención personalizada por WhatsApp y cumplimiento de la Ley 1581 de 2012 y Ley 1480 de 2011.
              </p>
            </div>
          </div>
        </div>

        {/* Main Footer Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 pb-12">
          {/* Column 1: Brand & Description */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="inline-flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-rose-pastel text-coffee flex items-center justify-center font-serif font-bold text-xl">
                {settings.logoTextPrimary.charAt(0)}
              </div>
              <div>
                <span className="font-serif text-2xl font-bold tracking-wider text-white block leading-none">
                  {settings.logoTextPrimary}
                </span>
                <span className="text-[10px] uppercase tracking-[0.2em] text-rose-pastel block mt-1">
                  {settings.logoTextSecondary}
                </span>
              </div>
            </Link>
            <p className="text-xs sm:text-sm text-beige/90 leading-relaxed max-w-md">
              Descubre productos que transforman tus momentos en experiencias especiales. Fragancias de autor, hidratación prebiótica, bioactivos amazónicos y maquillaje de alta tecnología con asesoría personalizada en Colombia.
            </p>
            <div className="pt-2 space-y-2 text-xs text-beige">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-rose-pastel shrink-0" />
                <span>{settings.businessHours}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-rose-pastel shrink-0" />
                <a
                  href={whatsappContactUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-rose-pastel transition-colors"
                >
                  WhatsApp: +{settings.whatsappNumber}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-rose-pastel shrink-0" />
                <span>{settings.supportEmail}</span>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-9 h-9 rounded-full bg-coffee-dark hover:bg-rose-accent text-cream flex items-center justify-center transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href={settings.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="w-9 h-9 rounded-full bg-coffee-dark hover:bg-rose-accent text-cream flex items-center justify-center transition-colors"
              >
                <Facebook className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Column 2: Categories */}
          <div>
            <h4 className="font-serif text-lg font-bold text-white mb-4">
              Categorías
            </h4>
            <ul className="space-y-2.5 text-xs text-beige">
              <li>
                <Link
                  to="/?ofertas=true#ofertas"
                  className="hover:text-rose-pastel transition-colors font-semibold text-rose-pastel"
                >
                  Ofertas Especiales
                </Link>
              </li>
              {CATEGORIES.map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/?categoria=${cat.id}#catalogo`}
                    className="hover:text-rose-pastel transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Navigation & Customer Service */}
          <div>
            <h4 className="font-serif text-lg font-bold text-white mb-4">
              Atención al Cliente
            </h4>
            <ul className="space-y-2.5 text-xs text-beige">
              <li>
                <Link to="/" className="hover:text-rose-pastel transition-colors">
                  Inicio y Catálogo
                </Link>
              </li>
              <li>
                <Link to="/seguimiento" className="hover:text-rose-pastel transition-colors">
                  Consulta el estado de tu pedido
                </Link>
              </li>
              <li>
                <Link to="/checkout" className="hover:text-rose-pastel transition-colors">
                  Finalizar Compra / Checkout
                </Link>
              </li>
              <li>
                <a href="/#preguntas-frecuentes" className="hover:text-rose-pastel transition-colors">
                  Preguntas Frecuentes (FAQ)
                </a>
              </li>
              <li>
                <a href="/#contacto" className="hover:text-rose-pastel transition-colors">
                  Canales de Contacto
                </a>
              </li>
              <li>
                <Link to="/admin" className="hover:text-rose-pastel transition-colors">
                  Acceso Administrativo
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Independent Legal Policies (Colombian Compliance) */}
          <div>
            <h4 className="font-serif text-lg font-bold text-white mb-4 flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-rose-pastel" />
              Políticas Legales
            </h4>
            <ul className="space-y-2.5 text-xs text-beige">
              <li>
                <Link
                  to="/politicas/privacidad"
                  className="hover:text-rose-pastel transition-colors block"
                >
                  Política de Privacidad y Tratamiento de Datos (Ley 1581/2012)
                </Link>
              </li>
              <li>
                <Link
                  to="/politicas/terminos"
                  className="hover:text-rose-pastel transition-colors block"
                >
                  Términos y Condiciones (Ley 1480/2011)
                </Link>
              </li>
              <li>
                <Link
                  to="/politicas/envios"
                  className="hover:text-rose-pastel transition-colors block"
                >
                  Política de Envíos y Entregas (5 a 9 días)
                </Link>
              </li>
              <li>
                <Link
                  to="/politicas/cambios-y-garantias"
                  className="hover:text-rose-pastel transition-colors block"
                >
                  Política de Cambios, Devoluciones y Garantías
                </Link>
              </li>
              <li>
                <Link
                  to="/politicas/pagos"
                  className="hover:text-rose-pastel transition-colors block"
                >
                  Política de Pagos (Contraentrega y Transferencia)
                </Link>
              </li>
              <li>
                <Link
                  to="/politicas/cookies"
                  className="hover:text-rose-pastel transition-colors block"
                >
                  Política de Cookies
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Mandatory Visible Independent Seller Disclaimer */}
        <div className="bg-coffee-dark/80 border border-coffee-light/40 rounded-2xl p-4 sm:p-5 mb-8 text-center">
          <p className="text-xs sm:text-sm text-rose-pastel font-medium leading-relaxed">
            &ldquo;Esta es una tienda de venta independiente de productos Natura. No constituye la tienda oficial de Natura ni implica una afiliación corporativa, salvo autorización expresa&rdquo;.
          </p>
        </div>

        {/* Bottom Copyright */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-beige/70 pt-4 border-t border-coffee-light/20">
          <p>
            &copy; {new Date().getFullYear()} {settings.storeName}. Todos los derechos reservados. Precios expresados en Pesos Colombianos (COP).
          </p>
          <p className="flex items-center gap-1">
            Desarrollado con <Heart className="w-3.5 h-3.5 text-rose-accent fill-current" /> para el mercado colombiano
          </p>
        </div>
      </div>
    </footer>
  );
};
