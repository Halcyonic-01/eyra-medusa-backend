import { medusaIntegrationTestRunner } from "@medusajs/test-utils"
import { ContainerRegistrationKeys, ProductStatus } from "@medusajs/framework/utils"
import { createProductsWorkflow } from "@medusajs/medusa/core-flows"
import { seedLaunchFixtures, type LaunchFixtures } from "./helpers/launch-fixtures"
import { ensureProductTypes } from "../../src/utils/product-types"
import { shipmentItemType } from "../../src/utils/product-type"

process.env.RAZORPAY_ID ??= "rzp_test_integration"
process.env.RAZORPAY_SECRET ??= "integration-secret"
process.env.RAZORPAY_WEBHOOK_SECRET ??= "integration-webhook"
process.env.RAZORPAY_ACCOUNT ??= "acc_integration"
process.env.STOREFRONT_REVALIDATE_URL = ""
process.env.STOREFRONT_REVALIDATE_SECRET = ""
process.env.ORDER_DISPATCH_ENABLED = "false"

jest.setTimeout(240000)

// The Earrings product type: created once by the setup, and the store API lists
// and filters earrings by it like any other type.

medusaIntegrationTestRunner({
  disableAutoTeardown: true,
  testSuite: ({ api, getContainer }) => {
    describe("product types", () => {
      let fx: LaunchFixtures

      const types = async () => {
        const query = getContainer().resolve(ContainerRegistrationKeys.QUERY)
        const { data } = await query.graph({ entity: "product_type", fields: ["id", "value"] })
        return data as { id: string; value: string }[]
      }

      beforeAll(async () => {
        fx = await seedLaunchFixtures(getContainer())
      })

      it("creates Earrings next to the existing types, and only once", async () => {
        const created = await ensureProductTypes(getContainer())
        expect(created).toContain("Earrings")
        expect(await ensureProductTypes(getContainer())).toEqual([])
        expect((await types()).filter((type) => type.value === "Earrings")).toHaveLength(1)
      })

      it("lists earrings by type on the store API", async () => {
        const all = await types()
        const earring = all.find((type) => type.value === "Earrings")!
        const ring = all.find((type) => shipmentItemType(type.value) === "ring")!
        const query = getContainer().resolve(ContainerRegistrationKeys.QUERY)
        const { data: profiles } = await query.graph({ entity: "shipping_profile", fields: ["id"] })

        await createProductsWorkflow(getContainer()).run({
          input: {
            products: [
              { title: "Crescent Hoop Earrings", handle: "crescent-hoop-earrings", type_id: earring.id },
              { title: "Celestial Band Ring", handle: "celestial-band-ring-type-test", type_id: ring.id },
            ].map((product) => ({
              ...product,
              status: ProductStatus.PUBLISHED,
              shipping_profile_id: profiles[0].id,
              sales_channels: [{ id: fx.salesChannelId }],
              options: [{ title: "Default", values: ["Default"] }],
              variants: [{ title: "Default", options: { Default: "Default" }, prices: [{ amount: 1500, currency_code: "inr" }] }],
            })),
          },
        })

        const headers = { "x-publishable-api-key": fx.publishableKey }
        const { data } = await api.get(`/store/products?type_id[]=${earring.id}&fields=handle,*type`, { headers })
        expect(data.products.map((p: any) => p.handle)).toEqual(["crescent-hoop-earrings"])
        expect(data.products[0].type.value).toBe("Earrings")
      })
    })
  },
})
