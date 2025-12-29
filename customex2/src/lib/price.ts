/**
 * All prices are in cents (integers) per constitution
 * Never use floating point math for money
 */

export interface SelectedField {
  fieldName: string;
  priceModifier: number;
}

/**
 * Calculate total price for a single item
 * @param basePrice - Base price in cents
 * @param selectedFields - Array of selected fields with price modifiers
 * @param quantity - Quantity of items
 * @returns Total price in cents
 */
export function calculateItemPrice(
  basePrice: number,
  selectedFields: SelectedField[],
  quantity: number
): number {
  const modifiersTotal = selectedFields.reduce(
    (sum, field) => sum + field.priceModifier,
    0
  );

  return (basePrice + modifiersTotal) * quantity;
}

/**
 * Format price from cents to display string
 * @param cents - Price in cents
 * @param locale - Locale for formatting (default: "en-US")
 * @returns Formatted price string (e.g., "$12.99")
 */
export function formatPrice(cents: number, locale: string = "en-US"): string {
  const dollars = cents / 100;
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "USD",
  }).format(dollars);
}

/**
 * Parse price input to cents
 * @param input - Price input string (e.g., "12.99" or "1299")
 * @returns Price in cents
 */
export function parsePriceToCents(input: string): number {
  // Remove currency symbols and spaces
  const cleaned = input.replace(/[$,\s]/g, "");

  // If it looks like cents (no decimal), return as is
  if (!cleaned.includes(".")) {
    return Math.round(parseFloat(cleaned));
  }

  // Otherwise, parse as dollars and convert to cents
  return Math.round(parseFloat(cleaned) * 100);
}

/**
 * Calculate subtotal from array of item totals
 * @param items - Array of items with itemTotal property
 * @returns Subtotal in cents
 */
export function calculateSubtotal(items: { itemTotal: number }[]): number {
  return items.reduce((sum, item) => sum + item.itemTotal, 0);
}

/**
 * Calculate order total
 * @param subtotal - Subtotal in cents
 * @param taxAmount - Tax amount in cents
 * @param discountAmount - Discount amount in cents
 * @returns Total in cents
 */
export function calculateTotal(
  subtotal: number,
  taxAmount: number,
  discountAmount: number
): number {
  return subtotal + taxAmount - discountAmount;
}
