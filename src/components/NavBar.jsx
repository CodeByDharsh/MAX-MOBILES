import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Heart } from 'lucide-react';
import useFavorites from '../hooks/useFavorites.js';

function scrollToElement(id) {
  const attempt = (retriesLeft = 8) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (retriesLeft > 0) {
      setTimeout(() => attempt(retriesLeft - 1), 60);
    }
  };
  attempt();
}

const CATEGORY_LINKS = [
  { label: 'MOBILES', slug: 'mobiles' },
  { label: 'LAPTOPS', slug: 'laptops' },
  { label: 'AIRPODS', slug: 'airpods' },
  { label: 'ACCESSORIES', slug: 'accessories' },
];

export default function NavBar() {
  const favorites = useFavorites();
  const location = useLocation();
  const navigate = useNavigate();

  const handleScrollLink = (targetId) => {
    if (location.pathname !== '/') {
      navigate('/');
    }
    scrollToElement(targetId);
  };

  const baseItemClass =
    'relative shrink-0 whitespace-nowrap px-3 sm:px-5 py-3.5 text-xs sm:text-[13px] font-bold uppercase tracking-[0.06em] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1428A0] border-b-2';

  const activeCategorySlug = location.pathname.startsWith('/category/')
    ? location.pathname.split('/')[2]?.toLowerCase()
    : location.pathname.startsWith('/brand/') && location.pathname.split('/').length >= 4
      ? location.pathname.split('/')[2]?.toLowerCase()
      : null;

  return (
    <nav
      aria-label="Primary navigation"
      className="w-full bg-white border-b border-[#E5E5E5]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-1 sm:gap-2.5 overflow-x-auto no-scrollbar">
          {/* 1–4: MOBILES | LAPTOPS | AIRPODS | ACCESSORIES */}
          {CATEGORY_LINKS.map((tab) => {
            const isActive = activeCategorySlug === tab.slug;
            return (
              <NavLink
                key={tab.slug}
                to={`/category/${tab.slug}`}
                className={`${baseItemClass} ${
                  isActive
                    ? 'text-black border-black'
                    : 'text-[#555555] border-transparent hover:text-black'
                }`}
              >
                {tab.label}
              </NavLink>
            );
          })}

          {/* 5. CONTACT */}
          <button
            type="button"
            onClick={() => handleScrollLink('contact-footer')}
            className={`${baseItemClass} text-[#555555] border-transparent hover:text-black`}
          >
            CONTACT
          </button>

          {/* 6. SAVED */}
          <NavLink
            to="/saved"
            className={({ isActive }) =>
              `${baseItemClass} inline-flex items-center gap-1.5 ${
                isActive
                  ? 'border-black text-black'
                  : 'border-transparent text-[#555555] hover:text-black'
              }`
            }
          >
            <Heart className="h-3.5 w-3.5" />
            <span>SAVED</span>
            {favorites.length > 0 && (
              <span className="rounded-full bg-[#F5F5F7] px-1.5 py-0.5 text-[10px] leading-none text-black">
                {favorites.length}
              </span>
            )}
          </NavLink>
        </div>
      </div>
    </nav>
  );
}
