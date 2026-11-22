import React from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  FileText,
  ShieldCheck,
  Truck,
  CreditCard,
  RotateCcw,
  Cookie,
  ArrowLeft,
  AlertTriangle,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

export type LegalPolicySlug =
  | 'privacidad'
  | 'terminos'
  | 'envios'
  | 'cambios-y-garantias'
  | 'pagos'
  | 'cookies';

const POLICY_NAV: { slug: LegalPolicySlug; title: string; short: string }[] = [
  {
    slug: 'privacidad',
    title: 'Política de Privacidad y Tratamiento de Datos Personales',
    short: 'Privacidad y Datos (Ley 1581)',
  },
  {
    slug: 'terminos',
    title: 'Términos y Condiciones de Uso y Compra',
    short: 'Términos y Condiciones (Ley 1480)',
  },
  {
    slug: 'envios',
    title: 'Política de Envíos y Entregas en Colombia',
    short: 'Envíos y Entregas (5 a 9 días)',
  },
  {
    slug: 'cambios-y-garantias',
    title: 'Política de Cambios, Devoluciones y Garantías',
    short: 'Cambios, Retracto y Garantías',
  },
  {
    slug: 'pagos',
    title: 'Política de Métodos de Pago y Verificación',
    short: 'Política de Pagos',
  },
  {
    slug: 'cookies',
    title: 'Política de Cookies y Almacenamiento Local',
    short: 'Política de Cookies',
  },
];

export const LegalPolicyPage: React.FC = () => {
  const { policySlug } = useParams<{ policySlug: string }>();
  const { settings } = useStore();

  const currentSlug: LegalPolicySlug = POLICY_NAV.some((p) => p.slug === policySlug)
    ? (policySlug as LegalPolicySlug)
    : 'privacidad';

  const legal = settings.legal;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <div>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-coffee-light hover:text-coffee mb-3"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver a la tienda
        </Link>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-coffee">
          Marco Legal, Privacidad y Políticas al Consumidor en Colombia
        </h1>
        <p className="text-xs sm:text-sm text-coffee-light mt-1">
          Páginas independientes elaboradas conforme a la legislación colombiana vigente (Ley 1581 de 2012, Decreto 1074 de 2015 y Ley 1480 de 2011 - Estatuto del Consumidor).
        </p>
      </div>

      {/* Warning Banner if Responsible Legal Entity is not yet personalized */}
      {!legal.isConfigured && (
        <div className="bg-amber-50 border border-amber-300 text-amber-950 rounded-2xl p-4 flex items-start gap-3 text-xs">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <strong className="block">
              Aviso importante de personalización previa al despliegue público:
            </strong>
            <span>
              Los datos de identificación del responsable del tratamiento y del vendedor (nombre legal, C.C./NIT, correo oficial y domicilio físico) son campos configurables desde el{' '}
              <Link to="/admin" className="underline font-bold">
                Panel Administrativo &gt; Configuración Legal
              </Link>{' '}
              para no utilizar datos inventados. Deben completarse con la información real de la asesora antes de publicar en producción.
            </span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sidebar Navigation between the 6 Independent Policies */}
        <aside className="lg:col-span-4 bg-white rounded-3xl p-5 border border-beige-dark shadow-card space-y-2 lg:sticky lg:top-28">
          <span className="text-[11px] font-bold uppercase tracking-widest text-rose-deep px-3 block mb-2">
            Documentos Legales Independientes
          </span>
          {POLICY_NAV.map((item) => {
            const active = item.slug === currentSlug;
            return (
              <Link
                key={item.slug}
                to={`/politicas/${item.slug}`}
                className={`block px-4 py-3 rounded-2xl text-xs font-semibold transition-all ${
                  active
                    ? 'bg-coffee text-cream shadow-sm'
                    : 'text-coffee hover:bg-cream'
                }`}
              >
                {item.short}
              </Link>
            );
          })}
        </aside>

        {/* Policy Document Body */}
        <main className="lg:col-span-8 bg-white rounded-3xl p-6 sm:p-10 border border-beige-dark shadow-soft space-y-6 text-xs sm:text-sm text-coffee leading-relaxed">
          {/* =================================================================
              A. POLÍTICA DE PRIVACIDAD Y TRATAMIENTO DE DATOS PERSONALES
             ================================================================= */}
          {currentSlug === 'privacidad' && (
            <article className="space-y-5">
              <div className="border-b border-beige pb-4">
                <span className="text-xs font-bold uppercase tracking-widest text-rose-deep flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  Ley 1581 de 2012 y Decreto 1074 de 2015
                </span>
                <h2 className="font-serif text-3xl font-bold text-coffee mt-1">
                  Política de Privacidad y Tratamiento de Datos Personales
                </h2>
              </div>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  1. Identificación del Responsable del Tratamiento
                </h3>
                <p className="text-coffee-light">
                  En cumplimiento de la Ley Estatutaria 1581 de 2012 y del Decreto Único Reglamentario 1074 de 2015 de la República de Colombia, se informa a los titulares de datos personales los datos del Responsable del Tratamiento (configurables desde el panel administrativo):
                </p>
                <div className="bg-cream p-4 rounded-2xl border border-beige-dark space-y-1 text-xs">
                  <p>
                    <strong>Responsable / Nombre Comercial:</strong> {legal.responsibleName} ({settings.storeName})
                  </p>
                  <p>
                    <strong>Identificación (C.C. / NIT):</strong> {legal.nitOrDocument}
                  </p>
                  <p>
                    <strong>Domicilio y Ciudad:</strong> {legal.physicalAddress}, {legal.physicalCityAndDepartment}
                  </p>
                  <p>
                    <strong>Correo electrónico para ejercicio de Habeas Data:</strong> {legal.contactEmail}
                  </p>
                  <p>
                    <strong>Teléfono / WhatsApp de contacto:</strong> {legal.contactPhone} (+{settings.whatsappNumber})
                  </p>
                </div>
              </section>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  2. Datos Personales que se Recopilan
                </h3>
                <p className="text-coffee-light">
                  Recopilamos exclusivamente los datos estrictamente necesarios para gestionar tus pedidos y consultas comerciales:
                </p>
                <ul className="list-disc pl-5 space-y-1 text-coffee-light">
                  <li>Nombre y apellidos completos.</li>
                  <li>Número de teléfono celular o fijo de contacto.</li>
                  <li>Dirección de correo electrónico.</li>
                  <li>Departamento, ciudad o municipio, barrio, dirección física e indicaciones de entrega.</li>
                  <li>Número de documento de identidad únicamente de forma opcional cuando sea requerido por la empresa transportadora para la guía de despacho o para facturación.</li>
                  <li>
                    <strong>Importante:</strong> No solicitamos ni almacenamos contraseñas bancarias, números de tarjetas de crédito, códigos CVV ni información financiera sensible.
                  </li>
                </ul>
              </section>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  3. Finalidades del Tratamiento
                </h3>
                <ul className="list-disc pl-5 space-y-1 text-coffee-light">
                  <li>
                    <strong>Finalidades principales (necesarias para la compra):</strong> Procesar, validar, confirmar, alistar y despachar los pedidos realizados en la tienda; coordinar el pago contraentrega o verificar comprobantes de transferencia bancaria; brindar seguimiento del estado del pedido y atender garantías o PQRS.
                  </li>
                  <li>
                    <strong>Finalidades comerciales o publicitarias (opcionales y separadas):</strong> Únicamente cuando el titular marque de manera voluntaria e independiente la casilla opcional de publicidad en el checkout, enviar información sobre promociones de ciclo, nuevos lanzamientos y asesoría de belleza. Esta autorización nunca condiciona la realización de la compra.
                  </li>
                </ul>
              </section>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  4. Almacenamiento, Seguridad y Con Quién se Comparten
                </h3>
                <p className="text-coffee-light">
                  Los datos se almacenan bajo controles de acceso restringido al administrador de la tienda y políticas de seguridad a nivel de fila (Row Level Security). No vendemos, alquilamos ni comercializamos bases de datos personales con terceros. Los datos de dirección y teléfono se comparten exclusivamente con la empresa transportadora encargada de entregar el pedido en tu domicilio.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  5. Derechos de los Titulares (Habeas Data)
                </h3>
                <p className="text-coffee-light">
                  De conformidad con el artículo 8 de la Ley 1581 de 2012, como titular de tus datos personales tienes derecho a:
                </p>
                <ul className="list-disc pl-5 space-y-1 text-coffee-light">
                  <li>Conocer, actualizar y rectificar tus datos personales frente al Responsable del Tratamiento.</li>
                  <li>Solicitar prueba de la autorización otorgada.</li>
                  <li>Ser informado respecto del uso que se le ha dado a tus datos personales.</li>
                  <li>Presentar ante la Superintendencia de Industria y Comercio (SIC) quejas por infracciones a lo dispuesto en la Ley 1581 de 2012.</li>
                  <li>Revocar la autorización y/o solicitar la supresión del dato cuando en el tratamiento no se respeten los principios, derechos y garantías constitucionales y legales, o cuando no exista un deber legal o contractual de permanecer en la base de datos.</li>
                  <li>Acceder en forma gratuita a tus datos personales que hayan sido objeto de tratamiento.</li>
                </ul>
              </section>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  6. Procedimiento para Consultas y Reclamos
                </h3>
                <p className="text-coffee-light">
                  Para ejercer tus derechos de conocer, actualizar, rectificar, suprimir tus datos o revocar tu autorización, envía tu solicitud escrita al correo <strong>{legal.contactEmail}</strong> o a nuestra línea de WhatsApp <strong>+{settings.whatsappNumber}</strong> indicando tu nombre completo, número de pedido o teléfono registrado y la descripción clara de tu petición. Las consultas serán atendidas en un término máximo de diez (10) días hábiles y los reclamos en un término máximo de quince (15) días hábiles conforme a los artículos 14 y 15 de la Ley 1581 de 2012.
                </p>
              </section>
            </article>
          )}

          {/* =================================================================
              B. TÉRMINOS Y CONDICIONES (LEY 1480 DE 2011)
             ================================================================= */}
          {currentSlug === 'terminos' && (
            <article className="space-y-5">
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
                  Esta tienda virtual es operada por <strong>{legal.responsibleName}</strong> ({settings.consultantTitle}), con identificación {legal.nitOrDocument} y canales oficiales de atención en {legal.contactEmail} y WhatsApp +{settings.whatsappNumber}.
                </p>
                <p className="bg-cream p-3.5 rounded-xl border border-beige-dark text-coffee font-medium text-xs">
                  Aclaración expresa: &ldquo;Esta es una tienda de venta independiente de productos Natura. No constituye la tienda oficial de Natura ni implica una afiliación corporativa, salvo autorización expresa&rdquo;.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  2. Descripción de Productos, Precios en COP y Disponibilidad
                </h3>
                <p className="text-coffee-light">
                  Todos los productos ofrecidos corresponden a artículos originales de cosmética, perfumería, higiene y cuidado personal en su empaque sellado. Todos los precios se expresan en <strong>Pesos Colombianos (COP)</strong>. La disponibilidad e inventario de cada referencia se informan en la tarjeta y ficha del producto y se validan en el servidor antes de registrar el pedido.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  3. Proceso de Compra y Confirmación del Pedido
                </h3>
                <ul className="list-disc pl-5 space-y-1 text-coffee-light">
                  <li>El cliente selecciona los productos en el catálogo, revisa el carrito y diligencia sus datos de entrega en el checkout.</li>
                  <li>El sistema genera un identificador único de pedido (ej. #NAT-XXXXXX) y prepara el mensaje completo para envío por WhatsApp.</li>
                  <li>
                    <strong>En Pago Contraentrega:</strong> La compra se considera confirmada cuando la asesora valida la cobertura logística de la dirección suministrada y confirma el pedido al comprador.
                  </li>
                  <li>
                    <strong>En Pago por Transferencia Bancaria:</strong> La compra se considera confirmada cuando el cliente envía el comprobante de transferencia y la administradora verifica efectivamente el ingreso de los fondos.
                  </li>
                </ul>
              </section>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  4. Derecho de Retracto y Reversión del Pago (Ley 1480 de 2011)
                </h3>
                <p className="text-coffee-light">
                  De acuerdo con el artículo 47 de la Ley 1480 de 2011, en las ventas a distancia el consumidor podrá ejercer el derecho de retracto dentro de los cinco (5) días hábiles siguientes a la entrega del producto, siempre que el producto no haya sido abierto, usado ni alterado en sus sellos higiénicos y de seguridad, tratándose de bienes de uso personal y cosmético. Asimismo, cuando aplique legalmente conforme al artículo 51 de la Ley 1480 de 2011, proceden los mecanismos de reversión del pago ante fraude, operación no solicitada o producto no recibido.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  5. Responsabilidades y Canales de Reclamación
                </h3>
                <p className="text-coffee-light">
                  El comprador es responsable de suministrar una dirección exacta y veraz para la recepción del pedido. Cualquier petición, queja, reclamo o solicitud de garantía se recibe directamente a través del WhatsApp +{settings.whatsappNumber} o del correo {legal.contactEmail}.
                </p>
              </section>
            </article>
          )}

          {/* =================================================================
              C. POLÍTICA DE ENVÍOS Y ENTREGAS
             ================================================================= */}
          {currentSlug === 'envios' && (
            <article className="space-y-5">
              <div className="border-b border-beige pb-4">
                <span className="text-xs font-bold uppercase tracking-widest text-rose-deep flex items-center gap-1.5">
                  <Truck className="w-4 h-4" />
                  Despachos a Nivel Nacional en Colombia
                </span>
                <h2 className="font-serif text-3xl font-bold text-coffee mt-1">
                  Política de Envíos y Entregas
                </h2>
              </div>

              <div className="bg-rose-pastel/40 border border-rose-accent p-5 rounded-2xl space-y-1">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  Tiempo Estimado de Entrega Oficial
                </h3>
                <p className="text-coffee font-semibold">
                  Entre {settings.shipping.estimatedDaysMin} y {settings.shipping.estimatedDaysMax} días calendario desde la confirmación de la compra.
                </p>
                <p className="text-xs text-coffee-light">
                  Este plazo es un tiempo estimado de entrega que puede variar por ubicación geográfica, operación de la empresa transportadora, disponibilidad del producto o circunstancias externas de orden público o climático.
                </p>
              </div>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  1. ¿Cuándo Inicia el Conteo del Plazo de Entrega?
                </h3>
                <p className="text-coffee-light">
                  El conteo de los {settings.shipping.estimatedDaysMin} a {settings.shipping.estimatedDaysMax} días calendario <strong>NO inicia cuando agregas productos al carrito</strong>, sino únicamente a partir del momento en que la compra queda confirmada:
                </p>
                <ul className="list-disc pl-5 space-y-1 text-coffee-light">
                  <li>
                    <strong>Pedidos Contraentrega:</strong> Cuando la asesora valida los datos de ubicación, acepta y confirma oficialmente el pedido con el cliente.
                  </li>
                  <li>
                    <strong>Pedidos por Transferencia Bancaria:</strong> Cuando la administradora recibe el comprobante, verifica el pago en la cuenta bancaria y confirma el pedido.
                  </li>
                </ul>
              </section>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  2. Zonas de Cobertura y Costos de Envío
                </h3>
                <p className="text-coffee-light">
                  {settings.shipping.coverageZonesText}
                </p>
                <p className="text-coffee-light">
                  {settings.shipping.restrictionsText}
                </p>
                <p className="text-coffee-light">
                  <strong>Costos de envío:</strong> {settings.shipping.shippingCostNote}
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  3. Responsabilidad Durante el Transporte, Retrasos o Daños
                </h3>
                <p className="text-coffee-light">
                  Cada despacho cuenta con guía de seguimiento de la transportadora aliada. En caso de retraso inusual, pérdida o avería del paquete durante el transporte, la asesora gestionará la novedad directamente ante la transportadora. Si al recibir el paquete observas el empaque exterior violado o con averías evidentes, déjalo registrado en la guía de entrega e infórmanos de inmediato por WhatsApp (+{settings.whatsappNumber}) dentro de las 24 horas siguientes a la recepción.
                </p>
              </section>
            </article>
          )}

          {/* =================================================================
              D. POLÍTICA DE CAMBIOS, DEVOLUCIONES Y GARANTÍAS
             ================================================================= */}
          {currentSlug === 'cambios-y-garantias' && (
            <article className="space-y-5">
              <div className="border-b border-beige pb-4">
                <span className="text-xs font-bold uppercase tracking-widest text-rose-deep flex items-center gap-1.5">
                  <RotateCcw className="w-4 h-4" />
                  Respaldo al Consumidor Colombiano
                </span>
                <h2 className="font-serif text-3xl font-bold text-coffee mt-1">
                  Política de Cambios, Devoluciones y Garantías
                </h2>
              </div>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  1. Garantía Legal por Defectos de Calidad o Productos Equivocados
                </h3>
                <p className="text-coffee-light">
                  Conforme a la Ley 1480 de 2011, todos nuestros productos cuentan con garantía de calidad e idoneidad. Si recibes un producto con defecto de fabricación (por ejemplo, válvula atomizadora defectuosa, envase roto de origen o referencia diferente a la solicitada), puedes reportarlo a través de nuestro WhatsApp +{settings.whatsappNumber} o al correo {legal.contactEmail} indicando tu número de pedido y adjuntando fotografías o video del producto recibido.
                </p>
                <p className="text-coffee-light">
                  Una vez validada la novedad de garantía legal, se procederá sin costo adicional de envío para el consumidor al cambio por un producto nuevo en perfecto estado o a la devolución del dinero, según corresponda legalmente.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  2. Derecho de Retracto y Condiciones para Productos Cosméticos
                </h3>
                <p className="text-coffee-light">
                  En compras por medios no tradicionales o a distancia, el consumidor puede ejercer el derecho de retracto dentro de los cinco (5) días hábiles siguientes a la entrega del bien (Art. 47, Ley 1480 de 2011). Por razones estrictas de higiene, salud pública y protección sanitaria aplicables a cosméticos, perfumes, maquillaje y productos de cuidado personal:
                </p>
                <ul className="list-disc pl-5 space-y-1 text-coffee-light">
                  <li>Para cambios voluntarios o ejercicio del retracto (distintos a defectos de garantía legal), el producto debe encontrarse completamente sellado en su celofán o sello original, sin haber sido abierto, destapado, atomizado ni usado.</li>
                  <li>Esta condición sanitaria no limita ni elimina tus derechos de garantía legal en caso de que un producto presente un defecto de calidad o idoneidad al abrirlo.</li>
                </ul>
              </section>
            </article>
          )}

          {/* =================================================================
              E. POLÍTICA DE PAGOS
             ================================================================= */}
          {currentSlug === 'pagos' && (
            <article className="space-y-5">
              <div className="border-b border-beige pb-4">
                <span className="text-xs font-bold uppercase tracking-widest text-rose-deep flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4" />
                  Transparencia Financiera en COP
                </span>
                <h2 className="font-serif text-3xl font-bold text-coffee mt-1">
                  Política de Pagos (Contraentrega y Transferencia)
                </h2>
              </div>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  1. Modalidad A: Pago Contraentrega
                </h3>
                <p className="text-coffee-light">
                  Permite realizar el pedido en la tienda virtual y pagar en efectivo al momento de recibir el paquete en la dirección indicada. Esta modalidad está sujeta a la cobertura de recaudo contraentrega de la transportadora en el municipio y barrio del comprador. Al registrar un pedido con esta opción, el estado inicial será <strong>&ldquo;Pendiente de confirmación&rdquo;</strong> hasta que la asesora valide la cobertura con el cliente vía WhatsApp.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  2. Modalidad B: Pago por Transferencia Bancaria
                </h3>
                <p className="text-coffee-light">
                  El cliente realiza la transferencia únicamente a la cuenta bancaria configurada por la administradora en el checkout.
                </p>
                <ul className="list-disc pl-5 space-y-1 text-coffee-light">
                  <li>
                    <strong>Verificación obligatoria:</strong> Ninguna transferencia se marca como pagada de forma automática. El pedido permanece en estado <strong>&ldquo;Pendiente de pago&rdquo;</strong> hasta que el cliente envíe su comprobante por WhatsApp (relacionándolo con su número de pedido) y la administradora verifique el abono efectivo en su cuenta.
                  </li>
                  <li>
                    Una vez verificado el pago, la administradora actualiza el estado a <strong>&ldquo;Pago verificado&rdquo;</strong> y <strong>&ldquo;Pedido confirmado&rdquo;</strong>, momento en el cual inicia el tiempo estimado de entrega de 5 a 9 días calendario.
                  </li>
                </ul>
              </section>
            </article>
          )}

          {/* =================================================================
              F. POLÍTICA DE COOKIES
             ================================================================= */}
          {currentSlug === 'cookies' && (
            <article className="space-y-5">
              <div className="border-b border-beige pb-4">
                <span className="text-xs font-bold uppercase tracking-widest text-rose-deep flex items-center gap-1.5">
                  <Cookie className="w-4 h-4" />
                  Transparencia Digital
                </span>
                <h2 className="font-serif text-3xl font-bold text-coffee mt-1">
                  Política de Cookies y Almacenamiento Local
                </h2>
              </div>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  1. Uso de Almacenamiento Técnico Esencial (localStorage)
                </h3>
                <p className="text-coffee-light">
                  Nuestra tienda virtual utiliza almacenamiento técnico local (<code>localStorage</code> y <code>sessionStorage</code>) estrictamente para:
                </p>
                <ul className="list-disc pl-5 space-y-1 text-coffee-light">
                  <li>Conservar temporalmente los identificadores y cantidades de los productos que agregas a tu carrito de compras para que no los pierdas al navegar entre páginas.</li>
                  <li>Mantener la sesión activa de la administradora cuando inicia sesión en el panel privado.</li>
                  <li>
                    <strong>Privacidad desde el diseño:</strong> No almacenamos datos bancarios sensibles, contraseñas ni instaladores de rastreo publicitario invasivo de terceros sin tu consentimiento expreso.
                  </li>
                </ul>
              </section>

              <section className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-coffee">
                  2. Control por Parte del Usuario
                </h3>
                <p className="text-coffee-light">
                  Puedes vaciar tu carrito en cualquier momento desde el botón &ldquo;Vaciar carrito&rdquo; o borrar los datos del sitio desde la configuración de tu navegador web sin ningún inconveniente.
                </p>
              </section>
            </article>
          )}
        </main>
      </div>
    </div>
  );
};
