import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Smartphone,
  Cpu,
  Gamepad2,
  Headphones,
  MapPin,
} from 'lucide-react';

const PAGE_ICONS = {
  Gadgets: Cpu,
  Mobiles: Smartphone,
  Game: Gamepad2,
  Accessories: Headphones,
  Contact: MapPin,
};

export default function PlaceholderPage({ title, description }) {
  const Icon = PAGE_ICONS[title] || Smartphone;

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="mx-auto max-w-2xl rounded-3xl bg-[#171717] border border-[#D4AF37]/25 px-6 py-14 sm:px-12 sm:py-16 text-center shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0D0D0D] border border-[#D4AF37]/40 text-[#D4AF37]">
          <Icon className="h-8 w-8" />
        </div>

        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37] mb-2">
          MAX MOBILES • OMR Chennai
        </p>

        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          {title} page coming soon
        </h1>

        <p className="mt-3 text-sm sm:text-base text-[#A1A1AA] max-w-md mx-auto leading-relaxed">
          {description}
        </p>

        <div className="mt-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full gold-gradient-bg px-6 py-2.5 text-sm font-bold text-[#0D0D0D] hover:brightness-110 transition-all shadow-[0_0_24px_rgba(212,175,55,0.25)]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
        </div>
      </div>
    </section>
  );
}
