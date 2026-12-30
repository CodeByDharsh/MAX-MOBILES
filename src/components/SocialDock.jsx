import { Instagram, MessageCircle, Phone, Youtube } from 'lucide-react';
import { useLocation } from 'react-router-dom';

const WHATSAPP_URL =
  'https://wa.me/917305685950?text=Hi%20MAX%20MOBILES%2C%20I%27d%20like%20to%20know%20about%20current%20deals%20and%20available%20gadgets.';
const INSTAGRAM_URL = 'https://www.instagram.com/maxmobiles_omr/';
const YOUTUBE_URL = 'https://www.youtube.com/@Maxmobiless';

export default function SocialDock() {
  const location = useLocation();

  if (location.pathname.startsWith('/admin')) {
    return null;
  }

  return (
    <aside
      aria-label="Follow MAX MOBILES and reach us"
      className="fixed right-1 sm:right-2.5 top-1/2 z-30 -translate-y-1/2"
    >
      <div className="flex items-center gap-1 sm:gap-1.5 rounded-full bg-gradient-to-b from-pink-500 via-purple-500 to-blue-600 p-1 sm:p-1.5 shadow-[0_12px_32px_rgba(124,58,237,0.38)] ring-1 ring-white/25">
        <span className="rotate-180 [writing-mode:vertical-rl] px-0.5 font-display text-[8px] sm:text-[9px] font-bold italic uppercase tracking-[0.14em] text-white/95 drop-shadow-xs select-none">
          Follow us for more deals
        </span>

        <div className="flex flex-col gap-1 sm:gap-1.5">
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Follow MAX MOBILES on Instagram"
            className="flex h-7 w-7 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-xs transition-all hover:bg-white hover:text-pink-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <Instagram className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </a>

          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat with MAX MOBILES on WhatsApp"
            className="flex h-7 w-7 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-xs transition-all hover:bg-white hover:text-[#128C7E] focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <MessageCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </a>

          <a
            href="tel:+917305685950"
            aria-label="Call MAX MOBILES"
            className="flex h-7 w-7 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-xs transition-all hover:bg-white hover:text-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <Phone className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </a>

          <a
            href={YOUTUBE_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="MAX MOBILES on YouTube"
            className="flex h-7 w-7 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-xs transition-all hover:bg-white hover:text-red-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <Youtube className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </a>
        </div>
      </div>
    </aside>
  );
}
