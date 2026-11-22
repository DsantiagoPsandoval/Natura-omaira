/**
 * Security, Sanitization, Price Calculation & Colombian Market Validation Utilities
 */

/**
 * Formats a number in Colombian Pesos (COP) with standard local formatting ($ 89.900)
 */
export function formatCOP(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? Math.round(amount) : 0;
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(safeAmount);
}

/**
 * Calculates the real discount percentage strictly from regularPrice and promoPrice.
 * Returns 0 if no valid promoPrice exists or if promoPrice >= regularPrice.
 */
export function calculateDiscountPercent(regularPrice: number, promoPrice: number | null): number {
  if (!promoPrice || promoPrice <= 0 || regularPrice <= 0 || promoPrice >= regularPrice) {
    return 0;
  }
  return Math.round(((regularPrice - promoPrice) / regularPrice) * 100);
}

/**
 * Checks if a product promotion is currently active based on promoPrice and promoValidUntil
 */
export function isPromoActive(
  regularPrice: number,
  promoPrice: number | null,
  promoValidUntil?: string
): boolean {
  if (!promoPrice || promoPrice <= 0 || promoPrice >= regularPrice) {
    return false;
  }
  if (promoValidUntil) {
    const expiry = new Date(promoValidUntil);
    if (!Number.isNaN(expiry.getTime()) && expiry.getTime() < Date.now()) {
      return false;
    }
  }
  return true;
}

/**
 * Gets the authoritative effective unit price of a product
 */
export function getEffectiveUnitPrice(
  regularPrice: number,
  promoPrice: number | null,
  promoValidUntil?: string
): number {
  if (isPromoActive(regularPrice, promoPrice, promoValidUntil) && promoPrice !== null) {
    return promoPrice;
  }
  return regularPrice;
}

/**
 * Sanitizes plain text input to prevent XSS / HTML tag injection
 */
export function sanitizeText(input: string, maxLength = 500): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(/[<>]/g, '') // Strip angle brackets to prevent tag injection
    .replace(/javascript:/gi, '')
    .replace(/on\w+=/gi, '')
    .trim()
    .slice(0, maxLength);
}

/**
 * Normalizes phone number for comparisons (keeps digits only, strips leading +57 if 12 digits)
 */
export function normalizeColombianPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('57') && digits.length === 12) {
    return digits.slice(2);
  }
  return digits;
}

/**
 * Validates a Colombian mobile or landline phone number
 */
export function isValidColombianPhone(phone: string): boolean {
  const normalized = normalizeColombianPhone(phone);
  return /^3\d{9}$/.test(normalized) || /^60\d{8}$/.test(normalized);
}

/**
 * Validates email format
 */
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

/**
 * Generates a unique, human-readable Order ID e.g. NAT-2611-4829
 */
export function generateUniqueOrderId(): string {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const randomPart = Math.floor(1000 + Math.random() * 9000);
  return `NAT-${yy}${mm}${dd}-${randomPart}`;
}

/**
 * Simple client-side rate limiter for sensitive actions (order creation, tracking lookup, login)
 */
const rateLimitBuckets: Record<string, number[]> = {};

export function checkRateLimit(actionKey: string, maxAttempts: number, windowMs: number): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  const now = Date.now();
  const history = (rateLimitBuckets[actionKey] || []).filter((ts) => now - ts < windowMs);
  if (history.length >= maxAttempts) {
    const oldest = history[0];
    const retryAfterSeconds = Math.ceil((windowMs - (now - oldest)) / 1000);
    return { allowed: false, retryAfterSeconds };
  }
  history.push(now);
  rateLimitBuckets[actionKey] = history;
  return { allowed: true, retryAfterSeconds: 0 };
}
