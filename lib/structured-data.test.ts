import { describe, expect, it } from "vitest";
import { SCENTS } from "./scents";
import { parsePrice, scentJsonLd, serializeJsonLd } from "./structured-data";

describe("the structured data on a scent page", () => {
  it("describes every perfume as a Product whose offer matches the price the page shows", () => {
    for (const scent of SCENTS) {
      const data = scentJsonLd(scent);
      expect(data["@type"]).toBe("Product");
      expect(data.name).toBe(`${scent.name} ${scent.numeral}`);
      expect(data.description).toBe(scent.tagline);
      expect(data.offers).toEqual({
        "@type": "Offer",
        price: scent.price.replace(/\D/g, ""),
        priceCurrency: "EUR",
      });
    }
  });

  it("leaves the offer out rather than guess at a price it cannot read", () => {
    expect(parsePrice("on request")).toBeUndefined();
    expect(scentJsonLd({ ...SCENTS[0]!, price: "on request" })).not.toHaveProperty("offers");
  });

  it("escapes '<' so the data cannot close its own script tag", () => {
    const json = serializeJsonLd({ name: "</script><script>alert(1)</script>" });
    expect(json).not.toContain("<");
    expect(JSON.parse(json)).toEqual({ name: "</script><script>alert(1)</script>" });
  });
});
