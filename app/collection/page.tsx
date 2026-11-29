import type { Metadata } from "next";
import Link from "next/link";
import { SCENTS } from "@/lib/scents";
import Nav from "@/components/Nav";
import SmoothScroll from "@/components/SmoothScroll";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";

export const metadata: Metadata = {
  title: "The Collection — ÉTHER",
  description:
    "The three perfumes of Maison Éther, read side by side: Ombre, Solaire and Minuit, tier by tier, from the first breath to what stays.",
};

/**
 * The tiers in the order every pyramid is written in. Taken from the first
 * scent rather than hardcoded, and each scent's tier is then looked up by
 * name, so a pyramid written in a different order still lines up.
 */
const TIERS = SCENTS[0]?.pyramid.map(({ tier, en }) => ({ tier, en })) ?? [];

/** A hairline of the scent's own liquid, drawn from its flacon gradient. */
function Swatch({ hues }: { hues: [string, string] }) {
  return (
    <span
      aria-hidden="true"
      className="block h-px w-16"
      style={{ background: `linear-gradient(to right, ${hues[0]}, ${hues[1]})` }}
    />
  );
}

export default function CollectionPage() {
  return (
    <>
      <Nav delay={0.4} />
      <SmoothScroll>
        <main>
          {/* hero */}
          <section className="relative flex min-h-[70svh] items-end overflow-clip px-6 pb-20 pt-44">
            <div className="mx-auto w-full max-w-7xl">
              <Reveal>
                <p className="text-overline mb-8" data-reveal>
                  No. I &ndash; No. III
                </p>
                <h1
                  className="font-display max-w-4xl text-6xl font-light leading-[1.02] text-bone md:text-8xl"
                  data-reveal
                >
                  The <em className="text-amber">Collection</em>
                </h1>
                <p
                  className="mt-10 max-w-xl text-sm leading-relaxed text-bone-dim"
                  data-reveal
                >
                  Three perfumes, set beside one another. Read down a column
                  to follow one of them from the first breath to what remains;
                  read across a line to hear how differently the house has
                  answered the same question three times.
                </p>
              </Reveal>
            </div>
          </section>

          {/* the three, by their own words */}
          <Reveal>
            <section className="mx-auto max-w-7xl px-6 pb-24 md:pb-32">
              <div className="rule mb-16" data-reveal />
              <ol className="grid gap-14 md:grid-cols-[9rem_repeat(3,1fr)] md:gap-10">
                <li aria-hidden="true" className="hidden md:block" />
                {SCENTS.map((s) => (
                  <li key={s.slug} data-reveal>
                    <Swatch hues={s.hues} />
                    <p className="text-overline mt-8">{s.numeral}</p>
                    <h2 className="font-display mt-3 text-5xl font-light italic text-bone">
                      <Link
                        href={`/collection/${s.slug}`}
                        className="transition-colors duration-500 hover:text-amber"
                      >
                        {s.name}
                      </Link>
                    </h2>
                    <p className="font-display mt-6 max-w-xs text-lg italic leading-relaxed text-bone-dim">
                      {s.tagline}
                    </p>
                  </li>
                ))}
              </ol>
            </section>
          </Reveal>

          {/* the pyramids, read across */}
          <section className="bg-ink-soft px-6 py-24 md:py-32">
            <div className="mx-auto flex max-w-7xl flex-col gap-20 md:gap-24">
              {TIERS.map(({ tier, en }) => (
                <Reveal key={tier}>
                  <div className="grid gap-10 md:grid-cols-[9rem_repeat(3,1fr)] md:gap-10">
                    <div data-reveal>
                      <h2 className="font-display text-4xl font-light italic text-bone">
                        {tier}
                      </h2>
                      <p className="mt-3 text-[0.6rem] uppercase tracking-[0.35em] text-bone-dim">
                        {en}
                      </p>
                    </div>
                    {SCENTS.map((s) => {
                      const t = s.pyramid.find((p) => p.tier === tier);
                      if (!t) return <div key={s.slug} aria-hidden="true" />;
                      return (
                        <div
                          key={s.slug}
                          className="border-t border-bone/10 pt-6"
                          data-reveal
                        >
                          <p className="text-[0.6rem] uppercase tracking-[0.35em] text-bone-dim">
                            {s.name}
                          </p>
                          <p className="mt-4 text-xs uppercase tracking-[0.24em] text-amber">
                            {t.notes}
                          </p>
                          <p className="mt-4 max-w-sm text-sm leading-relaxed text-bone-dim">
                            {t.body}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </Reveal>
              ))}
            </div>
          </section>

          {/* onward */}
          <Reveal>
            <section className="mx-auto max-w-7xl px-6 py-24 md:py-32">
              <ul className="grid gap-px md:grid-cols-[9rem_repeat(3,1fr)] md:gap-10">
                <li aria-hidden="true" className="hidden md:block" />
                {SCENTS.map((s) => (
                  <li
                    key={s.slug}
                    className="flex items-center justify-between border-t border-bone/10 py-6"
                    data-reveal
                  >
                    <span className="text-sm text-bone-dim">
                      {s.price} · 50 ml
                    </span>
                    <Link
                      href={`/collection/${s.slug}`}
                      className="link-sweep text-[0.65rem] uppercase tracking-[0.3em] text-amber"
                    >
                      Discover {s.name}
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="mt-24 text-center" data-reveal>
                <Link
                  href="/fitting"
                  className="inline-block border border-amber/60 px-10 py-4 text-[0.7rem] uppercase tracking-[0.34em] text-amber transition-colors duration-500 hover:bg-amber hover:text-ink"
                >
                  Reserve a fitting
                </Link>
              </div>
            </section>
          </Reveal>
        </main>
        <Footer />
      </SmoothScroll>
    </>
  );
}
