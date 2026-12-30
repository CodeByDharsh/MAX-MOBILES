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
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
      <div className="mx-auto max-w-2xl rounded-3xl bg-[#F5F5F7] border border-[#E5E5E5] px-6 py-14 sm:px-12 sm:py-16 text-center">
        <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-white border border-[#E5E5E5] text-black">
          <Icon className="h-6 w-6" />
        </div>

        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#1428A0] mb-2">
          MAX MOBILES • OMR Chennai
        </p>

        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-black tracking-[-0.025em]">
          {title} page coming soon
        </h1>

        <p className="mt-3 text-sm sm:text-base text-[#555555] max-w-md mx-auto leading-relaxed">
          {description}
        </p>

        <div className="mt-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full bg-black hover:bg-[#1428A0] px-6 py-3 text-sm font-semibold text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
        </div>
      </div>
    </section>
  );
}
