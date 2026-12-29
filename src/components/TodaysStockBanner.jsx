import {
  Sparkles,
  Smartphone,
  Headphones,
  Gamepad2,
  Laptop,
  PackageOpen,
  Clock,
  ShieldCheck,
} from 'lucide-react';

export default function TodaysStockBanner({ selectedBrand }) {
  return (
    <section
      aria-labelledby="todays-stock-heading"
      className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10 space-y-6 sm:space-y-8"
    >
      {/* Large Hero Thumbnail Card */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-[#D4AF37]/30 bg-[#141414] shadow-[0_24px_64px_rgba(0,0,0,0.65)]">
        {/* Dark-gold gradient showcase background */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_80%_75%_at_80%_30%,rgba(212,175,55,0.22)_0%,rgba(166,131,30,0.08)_38%,rgba(13,13,13,0)_75%)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(115deg,#0D0D0D_0%,#141414_48%,rgba(212,175,55,0.13)_100%)]"
        />
        <div aria-hidden="true" className="absolute inset-0 max-diagonal-pattern opacity-80" />
        {/* Top metallic sheen hairline */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#D4AF37]/70 to-transparent"
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-8 px-6 py-10 sm:px-10 sm:py-14 lg:px-14 lg:py-16 min-h-[290px] sm:min-h-[340px] lg:min-h-[390px]">
          {/* Left Copy Column */}
          <div className="lg:col-span-7 space-y-4 sm:space-y-5 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#D4AF37]/12 border border-[#D4AF37]/35 px-3.5 py-1.5 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.16em] text-[#F3DA82]">
              <Sparkles className="h-3.5 w-3.5 text-[#D4AF37]" />
              <span>OMR Chennai • Daily Showcase</span>
            </div>

            <h1
              id="todays-stock-heading"
              className="font-display text-4xl sm:text-5xl lg:text-6xl xl:text-[4.25rem] font-black uppercase tracking-tight leading-[1.03] gold-gradient-text"
            >
              TODAY&apos;S STOCK
            </h1>

            <p className="font-display text-lg sm:text-xl lg:text-2xl font-bold text-white tracking-wide">
              Fresh Pre-Owned Arrivals — Updated Daily
            </p>

            <p className="text-sm sm:text-base text-[#A1A1AA] max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Handpicked second-hand smartphones, gaming consoles, laptops, and audio gear —
              quality checked and priced fairly at MAX MOBILES.
            </p>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-2">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#171717]/90 border border-white/10 px-4 py-2 text-xs sm:text-sm font-medium text-white">
                <ShieldCheck className="h-4 w-4 text-[#D4AF37]" />
                Quality Checked
              </span>
              <span className="inline-flex items-center gap-2 rounded-full bg-[#171717]/90 border border-white/10 px-4 py-2 text-xs sm:text-sm font-medium text-white">
                <Clock className="h-4 w-4 text-[#D4AF37]" />
                Updated Daily
              </span>
            </div>
          </div>

          {/* Right Dark-Gold Showcase Graphic */}
          <div className="lg:col-span-5 flex items-center justify-center">
            <div className="relative w-full max-w-[320px] sm:max-w-[360px] aspect-square flex items-center justify-center">
              {/* Outer subtle gold halo ring */}
              <div
                aria-hidden="true"
                className="absolute inset-4 rounded-full border border-[#D4AF37]/20 bg-[radial-gradient(circle,rgba(212,175,55,0.14)_0%,transparent_70%)]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-11 rounded-full border border-dashed border-[#D4AF37]/25"
              />

              {/* Center Emblem Card */}
              <div className="relative z-10 h-28 w-28 sm:h-32 sm:w-32 rounded-2xl overflow-hidden bg-[#101010] border border-[#D4AF37]/60 shadow-[0_0_45px_rgba(212,175,55,0.28)]">
                <img
                  src="/maxmobi.jpeg"
                  alt="MAX MOBILES Emblem"
                  className="h-full w-full object-cover scale-105"
                />
              </div>

              {/* Surrounding Category Tiles */}
              <div className="absolute top-3 left-6 sm:left-8 flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-2xl bg-[#171717]/95 border border-[#D4AF37]/30 text-[#F3DA82] shadow-lg backdrop-blur-sm">
                <Smartphone className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <div className="absolute top-5 right-5 sm:right-6 flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-2xl bg-[#171717]/95 border border-[#D4AF37]/30 text-[#F3DA82] shadow-lg backdrop-blur-sm">
                <Laptop className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <div className="absolute bottom-5 left-5 sm:left-6 flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-2xl bg-[#171717]/95 border border-[#D4AF37]/30 text-[#F3DA82] shadow-lg backdrop-blur-sm">
                <Gamepad2 className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <div className="absolute bottom-3 right-6 sm:right-8 flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-2xl bg-[#171717]/95 border border-[#D4AF37]/30 text-[#F3DA82] shadow-lg backdrop-blur-sm">
                <Headphones className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Placeholder Stock Section Below the Hero Thumbnail */}
      <div className="rounded-2xl bg-[#171717] border border-dashed border-[#D4AF37]/30 px-6 py-12 sm:px-10 sm:py-16 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0D0D0D] border border-[#D4AF37]/30 text-[#D4AF37] mb-5">
          <PackageOpen className="h-7 w-7" />
        </div>

        <h2 className="font-display text-lg sm:text-xl lg:text-2xl font-bold text-white max-w-2xl mx-auto">
          Available Mobiles &amp; Gadgets (Coming Soon — Admin will add daily stock here)
        </h2>

        <p className="mt-2.5 text-sm text-[#A1A1AA] max-w-lg mx-auto">
          {selectedBrand
            ? `No ${selectedBrand} listings uploaded yet. Fresh pre-owned ${selectedBrand} devices added by the store will appear right here.`
            : 'Daily pre-owned arrivals, prices, photos, and device condition details will be listed in this section.'}
        </p>

        {/* Subtle placeholder wireframe cards to preview the upcoming stock grid */}
        <div
          aria-hidden="true"
          className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 max-w-5xl mx-auto"
        >
          {[1, 2, 3, 4].map((slot) => (
            <div
              key={slot}
              className={`rounded-xl bg-[#0D0D0D]/70 border border-white/[0.06] p-3.5 sm:p-4 text-left ${
                slot > 2 ? 'hidden sm:block' : ''
              } ${slot > 3 ? 'sm:hidden lg:block' : ''}`}
            >
              <div className="aspect-[4/3] w-full rounded-lg bg-[#1C1C1C] border border-white/[0.04] mb-3" />
              <div className="h-2.5 w-3/4 rounded bg-white/[0.08] mb-2" />
              <div className="h-2 w-1/2 rounded bg-[#D4AF37]/25" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
