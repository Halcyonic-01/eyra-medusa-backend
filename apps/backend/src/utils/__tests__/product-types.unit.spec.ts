import { STOREFRONT_PRODUCT_TYPES, missingProductTypes } from "../product-types"

describe("missingProductTypes", () => {
  it("includes Earrings among the storefront types", () => {
    expect(STOREFRONT_PRODUCT_TYPES).toContain("Earrings")
  })

  it("creates every type in an empty store", () => {
    expect(missingProductTypes([], STOREFRONT_PRODUCT_TYPES)).toEqual([...STOREFRONT_PRODUCT_TYPES])
  })

  it("only adds Earrings to a store that has the other four", () => {
    expect(missingProductTypes(["Rings", "Pendants", "Bracelets", "Anklets"], STOREFRONT_PRODUCT_TYPES)).toEqual(["Earrings"])
  })

  it("treats the old lower case single names as the same type", () => {
    expect(missingProductTypes(["ring", "pendant", "bracelet", "anklet", "earring"], STOREFRONT_PRODUCT_TYPES)).toEqual([])
    expect(missingProductTypes(["EARRINGS "], ["Earrings"])).toEqual([])
  })

  it("does not create the same type twice from one list", () => {
    expect(missingProductTypes([], ["Earrings", "earring"])).toEqual(["Earrings"])
  })
})
