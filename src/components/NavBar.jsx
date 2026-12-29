import { NavLink } from 'react-router-dom';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Gadgets', to: '/gadgets' },
  { label: 'Mobiles', to: '/mobiles' },
  { label: 'Game', to: '/game' },
  { label: 'Accessories', to: '/accessories' },
  { label: 'Contact', to: '/contact' },
];

export default function NavBar() {
  return (
    <nav
      aria-label="Primary navigation"
      className="w-full bg-[#121212] border-b border-white/[0.08]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar py-2.5 sm:py-3">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `relative shrink-0 whitespace-nowrap rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold tracking-wide transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${
                  isActive
                    ? 'text-[#0D0D0D] gold-gradient-bg shadow-[0_0_16px_rgba(212,175,55,0.28)]'
                    : 'text-[#E4E4E7] bg-transparent hover:bg-[#171717] hover:text-[#D4AF37]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </div>
      </div>
    </nav>
  );
}
