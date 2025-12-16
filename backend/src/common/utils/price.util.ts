/**
 * Price utility functions
 * All prices are stored in cents in the database
 * All prices are returned in dollars to the user
 */

/**
 * Convert dollars to cents (for storage)
 * @param dollars - Price in dollars (e.g., 44.12)
 * @returns Price in cents (e.g., 4412)
 */
export function dollarsToCents(dollars: number): number {
  return Math.round(dollars * 100);
}

/**
 * Convert cents to dollars (for user response)
 * @param cents - Price in cents (e.g., 4412)
 * @returns Price in dollars (e.g., 44.12)
 */
export function centsToDollars(cents: number): number {
  return cents / 100;
}

/**
 * Format price for display
 * @param cents - Price in cents
 * @returns Formatted price string (e.g., "$44.12")
 */
export function formatPrice(cents: number): string {
  return `$${centsToDollars(cents).toFixed(2)}`;
}
