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

export default function NavBar({ selectedCategory, onSelectCategory }) {
  const favorites = useFavorites();
  const location = useLocation();
  const navigate = useNavigate();

  const handleCategoryClick = (category) => {
    const nextCategory =
      location.pathname === '/' && selectedCategory === category ? null : category;
    onSelectCategory?.(nextCategory);
    if (location.pathname !== '/') {
      navigate('/');
    }
    scrollToElement('stock-grid');
  };

  const handleScrollLink = (targetId) => {
    if (location.pathname !== '/') {
      navigate('/');
    }
    scrollToElement(targetId);
  };

  const isMobilesActive =
    location.pathname === '/' && selectedCategory === 'Mobiles';
  const isGadgetsActive =
    location.pathname === '/' && selectedCategory === 'Gadgets';

  const baseItemClass =
    'relative shrink-0 whitespace-nowrap px-3.5 sm:px-5 py-3.5 text-xs sm:text-[13px] font-bold uppercase tracking-[0.06em] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1428A0] border-b-2';

  return (
    <nav
      aria-label="Primary navigation"
      className="w-full bg-white border-b border-[#E5E5E5]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-1 sm:gap-3 overflow-x-auto no-scrollbar">
          {/* 1. MOBILES */}
          <button
            type="button"
            onClick={() => handleCategoryClick('Mobiles')}
            aria-pressed={isMobilesActive}
            className={`${baseItemClass} ${
              isMobilesActive
                ? 'text-black border-black'
                : 'text-[#555555] border-transparent hover:text-black'
            }`}
          >
            MOBILES
          </button>

          {/* 2. GADGETS */}
          <button
            type="button"
            onClick={() => handleCategoryClick('Gadgets')}
            aria-pressed={isGadgetsActive}
            className={`${baseItemClass} ${
              isGadgetsActive
                ? 'text-black border-black'
                : 'text-[#555555] border-transparent hover:text-black'
            }`}
          >
            GADGETS
          </button>

          {/* 3. CONTACT */}
          <button
            type="button"
            onClick={() => handleScrollLink('contact-footer')}
            className={`${baseItemClass} text-[#555555] border-transparent hover:text-black`}
          >
            CONTACT
          </button>

          {/* 4. SAVED */}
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

          {/* 5. FAQ */}
          <button
            type="button"
            onClick={() => handleScrollLink('faq-section')}
            className={`${baseItemClass} text-[#555555] border-transparent hover:text-black`}
          >
            FAQ
          </button>
        </div>
      </div>
    </nav>
  );
}
