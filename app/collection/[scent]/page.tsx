import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SCENTS, adjacentScents, getScent, type Scent } from "@/lib/scents";
import Nav from "@/components/Nav";
import SmoothScroll from "@/components/SmoothScroll";
import Footer from "@/components/Footer";
import Bottle from "@/components/Bottle";
import ScentVapor from "@/components/ScentVapor";
import Reveal from "@/components/Reveal";
import { scentJsonLd, serializeJsonLd } from "@/lib/structured-data";

type Params = { scent: string };

/** Tête, Cœur, Fond: each tier's rule outlasts the one before it, as it does on skin. */
const TIER_RULE_WIDTHS = ["w-8", "w-20", "w-36"] as const;

export function generateStaticParams(): Params[] {
  return SCENTS.map((s) => ({ scent: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const scent = getScent((await params).scent);
  if (!scent) return {};
  const title = `${scent.name} ${scent.numeral} — ÉTHER`;
  const description = `${scent.tagline} ${scent.notesLine}.`;
  return {
    title,
    description,
    // openGraph is merged shallowly: without its own, a shared link to this
    // perfume previews as the house in general. Twitter's card reads from it.
    openGraph: { title, description, type: "website" },
  };
}

export default async function ScentPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const scent = getScent((await params).scent);
  if (!scent) notFound();

  const { prev, next } = adjacentScents(scent.slug)!; // the scent exists, so it has neighbours

  return (
    <>
      <Nav delay={0.4} />
      <SmoothScroll>
        <main>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: serializeJsonLd(scentJsonLd(scent)) }}
          />
          {/* hero */}
          <section className="relative flex min-h-svh items-center overflow-clip">
            <ScentVapor colors={scent.vapor} />
            <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-10 px-6 pb-12 pt-24 md:grid-cols-2 md:pb-20 md:pt-36">
              <Reveal>
                <p className="text-overline" data-reveal>
                  {scent.numeral}&ensp;·&ensp;Eau de Parfum
                </p>
                <h1
                  className="font-display mt-6 text-7xl font-light italic leading-[0.95] text-bone md:text-[8.5rem]"
                  data-reveal
                >
                  {scent.name}
                </h1>
                <p
                  className="mt-8 max-w-md font-display text-xl italic leading-relaxed text-bone-dim md:text-2xl"
                  data-reveal
                >
                  {scent.tagline}
                </p>
                <p
                  className="mt-6 text-xs uppercase tracking-[0.28em] text-bone-dim"
                  data-reveal
                >
                  {scent.notesLine}
                </p>
                <div className="mt-12 flex items-center gap-8" data-reveal>
                  <span className="text-sm text-bone-dim">
                    {scent.price} · 50 ml
                  </span>
                  <Link
                    href="/fitting"
                    className="border border-amber/60 px-7 py-3 text-[0.65rem] uppercase tracking-[0.3em] text-amber transition-colors duration-500 hover:bg-amber hover:text-ink"
                  >
                    Reserve a fitting
                  </Link>
                </div>
              </Reveal>
              <Reveal className="flex justify-center md:justify-end md:pr-12">
                <div className="relative" data-reveal data-speed="0.92">
                  {/* light behind the glass, in the scent's own vapor. Minuit's
                      liquid ends almost as dark as the page, so without it the
                      foot of the flacon is lost against the ink. */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-x-1/2 -inset-y-[12%]"
                    style={{
                      background: `radial-gradient(closest-side, color-mix(in srgb, ${scent.vapor[0]} 42%, transparent), color-mix(in srgb, ${scent.vapor[0]} 16%, transparent) 50%, transparent)`,
                    }}
                  />
                  <Bottle
                    hues={scent.hues}
                    name={scent.name}
                    className="relative h-[18rem] w-auto sm:h-[24rem] md:h-[30rem]"
                  />
                </div>
              </Reveal>
            </div>
          </section>

          {/* story */}
          <Reveal>
            <section
              aria-labelledby="composition"
              className="mx-auto max-w-4xl px-6 py-32 md:py-44"
            >
              {/* the house rule, drawn in the hero's vapor rather than bone, so
                  the first section below the hero opens on this perfume's colour
                  as the notes and the ritual do. vapor[0], not [1]: Solaire's
                  second hue is a cream too close to bone to read. */}
              <div
                aria-hidden="true"
                className="mb-16 h-px"
                style={{
                  background: `linear-gradient(to right, transparent, color-mix(in srgb, ${scent.vapor[0]} 55%, transparent) 20%, color-mix(in srgb, ${scent.vapor[0]} 55%, transparent) 80%, transparent)`,
                }}
                data-reveal
              />
              <h2 id="composition" className="text-overline mb-10" data-reveal>
                The Composition
              </h2>
              <p
                className="font-display text-2xl font-light leading-[1.5] text-bone md:text-3xl"
                data-reveal
              >
                {scent.story}
              </p>
            </section>
          </Reveal>

          {/* pyramid */}
          <Reveal>
            <section
              aria-labelledby="notes"
              className="bg-ink-soft px-6 py-32 md:py-40"
              style={{
                // the hero's vapor, settling: the band keeps the scent's own colour
                backgroundImage: `radial-gradient(ellipse 70% 60% at 50% 40%, color-mix(in srgb, ${scent.vapor[0]} 18%, transparent), transparent 80%)`,
              }}
            >
              <div className="mx-auto mb-16 max-w-7xl md:mb-20" data-reveal>
                <h2 id="notes" className="text-overline">
                  The Notes
                </h2>
                <p className="mt-5 font-display text-lg font-light italic text-bone-dim">
                  In the order the skin gives them up.
                </p>
              </div>
              {/* side by side, each tier shares the band's rows through a
                  subgrid, so a list of notes that runs to two lines (Minuit's
                  Fond) no longer drops its description below its neighbours'.
                  The row gap is zero there: the items' own margins space them. */}
              <div className="mx-auto grid max-w-7xl gap-16 md:grid-cols-3 md:gap-x-12 md:gap-y-0">
                {scent.pyramid.map((t, i) => (
                  <div
                    key={t.tier}
                    className="md:row-span-4 md:grid md:grid-rows-subgrid"
                    data-reveal
                  >
                    {/* the pale hue alone is nearly bone on Solaire, so the
                        rule catches the light in vapor[1] and settles into the
                        scent's own vapor[0] before it fades. Its length is how
                        long the tier stays: the top notes are gone in minutes,
                        the base is still there hours later. */}
                    <span
                      aria-hidden="true"
                      className={`mb-8 block h-px ${TIER_RULE_WIDTHS[i] ?? "w-16"}`}
                      style={{
                        background: `linear-gradient(to right, ${scent.vapor[1]}, ${scent.vapor[0]} 45%, transparent)`,
                      }}
                    />
                    <div className="flex items-baseline gap-4">
                      <h3 className="font-display text-3xl font-light italic text-bone">
                        {t.tier}
                      </h3>
                      <span className="text-[0.6rem] uppercase tracking-[0.35em] text-bone-dim">
                        {t.en}
                      </span>
                    </div>
                    <p className="mt-5 text-xs uppercase tracking-[0.24em] text-amber">
                      {t.notes}
                    </p>
                    <p className="mt-4 max-w-sm text-sm leading-relaxed text-bone-dim">
                      {t.body}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </Reveal>

          {/* ritual */}
          <Reveal>
            <section
              aria-labelledby="ritual"
              className="mx-auto max-w-4xl px-6 py-32 text-center md:py-44"
              style={{
                // what is left on the skin: the band's colour, fainter, in the scent's second hue
                backgroundImage: `radial-gradient(ellipse 60% 45% at 50% 55%, color-mix(in srgb, ${scent.vapor[1]} 9%, transparent), transparent 75%)`,
              }}
            >
              <span
                aria-hidden="true"
                className="mx-auto mb-10 block h-px w-24"
                style={{
                  // vapor[0] at the ends so it reads as this scent, not bone
                  background: `linear-gradient(to right, transparent, ${scent.vapor[0]} 25%, ${scent.vapor[1]}, ${scent.vapor[0]} 75%, transparent)`,
                }}
                data-reveal
              />
              <h2 id="ritual" className="text-overline mb-10" data-reveal>
                The Ritual
              </h2>
              <p
                className="font-display text-2xl font-light italic leading-[1.5] text-bone-dim md:text-3xl"
                data-reveal
              >
                {scent.ritual}
              </p>
              {/* the ritual describes wearing it; a fitting is where that
                  happens. Without this the only way to act is back in the
                  hero, a whole page up. Same link the /collection index ends on. */}
              <div className="mt-16" data-reveal>
                <Link
                  href="/fitting"
                  className="inline-block border border-amber/60 px-10 py-4 text-[0.7rem] uppercase tracking-[0.34em] text-amber transition-colors duration-500 hover:bg-amber hover:text-ink"
                >
                  Reserve a fitting
                </Link>
              </div>
            </section>
          </Reveal>

          {/* prev / index / next. On a phone the header hides its links, so
              this is the only way back to the index short of the footer. */}
          <nav
            aria-label="Other perfumes"
            className="mx-auto grid max-w-7xl grid-cols-2 items-center gap-x-6 gap-y-12 border-t border-bone/10 px-6 py-14 md:grid-cols-[1fr_auto_1fr] md:py-20"
          >
            <NeighbourLink scent={prev} direction="prev" />
            <Link
              href="/collection"
              className="link-sweep order-first col-span-2 justify-self-center text-[0.6rem] uppercase tracking-[0.3em] text-bone-dim transition-colors duration-500 hover:text-bone md:order-none md:col-span-1"
            >
              All three perfumes
            </Link>
            <NeighbourLink scent={next} direction="next" />
          </nav>
        </main>
        <Footer />
      </SmoothScroll>
    </>
  );
}

/**
 * A way out to a neighbouring perfume, carrying that perfume's own colour so
 * the reader sees where they are going before they read its name.
 */
function NeighbourLink({
  scent,
  direction,
}: {
  scent: Scent;
  direction: "prev" | "next";
}) {
  const isNext = direction === "next";
  return (
    <Link
      href={`/collection/${scent.slug}`}
      className={`group flex items-center gap-4 md:gap-6 ${isNext ? "flex-row-reverse justify-self-end text-right" : "justify-self-start"}`}
    >
      <span
        aria-hidden="true"
        className={`inline-block text-bone-dim transition-transform duration-500 ${isNext ? "group-hover:translate-x-1.5" : "group-hover:-translate-x-1.5"}`}
      >
        {isNext ? "→" : "←"}
      </span>
      <span
        aria-hidden="true"
        className="block size-2.5 shrink-0 rounded-full opacity-70 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100"
        style={{
          background: `radial-gradient(circle at 35% 35%, ${scent.vapor[1]}, ${scent.vapor[0]})`,
          boxShadow: `0 0 14px color-mix(in srgb, ${scent.vapor[0]} 55%, transparent)`,
        }}
      />
      <span className="flex flex-col gap-1.5">
        <span className="text-[0.6rem] uppercase tracking-[0.3em] text-bone-dim">
          {scent.numeral}
        </span>
        <span className="font-display text-2xl font-light italic text-bone-dim transition-colors duration-500 group-hover:text-bone group-focus-visible:text-bone md:text-3xl">
          {scent.name}
        </span>
      </span>
    </Link>
  );
}
