import type { MedusaContainer } from "@medusajs/framework/types"
import { ensureProductTypes } from "../utils/product-types"

/**
 * Creates the product types the storefront shows as categories (Rings,
 * Pendants, Bracelets, Anklets, Earrings) when the store lacks them. Safe to
 * run more than once; it only creates what is missing.
 *
 *   npx medusa exec ./src/scripts/setup-product-types.ts
 */
export default async function setupProductTypesScript({ container }: { container: MedusaContainer }) {
  await ensureProductTypes(container)
}
