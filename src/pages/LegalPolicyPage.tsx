import React from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  FileText,
  ShieldCheck,
  Lock,
  Truck,
  CreditCard,
  RotateCcw,
  Tag,
  Store,
  Cookie,
  ArrowLeft,
  AlertTriangle,
  ExternalLink,
  MessageCircle,
  Scale,
  CheckCircle2,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl } from '../services/whatsappService';

export type LegalPolicySlug =
  | 'terminos'
  | 'tratamiento-de-datos'
  | 'privacidad'
  | 'cambios-y-garantias'
  | 'envios'
  | 'promociones'
  | 'informacion-vendedor'
  | 'pagos'
  | 'cookies';

interface PolicyNavItem {
  slug: LegalPolicySlug;
  title: string;
  short: string;
  icon: React.ReactNode;
}

const POLICY_NAV: PolicyNavItem[] = [
  {
    slug: 'terminos',
    title: 'Términos y Condiciones de Uso y Compra',
    short: 'Términos y condiciones',
    icon: <FileText className="w-4 h-4 shrink-0" />,
  },
  {
    slug: 'tratamiento-de-datos',
    title: 'Política de Tratamiento de Datos Personales',
    short: 'Tratamiento de datos personales',
    icon: <ShieldCheck className="w-4 h-4 shrink-0" />,
  },
  {
    slug: 'privacidad',
    title: 'Política de Privacidad',
    short: 'Política de privacidad',
    icon: <Lock className="w-4 h-4 shrink-0" />,
  },
  {
    slug: 'cambios-y-garantias',
    title: 'Política de Cambios, Devoluciones y Garantías',
    short: 'Cambios y devoluciones',
    icon: <RotateCcw className="w-4 h-4 shrink-0" />,
  },
  {
    slug: 'envios',
    title: 'Política de Envíos y Entregas',
    short: 'Envíos y entregas',
    icon: <Truck className="w-4 h-4 shrink-0" />,
  },
  {
    slug: 'promociones',
    title: 'Política de Promociones y Descuentos',
    short: 'Promociones',
    icon: <Tag className="w-4 h-4 shrink-0" />,
  },
  {
    slug: 'informacion-vendedor',
    title: 'Información del Vendedor y Aclaración de Marca',
    short: 'Información del vendedor',
    icon: <Store className="w-4 h-4 shrink-0" />,
  },
  {
    slug: 'pagos',
    title: 'Política de Medios de Pago y Verificación',
    short: 'Medios de pago',
    icon: <CreditCard className="w-4 h-4 shrink-0" />,
  },
  {
    slug: 'cookies',
    title: 'Política de Almacenamiento Local y Cookies',
    short: 'Cookies y almacenamiento local',
    icon: <Cookie className="w-4 h-4 shrink-0" />,
  },
];

const NATURA_INDEPENDENT_DECLARATION =
  'Natura Omaira es una tienda independiente dedicada a la comercialización de productos de la marca Natura. No constituye la tienda oficial de Natura ni implica representación directa de Natura Cosméticos. Las marcas, nombres comerciales y logotipos pertenecen a sus respectivos titulares.';

const SIC_URL = 'https://www.sic.gov.co/';

export const LegalPolicyPage: React.FC = () => {
  const { policySlug } = useParams<{ policySlug: string }>();
  const { settings } = useStore();

  const currentSlug: LegalPolicySlug = POLICY_NAV.some((p) => p.slug === policySlug)
    ? (policySlug as LegalPolicySlug)
    : 'terminos';

  const legal = settings.legal;
  const hasPublicDocument = Boolean(legal.nitOrDocument && legal.nitOrDocument.trim());
  const hasPublicAddress = Boolean(legal.physicalAddress && legal.physicalAddress.trim());
  const publicLocationText = hasPublicAddress
    ? `${legal.physicalAddress}, ${legal.physicalCityAndDepartment}`
    : `${legal.physicalCityAndDepartment || 'Colombia'} (comercio electrónico independiente; atención y notificaciones por canales oficiales)`;
  const whatsappHelpUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `¡Hola! Tengo una consulta o solicitud relacionada con las políticas legales y atención al consumidor de ${settings.storeName}.`
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      {/* Header & Back to Store */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-coffee-light hover:text-coffee mb-3 bg-white px-4 py-2 rounded-full border border-beige-dark shadow-sm transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Regresar a la tienda
          </Link>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-coffee leading-tight">
            Centro Legal y Protección al Consumidor
          </h1>
          <p className="text-xs sm:text-sm text-coffee-light mt-1.5 max-w-3xl">
            Documentos informativos de <strong>{settings.storeName}</strong> adaptados a la normativa colombiana de protección de datos personales (Ley 1581 de 2012 y Decreto 1074 de 2015) y protección al consumidor (Ley 1480 de 2011).
          </p>
        </div>

        <a
          href={SIC_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-xs font-semibold text-coffee bg-sage-light/70 hover:bg-sage-light px-4 py-2.5 rounded-full border border-sage/40 transition-colors shrink-0 self-start sm:self-end"
        >
          <Scale className="w-4 h-4 text-sage-dark" />
          <span>Portal oficial SIC (sic.gov.co)</span>
          <ExternalLink className="w-3.5 h-3.5 text-sage-dark" />
        </a>
      </div>

      {/* Warning Banner if Responsible Legal Entity is not yet personalized */}
      {!legal.isConfigured && (
        <div className="bg-amber-50 border border-amber-300 text-amber-950 rounded-2xl p-4 flex items-start gap-3 text-xs">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <strong className="block">
              Campos del responsable pendientes de completar antes de publicación definitiva:
            </strong>
            <span>
              Para no utilizar datos ficticios ni inventados, la identificación real de la responsable de la tienda (nombre completo o razón social, C.C. o NIT, correo electrónico oficial, teléfono y domicilio) se encuentra marcada como pendiente y puede actualizarse desde el{' '}
              <Link to="/admin" className="underline font-bold">
                Panel Administrativo &gt; Configuración Legal
              </Link>
              .
            </span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-28">
          <nav
            aria-label="Navegación de documentos legales"
            className="bg-white rounded-3xl p-5 border border-beige-dark shadow-card space-y-1.5"
          >
            <span className="text-[11px] font-bold uppercase tracking-widest text-rose-deep px-3 block mb-2.5">
              Información Legal
            </span>
            {POLICY_NAV.map((item) => {
              const active = item.slug === currentSlug;
              return (
                <Link
                  key={item.slug}
                  to={`/politicas/${item.slug}`}
                  className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl text-xs font-semibold transition-all ${
                    active
                      ? 'bg-coffee text-cream shadow-sm'
                      : 'text-coffee hover:bg-cream'
                  }`}
                >
                  <span className={active ? 'text-rose-pastel' : 'text-rose-deep'}>
                    {item.icon}
                  </span>
                  <span>{item.short}</span>
                </Link>
              );
            })}
          </nav>

          {/* Direct Support Card */}
          <div className="bg-rose-pastel/35 rounded-3xl p-5 border border-rose-accent/40 space-y-3 text-xs">
            <h2 className="font-serif text-lg font-bold text-coffee">
              ¿Necesitas radicar una consulta o reclamo?
            </h2>
            <p className="text-coffee-light leading-relaxed">
              Puedes comunicarte directamente con <strong>{legal.responsibleName}</strong> por WhatsApp o correo electrónico para consultas de pedidos, garantías, retracto, PQRS o ejercicio de tus derechos de Habeas Data.
            </p>
            <div className="bg-white/80 rounded-2xl p-3 border border-rose-accent/30 space-y-1 text-[11px] text-coffee">
              <div>
                <strong>Correo:</strong>{' '}
                <a href={`mailto:${legal.contactEmail}`} className="text-rose-deep underline break-all">
                  {legal.contactEmail}
                </a>
              </div>
              <div>
                <strong>Teléfono / WhatsApp:</strong> {legal.contactPhone || `+${settings.whatsappNumber}`}
              </div>
            </div>
            <a
              href={whatsappHelpUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 bg-coffee hover:bg-coffee-dark text-cream font-semibold py-2.5 px-4 rounded-full transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#25D366]" />
              <span>Escribir por WhatsApp</span>
            </a>
          </div>
        </aside>

        {/* Policy Document Body */}
        <section className="lg:col-span-8 bg-white rounded-3xl p-6 sm:p-10 border border-beige-dark shadow-soft space-y-8 text-xs sm:text-sm text-coffee leading-relaxed">
          {/* =================================================================
              1. TÉRMINOS Y CONDICIONES
             ================================================================= */}
          {currentSlug === 'terminos' && (
            <article className="space-y-6">
              <div className="border-b border-beige pb-4">
                <span className="text-xs font-bold uppercase tracking-widest text-rose-deep flex items-center gap-1.5">
                  <FileText className="w-4 h-4" />
                  Ley 1480 de 2011 — Estatuto del Consumidor de Colombia
                </span>
                <h2 className="font-serif text-3xl font-bold text-coffee mt-1">
                  Términos y Condiciones de Uso y Compra
                </h2>
              </div>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  1. Identificación del Vendedor y Naturaleza Independiente
                </h3>
                <p className="text-coffee-light">
                  El presente sitio web es operado por <strong>{legal.responsibleName}</strong>, persona natural que actúa en calidad de titular y vendedora independiente ({settings.consultantTitle}, sin constituirse como sociedad comercial){hasPublicDocument ? `, identificada con ${legal.nitOrDocument}` : ''}, con operación en <strong>{publicLocationText}</strong>, correo electrónico de contacto{' '}
                  <a href={`mailto:${legal.contactEmail}`} className="text-rose-deep font-bold underline">
                    {legal.contactEmail}
                  </a>{' '}
                  y línea de atención telefónica / WhatsApp <strong>{legal.contactPhone}</strong>.
                </p>
                <div className="bg-cream p-4 rounded-2xl border border-beige-dark text-coffee font-medium text-xs leading-relaxed">
                  <strong>Aclaración sobre el uso de la marca Natura:</strong> &ldquo;{NATURA_INDEPENDENT_DECLARATION}&rdquo;
                </div>
              </section>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  2. Funcionamiento de la Tienda y Proceso de Compra
                </h3>
                <p className="text-coffee-light">
                  La tienda virtual permite explorar productos de perfumería, cuidado corporal, rostro, maquillaje, cabello y kits, agregarlos al carrito de compras, revisar el detalle completo de precios y condiciones, y registrar una solicitud de pedido que se coordina y confirma a través de WhatsApp.
                </p>
                <ul className="list-disc pl-5 space-y-1.5 text-coffee-light">
                  <li>El cliente selecciona los productos y cantidades deseadas y verifica el resumen en el carrito.</li>
                  <li>En el formulario de compra (Checkout), diligencia sus datos de contacto y dirección de entrega, elige su medio de pago y otorga de forma libre y previa su autorización de tratamiento de datos personales.</li>
                  <li>Al enviar el pedido, se genera un número único de seguimiento (por ejemplo, <code>#NAT-XXXXXX</code>) y se habilita el envío del resumen del pedido por WhatsApp.</li>
                </ul>
              </section>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  3. Confirmación de Pedidos y Disponibilidad de Productos
                </h3>
                <ul className="list-disc pl-5 space-y-1.5 text-coffee-light">
                  <li>
                    <strong>Disponibilidad:</strong> Cada publicación informa la disponibilidad y unidades en inventario. El registro del pedido está sujeto a verificación de existencias reales al momento de confirmar la compra. Si por alguna eventualidad un producto no estuviera disponible tras la solicitud, se informará oportunamente al cliente para que decida entre esperar reposición, sustituirlo por otro producto o cancelar sin costo con reembolso inmediato si ya hubiera pagado.
                  </li>
                  <li>
                    <strong>Confirmación en Pago Contraentrega:</strong> El pedido se considera confirmado una vez la vendedora verifica cobertura logística en la dirección suministrada y confirma el despacho al cliente.
                  </li>
                  <li>
                    <strong>Confirmación en Transferencia Bancaria:</strong> El pedido se considera confirmado cuando el cliente envía el comprobante y la vendedora verifica el abono efectivo en la cuenta informada.
                  </li>
                </ul>
              </section>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  4. Precios, Promociones y Prevención de Errores de Publicación
                </h3>
                <p className="text-coffee-light">
                  Todos los precios se expresan en <strong>Pesos Colombianos (COP)</strong>. Los precios y promociones publicados corresponden a las condiciones informadas al consumidor al momento de la oferta y <strong>no pueden modificarse de forma arbitraria después de confirmada una compra</strong>.
                </p>
                <p className="text-coffee-light">
                  Las promociones, kits y descuentos porcentuales se rigen por las condiciones descritas en cada ficha de producto y en nuestra{' '}
                  <Link to="/politicas/promociones" className="text-rose-deep font-bold underline">
                    Política de Promociones y Descuentos
                  </Link>
                  . Cualquier costo adicional de envío se informa de manera transparente antes de finalizar y confirmar el pedido.
                </p>
                <p className="text-coffee-light">
                  En caso de detectarse un error tipográfico o técnico evidente antes de la confirmación del pedido, se notificará claramente al consumidor respetando en todo caso sus derechos conforme a la Ley 1480 de 2011.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  5. Medios de Pago y Condiciones de Entrega
                </h3>
                <p className="text-coffee-light">
                  Los medios de pago habilitados son <strong>Pago contraentrega</strong> (sujeto a cobertura logística en la dirección de entrega) y <strong>Transferencia bancaria</strong> (con verificación manual del comprobante). Consulta el detalle completo en{' '}
                  <Link to="/politicas/pagos" className="text-rose-deep font-bold underline">
                    Medios de Pago
                  </Link>{' '}
                  y en nuestra{' '}
                  <Link to="/politicas/envios" className="text-rose-deep font-bold underline">
                    Política de Envíos y Entregas
                  </Link>
                  .
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  6. Derechos del Consumidor, Garantías Legales y Cancelaciones
                </h3>
                <ul className="list-disc pl-5 space-y-1.5 text-coffee-light">
                  <li>
                    <strong>Responsabilidad del vendedor:</strong> Entregar productos originales Natura en buen estado, respetar las condiciones ofrecidas, informar de manera clara y veraz, y atender las solicitudes de garantía, retracto, reversión del pago y PQRS dentro de los términos legales.
                  </li>
                  <li>
                    <strong>Garantías, retracto y devoluciones:</strong> Todos los productos cuentan con la garantía legal de calidad, idoneidad y seguridad prevista en la Ley 1480 de 2011. Consulta el procedimiento completo en nuestra{' '}
                    <Link to="/politicas/cambios-y-garantias" className="text-rose-deep font-bold underline">
                      Política de Cambios, Devoluciones y Garantías
                    </Link>
                    .
                  </li>
                  <li>
                    <strong>Condiciones de cancelación:</strong> El comprador puede solicitar la cancelación de su pedido sin penalidad antes de que sea despachado, comunicándose por WhatsApp o correo electrónico con su número de pedido. Si ya existía un pago verificado, se coordinará la devolución íntegra del dinero dentro del plazo legal.
                  </li>
                </ul>
              </section>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  7. Atención al Cliente y Procedimiento de Reclamaciones
                </h3>
                <p className="text-coffee-light">
                  Para peticiones, quejas, reclamos (PQRS), solicitudes de garantía, retracto o cancelaciones, comunícate directamente con <strong>{legal.responsibleName}</strong> a través de WhatsApp al <strong>{legal.contactPhone}</strong> o al correo electrónico{' '}
                  <a href={`mailto:${legal.contactEmail}`} className="text-rose-deep font-bold underline">
                    {legal.contactEmail}
                  </a>{' '}
                  en el horario de atención: {settings.businessHours}.
                </p>
                <p className="text-coffee-light">
                  Adicionalmente, como consumidor en Colombia cuentas con la protección y canales de la{' '}
                  <a
                    href={SIC_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-rose-deep font-bold underline inline-flex items-center gap-1"
                  >
                    Superintendencia de Industria y Comercio (SIC)
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  .
                </p>
              </section>
            </article>
          )}

          {/* =================================================================
              2. POLÍTICA DE TRATAMIENTO DE DATOS PERSONALES (LEY 1581 DE 2012)
             ================================================================= */}
          {currentSlug === 'tratamiento-de-datos' && (
            <article className="space-y-6">
              <div className="border-b border-beige pb-4">
                <span className="text-xs font-bold uppercase tracking-widest text-rose-deep flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  Ley Estatutaria 1581 de 2012 y Decreto 1074 de 2015
                </span>
                <h2 className="font-serif text-3xl font-bold text-coffee mt-1">
                  Política de Tratamiento de Datos Personales
                </h2>
              </div>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  1. Responsable del Tratamiento
                </h3>
                <p className="text-coffee-light">
                  En cumplimiento de la Ley 1581 de 2012 y sus normas reglamentarias vigentes en la República de Colombia (Decreto 1377 de 2013 compilado en el Decreto 1074 de 2015), se identifica al Responsable del Tratamiento de los datos personales recopilados a través de <strong>{settings.storeName}</strong>:
                </p>
                <div className="bg-cream p-4 rounded-2xl border border-beige-dark space-y-1.5 text-xs">
                  <p><strong>Responsable del Tratamiento (Persona natural):</strong> {legal.responsibleName}</p>
                  <p>
                    <strong>Naturaleza jurídica e identificación:</strong>{' '}
                    {hasPublicDocument
                      ? legal.nitOrDocument
                      : 'Persona natural — titular independiente en Colombia (no constituida como sociedad comercial). Por protección de datos personales, el número de documento de identidad no se publica abiertamente en el sitio web y se suministra a titulares o autoridades competentes cuando exista requerimiento legal o solicitud verificada.'}
                  </p>
                  <p><strong>País de operación y notificaciones:</strong> {publicLocationText}</p>
                  <p>
                    <strong>Correo electrónico oficial (Habeas Data / PQRS):</strong>{' '}
                    <a href={`mailto:${legal.contactEmail}`} className="text-rose-deep font-semibold underline">
                      {legal.contactEmail}
                    </a>
                  </p>
                  <p><strong>Teléfono / WhatsApp de contacto:</strong> {legal.contactPhone}</p>
                </div>
              </section>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  2. Datos Personales Recopilados
                </h3>
                <p className="text-coffee-light">
                  Recopilamos exclusivamente los datos personales pertinentes y adecuados para la gestión comercial y logística de tus pedidos:
                </p>
                <ul className="list-disc pl-5 space-y-1.5 text-coffee-light">
                  <li><strong>Nombres y apellidos:</strong> Para identificarte como comprador, titular del pedido y destinatario de la entrega.</li>
                  <li><strong>Teléfonos y WhatsApp:</strong> Para confirmar cobertura, validar pedidos, coordinar la entrega, recibir comprobantes de transferencia y atender consultas o reclamos.</li>
                  <li><strong>Correo electrónico:</strong> Para comunicaciones relacionadas con tu pedido, soporte y atención de peticiones o reclamos de Habeas Data.</li>
                  <li><strong>Direcciones de entrega:</strong> Departamento, ciudad o municipio, barrio, dirección física, apartamento/interior e indicaciones adicionales necesarias para la entrega del paquete.</li>
                  <li><strong>Información relacionada con pedidos:</strong> Productos solicitados, cantidades, valores, medio de pago elegido, número de pedido, historial de estados y evidencia de la autorización otorgada (fecha y hora de aceptación).</li>
                  <li><strong>Documento de identidad (opcional):</strong> Solo cuando el cliente lo suministre voluntariamente o sea requerido por la transportadora o para efectos de facturación.</li>
                </ul>
                <p className="text-coffee-light">
                  <strong>No recopilamos datos financieros sensibles:</strong> Esta tienda no solicita ni almacena claves bancarias, números de tarjetas de crédito o débito ni códigos de seguridad.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  3. Finalidades del Tratamiento
                </h3>
                <ul className="list-disc pl-5 space-y-1.5 text-coffee-light">
                  <li>
                    <strong>Finalidades principales (necesarias para ejecutar la compra):</strong> Registrar, validar, confirmar, preparar y despachar los pedidos; coordinar el pago contraentrega o verificar comprobantes de transferencia; informar el estado del pedido; gestionar cambios, devoluciones, garantías, retracto, reversión del pago y atención de PQRS; y cumplir deberes legales o contables aplicables.
                  </li>
                  <li>
                    <strong>Finalidades comerciales o publicitarias (opcionales e independientes):</strong> Solo cuando el titular marque de forma voluntaria y separada la casilla de autorización comercial en el formulario de pedido, enviar información sobre promociones de ciclo, novedades y asesoría de productos. <strong>No autorizar comunicaciones comerciales nunca impide ni condiciona la compra.</strong>
                  </li>
                </ul>
              </section>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  4. Almacenamiento, Protección y Transmisión a Terceros
                </h3>
                <p className="text-coffee-light">
                  La información registrada en el formulario se guarda de forma controlada para gestionar tu pedido y se transmite por iniciativa del usuario al canal oficial de WhatsApp de la vendedora. Implementamos medidas técnicas y administrativas razonables para evitar accesos no autorizados, pérdida o uso indebido de la información, restringiendo el acceso administrativo mediante credenciales.
                </p>
                <p className="text-coffee-light">
                  <strong>Transmisión a proveedores logísticos o tecnológicos:</strong> No vendemos ni alquilamos tus datos personales. Únicamente podremos compartir los datos estrictamente necesarios (nombre, teléfono y dirección de entrega) con las empresas transportadoras o operadores logísticos encargados de entregar tu pedido, o con proveedores tecnológicos (como la plataforma de mensajería WhatsApp cuando decides enviar tu pedido o comprobante por ese medio), siempre bajo la finalidad autorizada.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  5. Tratamiento de Datos de Menores de Edad
                </h3>
                <p className="text-coffee-light">
                  Esta tienda virtual está dirigida a personas mayores de edad con capacidad legal para contratar. No recopilamos deliberadamente datos personales de niños, niñas o adolescentes. En caso de requerirse excepcionalmente el tratamiento de datos de menores de edad, se respetará su interés superior y sus derechos fundamentales, exigiendo autorización previa del representante legal conforme al artículo 7 de la Ley 1581 de 2012.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  6. Derechos de los Titulares (Art. 8, Ley 1581 de 2012)
                </h3>
                <ul className="list-disc pl-5 space-y-1.5 text-coffee-light">
                  <li>Conocer, actualizar y rectificar tus datos personales frente al Responsable del Tratamiento.</li>
                  <li>Solicitar prueba de la autorización otorgada, salvo cuando legalmente se exceptúe como requisito.</li>
                  <li>Ser informado, previa solicitud, respecto del uso que se le ha dado a tus datos personales.</li>
                  <li>Presentar ante la <strong>Superintendencia de Industria y Comercio (SIC)</strong> quejas por infracciones a lo dispuesto en la Ley 1581 de 2012.</li>
                  <li>Revocar la autorización y/o solicitar la supresión de tus datos cuando no se respeten los principios, derechos y garantías constitucionales y legales, o cuando ya no exista un deber legal o contractual que exija conservarlos.</li>
                  <li>Acceder de forma gratuita a tus datos personales que hayan sido objeto de tratamiento.</li>
                </ul>
              </section>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  7. Procedimiento y Tiempos de Respuesta para Consultas y Reclamos
                </h3>
                <p className="text-coffee-light">
                  Para ejercer tus derechos (consultas, actualización, rectificación, revocatoria de autorización o supresión de datos) frente a <strong>{legal.responsibleName}</strong>, envía tu solicitud al correo{' '}
                  <a href={`mailto:${legal.contactEmail}`} className="text-rose-deep font-bold underline">
                    {legal.contactEmail}
                  </a>{' '}
                  o al WhatsApp <strong>{legal.contactPhone}</strong> indicando: nombre completo, número de contacto o correo registrado, descripción clara de la solicitud y los documentos de soporte si aplican.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="bg-cream p-4 rounded-2xl border border-beige-dark text-xs space-y-1">
                    <strong className="text-coffee block">Consultas (Art. 14, Ley 1581/2012)</strong>
                    <p className="text-coffee-light">
                      Se responderán en un término máximo de <strong>diez (10) días hábiles</strong> contados desde la fecha de recibo. Si no fuere posible atenderla en ese plazo, se informarán los motivos de la demora y la nueva fecha de respuesta, que no superará cinco (5) días hábiles adicionales.
                    </p>
                  </div>
                  <div className="bg-cream p-4 rounded-2xl border border-beige-dark text-xs space-y-1">
                    <strong className="text-coffee block">Reclamos, Rectificación o Supresión (Art. 15)</strong>
                    <p className="text-coffee-light">
                      Se atenderán en un término máximo de <strong>quince (15) días hábiles</strong> contados a partir del día siguiente a su recibo. Si el reclamo está incompleto, se requerirá al interesado dentro de los cinco (5) días hábiles siguientes para subsanarlo; si se requiere prórroga justificada, esta no excederá ocho (8) días hábiles adicionales.
                    </p>
                  </div>
                </div>
                <p className="text-coffee-light pt-1">
                  <strong>Revocatoria y supresión:</strong> La solicitud de supresión de información y la revocatoria de la autorización no procederán cuando el titular tenga un deber legal o contractual de permanecer en la base de datos (por ejemplo, pedidos en curso o obligaciones legales vigentes), pero sí procederán inmediatamente frente a finalidades comerciales opcionales.
                </p>
              </section>
            </article>
          )}

          {/* =================================================================
              3. POLÍTICA DE PRIVACIDAD
             ================================================================= */}
          {currentSlug === 'privacidad' && (
            <article className="space-y-6">
              <div className="border-b border-beige pb-4">
                <span className="text-xs font-bold uppercase tracking-widest text-rose-deep flex items-center gap-1.5">
                  <Lock className="w-4 h-4" />
                  Transparencia Digital para Visitantes y Clientes
                </span>
                <h2 className="font-serif text-3xl font-bold text-coffee mt-1">
                  Política de Privacidad
                </h2>
              </div>

              <p className="text-coffee-light">
                En <strong>{settings.storeName}</strong>, operada por <strong>{legal.responsibleName}</strong> como persona natural y Responsable del Tratamiento de los datos personales, valoramos y protegemos tu privacidad conforme a la Ley 1581 de 2012. Esta política explica de forma clara y honesta cómo se maneja la información cuando visitas la tienda, realizas un pedido o nos escribes por WhatsApp. Para los aspectos jurídicos detallados, consulta también nuestra{' '}
                <Link to="/politicas/tratamiento-de-datos" className="text-rose-deep font-bold underline">
                  Política de Tratamiento de Datos Personales
                </Link>
                .
              </p>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  1. Información durante la Navegación por la Tienda
                </h3>
                <p className="text-coffee-light">
                  Puedes explorar libremente todo el catálogo, buscar productos y consultar precios sin registrarte ni entregar datos personales. Mientras navegas, la tienda solo guarda en el almacenamiento local de tu propio navegador (<code>localStorage</code>) los identificadores y cantidades de los productos que agregas al carrito para que no pierdas tu selección al cambiar de página.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  2. Registro de Pedidos, Compras y Pagos
                </h3>
                <p className="text-coffee-light">
                  Al completar el formulario de compra, los datos que ingresas (nombre, teléfono, correo, dirección de entrega y método de pago seleccionado) se utilizan únicamente para registrar tu orden, validar cobertura de envío, gestionar el despacho y permitirte consultar el estado de tu compra en la sección de Seguimiento. No procesamos pagos con tarjeta dentro del sitio ni almacenamos contraseñas bancarias.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  3. Contacto mediante WhatsApp, Solicitudes de Información y Atención al Cliente
                </h3>
                <p className="text-coffee-light">
                  Cuando haces clic en los botones de WhatsApp para enviar tu pedido, adjuntar un comprobante de transferencia o hacer una consulta de asesoría, la conversación se realiza directamente a través de la aplicación WhatsApp con la vendedora. La información compartida en el chat se usa exclusivamente para responder tus inquietudes, confirmar tu compra, coordinar la entrega o atender garantías y reclamos.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  4. Uso Real de Cookies y Tecnologías de Seguimiento
                </h3>
                <div className="bg-cream p-4 rounded-2xl border border-beige-dark space-y-2 text-xs text-coffee-light">
                  <p className="text-coffee font-semibold">
                    Declaración honesta sobre las tecnologías implementadas actualmente en este sitio:
                  </p>
                  <ul className="list-disc pl-5 space-y-1">
                    <li>
                      <strong>Almacenamiento local técnico (<code>localStorage</code> y <code>sessionStorage</code>):</strong> Se utiliza únicamente para funciones esenciales de la tienda (conservar el carrito de compras, configuración de la tienda y sesión privada del panel administrativo).
                    </li>
                    <li>
                      <strong>Sin rastreadores publicitarios de terceros:</strong> Actualmente este sitio <strong>no implementa</strong> cookies publicitarias invasivas, píxeles de seguimiento de redes sociales (como Meta Pixel) ni herramientas externas de analítica comportamental (como Google Analytics). Si en el futuro se incorporaran, se actualizará previamente esta política y se informará al usuario.
                    </li>
                  </ul>
                </div>
              </section>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  5. Control de tu Información
                </h3>
                <p className="text-coffee-light">
                  Puedes vaciar tu carrito en cualquier momento o limpiar el almacenamiento local desde la configuración de tu navegador. Para solicitar actualización, corrección, revocatoria o eliminación de los datos asociados a tus pedidos frente a <strong>{legal.responsibleName}</strong>, escríbenos a{' '}
                  <a href={`mailto:${legal.contactEmail}`} className="text-rose-deep font-bold underline">
                    {legal.contactEmail}
                  </a>{' '}
                  o al WhatsApp <strong>{legal.contactPhone}</strong>.
                </p>
              </section>
            </article>
          )}

          {/* =================================================================
              4. POLÍTICA DE CAMBIOS, DEVOLUCIONES Y GARANTÍAS
             ================================================================= */}
          {currentSlug === 'cambios-y-garantias' && (
            <article className="space-y-6">
              <div className="border-b border-beige pb-4">
                <span className="text-xs font-bold uppercase tracking-widest text-rose-deep flex items-center gap-1.5">
                  <RotateCcw className="w-4 h-4" />
                  Estatuto del Consumidor — Ley 1480 de 2011
                </span>
                <h2 className="font-serif text-3xl font-bold text-coffee mt-1">
                  Política de Cambios, Devoluciones y Garantías
                </h2>
              </div>

              <p className="text-coffee-light">
                En <strong>{settings.storeName}</strong> respetamos integralmente los derechos que otorga el Estatuto del Consumidor colombiano (Ley 1480 de 2011). Ninguna disposición de esta política limita ni elimina los derechos irrenunciables del consumidor.
              </p>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  1. Garantía Legal (Productos Defectuosos o No Idóneos)
                </h3>
                <p className="text-coffee-light">
                  Todos los productos comercializados cuentan con <strong>garantía legal</strong> de calidad, idoneidad y seguridad conforme a los artículos 7 y siguientes de la Ley 1480 de 2011. Si un producto presenta defectos de fabricación, fallas en su dispensador/atomizador, filtraciones de origen, deterioro anormal o problemas de calidad dentro de su vigencia:
                </p>
                <ul className="list-disc pl-5 space-y-1.5 text-coffee-light">
                  <li>La garantía procede incluso si el producto fue abierto para verificar o iniciar su uso y al hacerlo se evidenció el defecto.</li>
                  <li>Una vez verificado el defecto, procederemos sin costo adicional de envío para el consumidor al cambio por un producto nuevo de iguales características o a la devolución total del dinero, según corresponda legalmente.</li>
                </ul>
              </section>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  2. Productos Incorrectos, Pedidos Incompletos o Problemas en la Entrega
                </h3>
                <ul className="list-disc pl-5 space-y-1.5 text-coffee-light">
                  <li>
                    <strong>Producto incorrecto:</strong> Si recibes una referencia, fragancia, tono o presentación diferente a la que pediste, asumimos la gestión y los costos de recolección y reenvío del producto correcto, o el reembolso si así lo prefieres.
                  </li>
                  <li>
                    <strong>Pedido incompleto:</strong> Si falta alguna unidad o artículo de un kit o pedido, verificado el reporte enviaremos el faltante sin costo adicional o devolveremos el valor correspondiente.
                  </li>
                  <li>
                    <strong>Averías durante la entrega:</strong> Si el paquete llega roto, abierto o deteriorado por la transportadora, te recomendamos dejar la observación al recibirlo y reportarnos con fotos del empaque y del producto por WhatsApp o correo para gestionar de inmediato la reposición o solución correspondiente.
                  </li>
                </ul>
              </section>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  3. Derecho de Retracto (Art. 47, Ley 1480 de 2011)
                </h3>
                <p className="text-coffee-light">
                  En las compras realizadas por medios no tradicionales o a distancia, tienes derecho a retractarte de la compra dentro de los <strong>cinco (5) días hábiles</strong> contados a partir de la entrega del bien, cuando dicho derecho sea legalmente aplicable.
                </p>
                <ul className="list-disc pl-5 space-y-1.5 text-coffee-light">
                  <li>
                    <strong>Condiciones generales del retracto:</strong> El consumidor deberá devolver el producto por los mismos medios y en las mismas condiciones en que lo recibió (sin uso, con empaques, etiquetas y sellos íntegros). Los costos de transporte y los demás que conlleve la devolución por retracto serán cubiertos por el consumidor conforme al artículo 47 de la Ley 1480 de 2011. El reembolso del dinero se efectuará en un plazo máximo de treinta (30) días calendario desde el ejercicio del retracto.
                  </li>
                  <li>
                    <strong>Excepciones legales (sin exclusión automática generalizada):</strong> No todos los productos cosméticos o de cuidado personal están automáticamente excluidos del derecho de retracto. Sin embargo, conforme al artículo 47 de la Ley 1480 de 2011, el retracto no aplica en las excepciones previstas por la ley, tales como bienes que por su naturaleza no puedan ser devueltos o puedan deteriorarse o caducar con rapidez, o bienes de uso personal respecto de los cuales se haya roto su sello higiénico o de seguridad impidiendo su restitución en condiciones aptas y seguras. Cada solicitud se evaluará respetando estrictamente la normativa vigente.
                  </li>
                </ul>
              </section>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  4. Reversión del Pago (Art. 51, Ley 1480 de 2011 y Decreto 587 de 2016)
                </h3>
                <p className="text-coffee-light">
                  Cuando la compra se realice mediante instrumentos de pago electrónico y se cumplan los presupuestos legales (fraude, operación no solicitada, producto no recibido, producto entregado que no corresponda a lo solicitado o producto defectuoso), el consumidor podrá solicitar la reversión del pago dentro de los <strong>cinco (5) días hábiles</strong> siguientes a la fecha en que tuvo noticia de la causal, presentando la queja ante nosotros y notificando a la entidad emisora del medio de pago conforme a la normativa aplicable.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  5. ¿Cómo Gestionar una Solicitud de Cambio, Devolución o Garantía?
                </h3>
                <div className="bg-cream p-4 rounded-2xl border border-beige-dark space-y-2 text-xs text-coffee-light">
                  <ol className="list-decimal pl-5 space-y-1.5">
                    <li>Escríbenos por WhatsApp al <strong>+{settings.whatsappNumber}</strong> o al correo <strong>{legal.contactEmail}</strong>.</li>
                    <li>Indica tu <strong>número de pedido</strong> (ej. <code>#NAT-XXXXXX</code>), nombre completo y motivo de la solicitud (garantía, producto incorrecto, faltante, retracto o reversión).</li>
                    <li>Si se trata de un defecto, daño o error de despacho, adjunta fotografías o un video corto para agilizar la validación.</li>
                    <li>Te confirmaremos recepción y las instrucciones paso a paso para el cambio, recolección o reembolso dentro de los términos legales.</li>
                  </ol>
                </div>
              </section>
            </article>
          )}

          {/* =================================================================
              5. POLÍTICA DE ENVÍOS Y ENTREGAS
             ================================================================= */}
          {currentSlug === 'envios' && (
            <article className="space-y-6">
              <div className="border-b border-beige pb-4">
                <span className="text-xs font-bold uppercase tracking-widest text-rose-deep flex items-center gap-1.5">
                  <Truck className="w-4 h-4" />
                  Despachos y Entregas en Colombia
                </span>
                <h2 className="font-serif text-3xl font-bold text-coffee mt-1">
                  Política de Envíos y Entregas
                </h2>
              </div>

              <div className="bg-rose-pastel/40 border border-rose-accent p-5 rounded-2xl space-y-1.5">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  Tiempo Estimado de Entrega
                </h3>
                <p className="text-coffee font-semibold">
                  Entre {settings.shipping.estimatedDaysMin} y {settings.shipping.estimatedDaysMax} días calendario contados a partir de la confirmación oficial del pedido.
                </p>
                <p className="text-xs text-coffee-light">
                  Este es un tiempo estimado de referencia que puede variar según la ciudad o municipio de destino, la operación logística de la transportadora, la disponibilidad del producto o situaciones externas de fuerza mayor. El plazo exacto puede confirmarse con la vendedora antes del despacho.
                </p>
              </div>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  1. Cobertura de Entregas y Costos de Envío
                </h3>
                <p className="text-coffee-light">
                  <strong>Cobertura:</strong> {settings.shipping.coverageZonesText}
                </p>
                <p className="text-coffee-light">
                  <strong>Restricciones y contraentrega:</strong> {settings.shipping.restrictionsText}
                </p>
                <p className="text-coffee-light">
                  <strong>Costos de envío:</strong>{' '}
                  {settings.shipping.baseShippingCost > 0
                    ? `Tarifa base configurada: $${settings.shipping.baseShippingCost.toLocaleString('es-CO')} COP. `
                    : ''}
                  {settings.shipping.shippingCostNote}
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  2. Confirmación, Preparación y Despacho
                </h3>
                <ul className="list-disc pl-5 space-y-1.5 text-coffee-light">
                  <li>
                    <strong>Confirmación del pedido:</strong> El alistamiento inicia únicamente cuando el pedido ha sido confirmado (en pago contraentrega, tras validar cobertura con el cliente; en transferencia bancaria, tras verificar el abono efectivo del comprobante).
                  </li>
                  <li>
                    <strong>Preparación y despacho:</strong> Los productos se embalan cuidadosamente en su empaque original sellado para protegerlos durante el transporte. Una vez despachado, se comparte el estado actualizado y, cuando aplique, el número de guía de la transportadora aliada.
                  </li>
                </ul>
              </section>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  3. Responsabilidad sobre la Entrega y Problemas con Transportadoras
                </h3>
                <p className="text-coffee-light">
                  Acompañamos el envío hasta su entrega efectiva en la dirección registrada. Si se presenta retraso injustificado, extravío o avería durante el transporte, gestionaremos directamente la reclamación ante la transportadora y brindaremos una solución oportuna al consumidor (reenvío o devolución del dinero) sin trasladarle la carga de la pérdida logística.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  4. Direcciones Incorrectas y Pedidos No Recibidos
                </h3>
                <ul className="list-disc pl-5 space-y-1.5 text-coffee-light">
                  <li>
                    <strong>Direcciones incorrectas o incompletas:</strong> Es responsabilidad del comprador verificar que el departamento, ciudad, barrio, nomenclatura, torre/apartamento y teléfono sean exactos. Si detectas un error antes del despacho, infórmanos de inmediato por WhatsApp para corregirlo. Si el paquete es devuelto por dirección errónea o incompleta suministrada por el cliente, coordinaremos un nuevo envío informando previamente si la transportadora genera un nuevo flete.
                  </li>
                  <li>
                    <strong>Pedidos no recibidos:</strong> Si la transportadora realiza los intentos de entrega y no encuentra a nadie en el domicilio, te contactaremos por WhatsApp para coordinar reprogramación o recogida según las opciones de la transportadora.
                  </li>
                </ul>
              </section>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  5. Seguimiento del Pedido
                </h3>
                <p className="text-coffee-light">
                  Puedes consultar el estado actualizado de tu compra en cualquier momento desde la página de{' '}
                  <Link to="/seguimiento" className="text-rose-deep font-bold underline">
                    Seguimiento de Pedido
                  </Link>{' '}
                  ingresando tu número de pedido y el teléfono registrado, o consultando directamente por WhatsApp al <strong>+{settings.whatsappNumber}</strong>.
                </p>
              </section>
            </article>
          )}

          {/* =================================================================
              6. POLÍTICA DE PROMOCIONES Y DESCUENTOS
             ================================================================= */}
          {currentSlug === 'promociones' && (
            <article className="space-y-6">
              <div className="border-b border-beige pb-4">
                <span className="text-xs font-bold uppercase tracking-widest text-rose-deep flex items-center gap-1.5">
                  <Tag className="w-4 h-4" />
                  Transparencia Comercial y Ofertas de Ciclo
                </span>
                <h2 className="font-serif text-3xl font-bold text-coffee mt-1">
                  Política de Promociones y Descuentos
                </h2>
              </div>

              <p className="text-coffee-light">
                Todas las ofertas, descuentos, combos y kits publicados en <strong>{settings.storeName}</strong> cumplen con el principio de información veraz, suficiente y comprobable establecido en el Estatuto del Consumidor colombiano (Ley 1480 de 2011). No publicamos descuentos ficticios ni precios inflados.
              </p>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  1. Vigencia de Promociones y Disponibilidad de Unidades
                </h3>
                <ul className="list-disc pl-5 space-y-1.5 text-coffee-light">
                  <li>Las promociones corresponden a las campañas vigentes de cada ciclo comercial de catálogo y rigen durante su vigencia informada o <strong>hasta agotar las unidades disponibles</strong> en inventario (lo que ocurra primero).</li>
                  <li>Cada producto muestra de forma visible su disponibilidad y stock actualizado antes de agregarlo al carrito.</li>
                  <li>Una vez confirmada una compra, el precio y las condiciones promocionales vigentes al momento de la confirmación se respetan íntegramente.</li>
                </ul>
              </section>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  2. Descuentos Porcentuales
                </h3>
                <p className="text-coffee-light">
                  Cuando un producto cuenta con descuento porcentual (por ejemplo, 20%, 30%, 35%, 40%, 45% o 50% OFF), la tienda muestra el <strong>precio regular de catálogo tachado</strong> y el <strong>precio promocional final</strong> en Pesos Colombianos (COP). El porcentaje de descuento se calcula matemáticamente de forma automática a partir de ambos valores reales.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  3. Combos, Kits y Ediciones Especiales
                </h3>
                <ul className="list-disc pl-5 space-y-1.5 text-coffee-light">
                  <li>Cada combo, dúo o kit promocional detalla expresamente en su título, contenido y descripción los productos exactos, presentaciones (ml/g) y cantidades incluidas.</li>
                  <li>Los productos que hacen parte de un kit o combo promocional se comercializan conjuntamente bajo la referencia del paquete y no son intercambiables por referencias ajenas a la oferta, salvo que la ficha del producto indique variantes disponibles (por ejemplo, rango de edad o tono).</li>
                  <li>Las etiquetas como <strong>&ldquo;PRECIO ESPECIAL - EDICIÓN LIMITADA&rdquo;</strong> aplican a lanzamientos o presentaciones de temporada con precio especial de catálogo sin precio regular previo comparable.</li>
                </ul>
              </section>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  4. Condiciones de Promociones 2x1 (Cuando Apliquen)
                </h3>
                <p className="text-coffee-light">
                  En los ciclos en que se publiquen promociones tipo <strong>2x1</strong> (lleva 2, paga 1), cada publicación especificará con claridad:
                </p>
                <ul className="list-disc pl-5 space-y-1.5 text-coffee-light">
                  <li>Si al agregar 1 unidad de la publicación al carrito el comprador recibe exactamente 2 unidades físicas por el precio publicado, o si requiere seleccionar 2 referencias elegibles.</li>
                  <li>Las referencias, presentaciones o tonos participantes, el límite de unidades disponibles y cualquier condición particular de la oferta.</li>
                </ul>
              </section>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  5. Acumulación y Condiciones Especiales
                </h3>
                <p className="text-coffee-light">
                  Salvo que se indique expresamente lo contrario en una oferta específica, los descuentos promocionales no son acumulables entre sí ni canjeables por dinero en efectivo. Si tienes dudas sobre alguna condición promocional antes de comprar, puedes consultarnos directamente por WhatsApp al <strong>+{settings.whatsappNumber}</strong>.
                </p>
              </section>
            </article>
          )}

          {/* =================================================================
              7. INFORMACIÓN DEL VENDEDOR Y ACLARACIÓN DE MARCA
             ================================================================= */}
          {currentSlug === 'informacion-vendedor' && (
            <article className="space-y-6">
              <div className="border-b border-beige pb-4">
                <span className="text-xs font-bold uppercase tracking-widest text-rose-deep flex items-center gap-1.5">
                  <Store className="w-4 h-4" />
                  Identificación Transparente del Comerciante
                </span>
                <h2 className="font-serif text-3xl font-bold text-coffee mt-1">
                  Información del Vendedor
                </h2>
              </div>

              <p className="text-coffee-light">
                En cumplimiento de los deberes de información en comercio electrónico establecidos en el artículo 50 de la Ley 1480 de 2011, ponemos a disposición de todos los visitantes y compradores la identificación del responsable de <strong>{settings.storeName}</strong>:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="bg-cream p-4 rounded-2xl border border-beige-dark space-y-1">
                  <span className="text-[10px] uppercase tracking-wider text-coffee-light block">
                    Titular y responsable del establecimiento
                  </span>
                  <strong className="text-coffee text-sm block">{legal.responsibleName}</strong>
                  <span className="text-[11px] text-coffee-light block">
                    Persona natural · Consultora y vendedora independiente de productos Natura (no constituida como sociedad comercial)
                  </span>
                </div>

                <div className="bg-cream p-4 rounded-2xl border border-beige-dark space-y-1">
                  <span className="text-[10px] uppercase tracking-wider text-coffee-light block">
                    Naturaleza jurídica y privacidad
                  </span>
                  <strong className="text-coffee text-sm block">
                    {hasPublicDocument ? legal.nitOrDocument : 'Persona natural en Colombia'}
                  </strong>
                  {!hasPublicDocument && (
                    <span className="text-[11px] text-coffee-light block">
                      Por seguridad y protección de datos personales, el documento de identidad no se exhibe públicamente y puede verificarse ante requerimientos legales o de titulares por canales oficiales.
                    </span>
                  )}
                </div>

                <div className="bg-cream p-4 rounded-2xl border border-beige-dark space-y-1">
                  <span className="text-[10px] uppercase tracking-wider text-coffee-light block">
                    Correo electrónico de atención, PQRS y Habeas Data
                  </span>
                  <a
                    href={`mailto:${legal.contactEmail}`}
                    className="text-rose-deep hover:text-coffee text-sm font-bold underline block break-all"
                  >
                    {legal.contactEmail}
                  </a>
                </div>

                <div className="bg-cream p-4 rounded-2xl border border-beige-dark space-y-1">
                  <span className="text-[10px] uppercase tracking-wider text-coffee-light block">
                    Teléfono y WhatsApp de contacto
                  </span>
                  <strong className="text-coffee text-sm block">{legal.contactPhone}</strong>
                  <span className="text-[11px] text-coffee-light block">
                    Canal oficial de pedidos, asesoría y atención al consumidor
                  </span>
                </div>

                <div className="bg-cream p-4 rounded-2xl border border-beige-dark space-y-1 sm:col-span-2">
                  <span className="text-[10px] uppercase tracking-wider text-coffee-light block">
                    Ámbito de operación y canal de notificaciones
                  </span>
                  <strong className="text-coffee text-sm block">
                    {publicLocationText}
                  </strong>
                </div>

                <div className="bg-cream p-4 rounded-2xl border border-beige-dark space-y-1 sm:col-span-2">
                  <span className="text-[10px] uppercase tracking-wider text-coffee-light block">
                    Horario y canales de atención al cliente
                  </span>
                  <strong className="text-coffee text-sm block">{settings.businessHours}</strong>
                  <span className="text-[11px] text-coffee-light block">
                    Atención personalizada para asesoría de productos, seguimiento de pedidos, cambios, devoluciones, garantías, reclamos y solicitudes de Habeas Data.
                  </span>
                </div>
              </div>

              <section className="bg-rose-pastel/35 border border-rose-accent/60 rounded-2xl p-5 space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  Aclaración sobre el Uso de la Marca Natura
                </h3>
                <p className="text-coffee font-medium leading-relaxed">
                  &ldquo;{NATURA_INDEPENDENT_DECLARATION}&rdquo;
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  Autoridad de Protección al Consumidor en Colombia
                </h3>
                <p className="text-coffee-light">
                  {legal.superintendenceNote} Puedes consultar tus derechos o presentar reclamaciones ante la autoridad competente en el portal oficial de la{' '}
                  <a
                    href={SIC_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-rose-deep font-bold underline inline-flex items-center gap-1"
                  >
                    Superintendencia de Industria y Comercio (https://www.sic.gov.co/)
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  .
                </p>
              </section>
            </article>
          )}

          {/* =================================================================
              8. POLÍTICA DE PAGOS (COMPATIBILIDAD)
             ================================================================= */}
          {currentSlug === 'pagos' && (
            <article className="space-y-6">
              <div className="border-b border-beige pb-4">
                <span className="text-xs font-bold uppercase tracking-widest text-rose-deep flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4" />
                  Transparencia Financiera en COP
                </span>
                <h2 className="font-serif text-3xl font-bold text-coffee mt-1">
                  Política de Medios de Pago y Verificación
                </h2>
              </div>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  1. Pago Contraentrega
                </h3>
                <p className="text-coffee-light">
                  Permite realizar el pedido en la tienda virtual y pagar al recibir el paquete en la dirección indicada, sujeto a disponibilidad de cobertura de recaudo contraentrega en tu municipio y barrio. El pedido inicia en estado <strong>&ldquo;Pendiente de confirmación&rdquo;</strong> hasta que la vendedora valida cobertura y confirma el despacho vía WhatsApp.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  2. Transferencia Bancaria
                </h3>
                <p className="text-coffee-light">
                  El comprador realiza la transferencia únicamente a la cuenta informada por la vendedora en el checkout o a través de su canal oficial de WhatsApp. Ninguna transferencia se aprueba automáticamente: el pedido permanece en estado <strong>&ldquo;Pendiente de pago&rdquo;</strong> hasta recibir el comprobante y verificar el abono efectivo en la cuenta.
                </p>
              </section>
            </article>
          )}

          {/* =================================================================
              9. POLÍTICA DE COOKIES Y ALMACENAMIENTO LOCAL (COMPATIBILIDAD)
             ================================================================= */}
          {currentSlug === 'cookies' && (
            <article className="space-y-6">
              <div className="border-b border-beige pb-4">
                <span className="text-xs font-bold uppercase tracking-widest text-rose-deep flex items-center gap-1.5">
                  <Cookie className="w-4 h-4" />
                  Transparencia Técnica
                </span>
                <h2 className="font-serif text-3xl font-bold text-coffee mt-1">
                  Política de Almacenamiento Local y Cookies
                </h2>
              </div>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  1. Almacenamiento Técnico Esencial
                </h3>
                <p className="text-coffee-light">
                  Esta tienda utiliza exclusivamente almacenamiento local del navegador (<code>localStorage</code> y <code>sessionStorage</code>) para conservar tu carrito de compras mientras navegas y mantener la sesión privada del panel administrativo.
                </p>
                <p className="text-coffee-light">
                  Actualmente <strong>no utilizamos</strong> cookies publicitarias de terceros, píxeles de rastreo ni analítica externa. Puedes borrar los datos locales en cualquier momento desde la configuración de tu navegador o vaciar tu carrito directamente desde la tienda.
                </p>
              </section>
            </article>
          )}

          {/* Universal Bottom Consumer Protection & Navigation Footer inside Policy Page */}
          <div className="pt-6 border-t border-beige flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-2.5 text-xs text-coffee-light">
              <CheckCircle2 className="w-4 h-4 text-sage-dark shrink-0 mt-0.5" />
              <span>
                Autoridad de protección al consumidor en Colombia:{' '}
                <a
                  href={SIC_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-rose-deep font-bold underline"
                >
                  Superintendencia de Industria y Comercio (www.sic.gov.co)
                </a>
              </span>
            </div>
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-1.5 bg-coffee hover:bg-coffee-dark text-cream text-xs font-semibold px-5 py-2.5 rounded-full transition-colors shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Volver a la tienda
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};
