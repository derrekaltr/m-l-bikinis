import type { Metadata } from "next";
import Link from "next/link";
import { GradientImage } from "@/components/gradient-image";
import { gradientFor } from "@/lib/colorways";

export const metadata: Metadata = {
  title: "About",
  description:
    "The story of Melly Girls — a US swimwear label built around one palette, precise grading, and small numbered drops.",
};

export default function AboutPage() {
  return (
    <>
      <section className="bg-sand">
        <div className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
          <p className="eyebrow mb-4 text-honey-deep">Our story</p>
          <h1 className="max-w-3xl font-display text-5xl leading-[1.05] text-ink sm:text-6xl">
            Melly Girls is Portuguese for honey. It&rsquo;s also a standard.
          </h1>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
        <div className="grid gap-12 md:grid-cols-[1fr_1.1fr] md:gap-16">
          <div className="aspect-[4/5] overflow-hidden md:sticky md:top-28 md:self-start">
            <GradientImage
              image={{
                id: "about-editorial",
                altText:
                  "Honey-toned editorial still: amber light pooling across a studio cutting table",
                gradient: gradientFor("Terracotta"),
              }}
            />
          </div>
          <div className="space-y-6 text-[0.95rem] leading-relaxed text-ink-soft">
            <p className="font-display text-2xl leading-snug text-ink">
              We started Melly Girls because the swimwear we loved to look at was never
              the swimwear that fit.
            </p>
            <p>
              The industry has a quiet secret: most brands draft one sample —
              usually a size small — and scale it up and down by formula. The
              math stretches the fabric, but it doesn&rsquo;t move the strap
              that digs, the rise that gaps, the underwire that lands an inch
              off. So we don&rsquo;t do it that way.
            </p>
            <p>
              Every Melly Girls style is drafted and re-drafted on fit models at every
              size we sell, XS through XL. The rise is graded independently of
              the width. Strap lengths, cup depth and leg lines are adjusted
              size by size, by hand, the way a tailor would. No pattern leaves
              the studio before its eleventh revision — and several have needed
              far more.
            </p>
            <p>
              The palette is just as deliberate. Everything we make lives
              between cream and cacao: honey, sand, shell, terracotta, olive,
              espresso. One warm family of shades means a top from this drop
              pairs with a bottom from the last one, and a three-piece rotation
              feels like nine. We release small, numbered drops instead of
              seasons, and when a colorway sells through, it rests until the
              fabric is right again.
            </p>
            <p>
              The fabric itself is a double-lined recycled matte lycra, brushed
              on the inside so it feels finished against skin, opaque when wet,
              and stable after a summer of salt and chlorine. Hardware is cast
              nickel-free in a warm gold tone, because details are where swim
              usually gives itself away.
            </p>
            <p className="font-display text-2xl leading-snug text-ink">
              Honey is slow, warm and exact. That&rsquo;s the whole brand.
            </p>
            <div className="pt-4">
              <Link
                href="/shop"
                className="eyebrow inline-block bg-ink px-8 py-4 text-cream transition-colors hover:bg-honey-deep"
              >
                Shop the Première drop
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-shell">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 sm:px-8 md:grid-cols-3">
          <div>
            <p className="font-display text-4xl text-honey-deep">XS–XL</p>
            <p className="mt-2 text-sm text-ink-soft">
              Every size drafted on a real body, never scaled by formula alone.
            </p>
          </div>
          <div>
            <p className="font-display text-4xl text-honey-deep">11+</p>
            <p className="mt-2 text-sm text-ink-soft">
              Pattern revisions minimum before any style is released.
            </p>
          </div>
          <div>
            <p className="font-display text-4xl text-honey-deep">1 palette</p>
            <p className="mt-2 text-sm text-ink-soft">
              Seven honey-family shades, designed so every drop mixes with the
              last.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
