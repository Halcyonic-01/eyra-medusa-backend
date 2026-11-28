import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { createProductTypesWorkflow } from "@medusajs/medusa/core-flows"
import { shipmentItemType } from "./product-type"

/**
 * The product types the storefront groups its pages by, named as the
 * production admin names them. Each one has a collection page, a Type filter
 * entry and a parcel weight on the storefront (config/collections.ts there).
 */
export const STOREFRONT_PRODUCT_TYPES = ["Rings", "Pendants", "Bracelets", "Anklets", "Earrings"] as const

/** The types in `wanted` that no existing type already covers ("ring" covers "Rings"). */
export function missingProductTypes(existing: string[], wanted: readonly string[]): string[] {
  const have = new Set(existing.map((value) => shipmentItemType(value)))
  const missing: string[] = []
  for (const value of wanted) {
    const key = shipmentItemType(value)
    if (have.has(key)) continue
    have.add(key)
    missing.push(value)
  }
  return missing
}

/**
 * Creates the storefront product types the store does not have yet. Safe to
 * run more than once: it never renames, changes or deletes a type.
 */
export async function ensureProductTypes(
  container: MedusaContainer,
  wanted: readonly string[] = STOREFRONT_PRODUCT_TYPES
): Promise<string[]> {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)

  const { data } = await query.graph({ entity: "product_type", fields: ["id", "value"] })
  const missing = missingProductTypes(data.map((type) => type.value), wanted)
  if (!missing.length) {
    logger.info("Product types: nothing to create.")
    return []
  }

  await createProductTypesWorkflow(container).run({
    input: { product_types: missing.map((value) => ({ value })) },
  })
  logger.info(`Product types created: ${missing.join(", ")}.`)
  return missing
}
