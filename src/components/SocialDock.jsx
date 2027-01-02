import { useState } from 'react';
import {
  Instagram,
  MessageCircle,
  Phone,
  Youtube,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { ADMIN_WHATSAPP_NUMBER, ADMIN_PHONE_TEL } from '../config/store.js';

const WHATSAPP_URL = `https://wa.me/${ADMIN_WHATSAPP_NUMBER}?text=${encodeURIComponent(
  "Hi MAX MOBILES, I'd like to know about current deals and available gadgets.",
)}`;
const INSTAGRAM_URL = 'https://www.instagram.com/maxmobiles_omr/';
const YOUTUBE_URL = 'https://www.youtube.com/@Maxmobiless';

export default function SocialDock() {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  if (location.pathname.startsWith('/admin')) {
    return null;
  }

  return (
    <aside
      aria-label="Follow MAX MOBILES and reach us"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
      className="fixed right-1.5 sm:right-2.5 top-1/2 z-30 -translate-y-1/2 flex items-center gap-1.5"
    >
      {/* Slide-out Frosted-Glass Social Icons Pill */}
      <div
        className={`flex flex-col gap-1.5 rounded-full bg-white/20 backdrop-blur-md border border-black/10 p-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.08)] transition-all duration-300 ease-out origin-right ${
          isOpen
            ? 'opacity-100 translate-x-0 scale-100 pointer-events-auto'
            : 'opacity-0 translate-x-4 scale-95 pointer-events-none w-0 p-0 border-0 overflow-hidden'
        }`}
      >
        <a
          href={INSTAGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Follow MAX MOBILES on Instagram"
          className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-white/60 text-[#333333] hover:bg-white hover:text-[#C13584] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1428A0]"
        >
          <Instagram className="h-4 w-4" />
        </a>

        <a
          href={WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with MAX MOBILES on WhatsApp"
          className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-white/60 text-[#333333] hover:bg-white hover:text-[#128C7E] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1428A0]"
        >
          <MessageCircle className="h-4 w-4" />
        </a>

        <a
          href={ADMIN_PHONE_TEL}
          aria-label="Call MAX MOBILES"
          className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-white/60 text-[#333333] hover:bg-white hover:text-[#1428A0] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1428A0]"
        >
          <Phone className="h-4 w-4" />
        </a>

        <a
          href={YOUTUBE_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="MAX MOBILES on YouTube"
          className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-white/60 text-[#333333] hover:bg-white hover:text-red-600 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1428A0]"
        >
          <Youtube className="h-4 w-4" />
        </a>
      </div>

      {/* Minimal Semi-Transparent Arrow Trigger Tab */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? 'Hide social links' : 'Show social links'}
        aria-expanded={isOpen}
        className="flex h-10 w-6 sm:h-11 sm:w-7 items-center justify-center rounded-full bg-white/25 backdrop-blur-md border border-black/15 text-[#333333] hover:bg-white/60 hover:text-black shadow-xs transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1428A0]"
      >
        {isOpen ? (
          <ChevronRight className="h-4 w-4" />
        ) : (
          <ChevronLeft className="h-4 w-4" />
        )}
      </button>
    </aside>
  );
}
