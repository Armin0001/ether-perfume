import type { Scent } from "./scents";

/** The catalog writes prices as they are shown ("€240"); schema.org wants an ISO currency and a bare number. */
const CURRENCIES: Record<string, string> = { "€": "EUR", "£": "GBP", $: "USD" };

export function parsePrice(price: string): { price: string; priceCurrency: string } | undefined {
  const match = /^\s*([€£$])\s*(\d+(?:\.\d+)?)\s*$/.exec(price);
  const currency = match && CURRENCIES[match[1]!];
  return match && currency ? { price: match[2]!, priceCurrency: currency } : undefined;
}

/**
 * A perfume described as schema.org Product data, so a search engine reads the page as a
 * perfume with a maker and a price rather than as prose. Every value is read from the catalog;
 * nothing is said here that the page itself does not show.
 */
export function scentJsonLd(scent: Scent) {
  const offer = parsePrice(scent.price);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${scent.name} ${scent.numeral}`,
    description: scent.tagline,
    category: "Eau de Parfum",
    size: "50 ml",
    brand: { "@type": "Brand", name: "ÉTHER" },
    ...(offer && { offers: { "@type": "Offer", ...offer } }),
  };
}

/**
 * JSON.stringify does not escape "<", so a string containing "</script>" would end the tag
 * early and let the rest run as HTML. The unicode escape parses back to the same character.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
