import { Order, StoreSettings } from '../types';
import { formatCOP } from '../utils/securityAndFormat';

/**
 * Generates the official formatted WhatsApp message for an order
 * and builds a properly encoded https://wa.me/ URL using encodeURIComponent.
 */
export function buildOrderWhatsAppMessage(order: Order, settings: StoreSettings): string {
  const paymentMethodLabel =
    order.paymentMethod === 'contraentrega'
      ? 'Pago contraentrega (sujeto a confirmación de cobertura)'
      : 'Transferencia bancaria (pendiente de envío y verificación de comprobante)';

  const productsLines = order.items
    .map(
      (item) =>
        `- ${item.name} (${item.reference}) x ${item.quantity} = ${formatCOP(item.subtotal)}`
    )
    .join('\n');

  const shippingLabel =
    order.shippingCost > 0
      ? formatCOP(order.shippingCost)
      : settings.shipping.freeShippingThreshold &&
        order.subtotalFinal >= settings.shipping.freeShippingThreshold
      ? 'Gratis'
      : 'Por confirmar según ciudad de destino';

  let paymentInstructions = '';
  if (order.paymentMethod === 'transferencia') {
    if (settings.bankAccount.isConfigured) {
      paymentInstructions = `\nINSTRUCCIONES DE PAGO POR TRANSFERENCIA:\nBanco: ${settings.bankAccount.bankName}\nTipo de cuenta: ${settings.bankAccount.accountType}\nNúmero: ${settings.bankAccount.accountNumber}\nTitular: ${settings.bankAccount.holderName}${
        settings.bankAccount.paymentKey ? `\nLlave / ID: ${settings.bankAccount.paymentKey}` : ''
      }\nEnviaré mi comprobante por este medio para la verificación del pago.`;
    } else {
      paymentInstructions =
        '\nINSTRUCCIONES DE PAGO:\nQuedo atento(a) a los datos de transferencia para realizar el pago y enviar el comprobante.';
    }
  } else {
    paymentInstructions =
      '\nCONDICIÓN CONTRAENTREGA:\nEntiendo que el pedido se despacha una vez la asesora valide y confirme el pedido para mi dirección.';
  }

  const apartmentInfo = order.customer.apartmentOrInterior
    ? ` (${order.customer.apartmentOrInterior})`
    : '';
  const notesInfo = order.customer.additionalNotes
    ? `\nIndicaciones: ${order.customer.additionalNotes}`
    : '';

  return `¡Hola! Quiero realizar un pedido en ${settings.storeName}.

NÚMERO DE PEDIDO: #${order.id}

DATOS DEL CLIENTE:
Nombre: ${order.customer.fullName}${
    order.customer.documentNumber ? `\nDocumento: ${order.customer.documentNumber}` : ''
  }
Teléfono: ${order.customer.phone}
Correo: ${order.customer.email}

DIRECCIÓN DE ENTREGA:
Departamento: ${order.customer.department}
Ciudad: ${order.customer.city}
Barrio: ${order.customer.neighborhood}
Dirección: ${order.customer.address}${apartmentInfo}${notesInfo}

PRODUCTOS:
${productsLines}

RESUMEN:
Subtotal: ${formatCOP(order.subtotalFinal)}${
    order.totalDiscount > 0 ? `\nAhorro aplicado: -${formatCOP(order.totalDiscount)}` : ''
  }
Envío: ${shippingLabel}
Total: ${formatCOP(order.total)}

MÉTODO DE PAGO:
${paymentMethodLabel}

TIEMPO ESTIMADO DE ENTREGA:
${settings.shipping.estimatedDaysMin} a ${settings.shipping.estimatedDaysMax} días calendario desde la confirmación del pedido.
${paymentInstructions}

¡Quedo pendiente de la confirmación de mi compra!`;
}

export function buildWhatsAppUrl(phoneNumber: string, message: string): string {
  const cleanPhone = phoneNumber.replace(/\D/g, '') || '573000000000';
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
}

export function buildPaymentReceiptWhatsAppUrl(order: Order, settings: StoreSettings): string {
  const message = `¡Hola! Adjunto el comprobante de transferencia bancaria para mi pedido en ${settings.storeName}.

NÚMERO DE PEDIDO: #${order.id}
Titular del pedido: ${order.customer.fullName}
Teléfono: ${order.customer.phone}
Valor total: ${formatCOP(order.total)}

Quedo atento(a) a la verificación del pago y confirmación de mi pedido. ¡Gracias!`;

  return buildWhatsAppUrl(settings.whatsappNumber, message);
}
