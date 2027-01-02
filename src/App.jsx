import { useState, useEffect, useCallback } from 'react';
import { Routes, Route, Navigate, useLocation, Link } from 'react-router-dom';
import { Instagram, Youtube } from 'lucide-react';
import TopHeader from './components/TopHeader.jsx';
import NavBar from './components/NavBar.jsx';
import BrandsRow from './components/BrandsRow.jsx';
import TodaysStockBanner from './components/TodaysStockBanner.jsx';
import ChatWidget from './components/ChatWidget.jsx';
import SocialDock from './components/SocialDock.jsx';
import PlaceholderPage from './pages/PlaceholderPage.jsx';
import ProductDetailPage from './pages/ProductDetailPage.jsx';
import BrandPage from './pages/BrandPage.jsx';
import CategoryPage from './pages/CategoryPage.jsx';
import CartPage from './pages/CartPage.jsx';
import BillPage from './pages/BillPage.jsx';
import PoliciesPage from './pages/PoliciesPage.jsx';
import AdminPage from './pages/AdminPage.jsx';
import SavedPage from './pages/SavedPage.jsx';
import { supabase, isSupabaseConfigured } from './lib/supabase.js';

function HomePage({
  products,
  productsLoading,
  productsError,
  searchQuery,
  onClearSearch,
}) {
  const [selectedBrand, setSelectedBrand] = useState(null);

  return (
    <>
      {/* Layer 3 – Brands Row */}
      <BrandsRow />

      {/* Layer 4 – Offer Carousel + Live Studio Product Grid */}
      <TodaysStockBanner
        products={products}
        loading={productsLoading}
        error={productsError}
        selectedBrand={selectedBrand}
        searchQuery={searchQuery}
        onClearBrand={() => setSelectedBrand(null)}
        onClearSearch={onClearSearch}
      />
    </>
  );
}

export default function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(isSupabaseConfigured);
  const [productsError, setProductsError] = useState('');
  const location = useLocation();

  const fetchProducts = useCallback(async () => {
    if (!supabase) {
      setProductsLoading(false);
      return;
    }

    setProductsLoading(true);
    setProductsError('');

    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      setProductsError(error.message);
    } else {
      setProducts(data || []);
    }
    setProductsLoading(false);
  }, []);

  // Load once on mount and refresh whenever returning home so admin edits show immediately
  useEffect(() => {
    if (location.pathname === '/' || products.length === 0) {
      fetchProducts();
    }
  }, [location.pathname, fetchProducts]);

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#0A0A0A] text-[#1D1D1F] dark:text-[#F5F5F7] transition-colors duration-200">
      {/* Layer 1 – Sticky Minimal Top Header (no Admin link) */}
      <TopHeader
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {/* Layer 2 – Navigation Bar */}
      <NavBar />

      {/* Main Content */}
      <main className="flex-1">
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                products={products}
                productsLoading={productsLoading}
                productsError={productsError}
                searchQuery={searchQuery}
                onClearSearch={() => setSearchQuery('')}
              />
            }
          />
          <Route path="/product/:id" element={<ProductDetailPage />} />
          <Route
            path="/category/:categoryName"
            element={
              <CategoryPage
                products={products}
                loading={productsLoading}
                error={productsError}
              />
            }
          />
          <Route
            path="/brand/:category/:brandName"
            element={
              <BrandPage
                products={products}
                loading={productsLoading}
                error={productsError}
              />
            }
          />
          <Route
            path="/brand/:brandName"
            element={
              <>
                <BrandsRow />
                <BrandPage
                  products={products}
                  loading={productsLoading}
                  error={productsError}
                />
              </>
            }
          />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/bill/:orderId" element={<BillPage />} />
          <Route path="/saved" element={<SavedPage />} />
          <Route path="/policies" element={<PoliciesPage />} />
          <Route
            path="/gadgets"
            element={
              <PlaceholderPage
                title="Gadgets"
                description="Tablets, smartwatches, laptops, and audio gear from top brands will be available here soon."
              />
            }
          />
          <Route
            path="/mobiles"
            element={
              <PlaceholderPage
                title="Mobiles"
                description="Quality-checked smartphones updated daily at MAX MOBILES will appear here soon."
              />
            }
          />
          <Route
            path="/game"
            element={
              <PlaceholderPage
                title="Game"
                description="Gaming consoles, controllers, and accessories will be listed here soon."
              />
            }
          />
          <Route
            path="/accessories"
            element={
              <PlaceholderPage
                title="Accessories"
                description="Chargers, earbuds, cases, cables, and everyday tech essentials will be added here soon."
              />
            }
          />
          <Route
            path="/contact"
            element={
              <PlaceholderPage
                title="Contact"
                description="Store address, timings, WhatsApp, and directions for our OMR Chennai shop will be added here soon."
              />
            }
          />
          {/* Hidden Admin Dashboard Route (not linked anywhere in customer UI) */}
          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {/* Sangeetha-Style Clean 4-Column Dark Footer */}
      <footer id="contact-footer" className="scroll-mt-20 bg-[#111111] text-white border-t border-white/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Column 1 — Max Mobiles */}
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-lg overflow-hidden bg-[#0D0D0D] shrink-0">
                  <img
                    src="/maxmobi.jpeg"
                    alt="MAX MOBILES Logo"
                    className="h-full w-full object-cover scale-105"
                  />
                </div>
                <p className="font-logo text-base font-bold tracking-[0.04em] text-white">
                  MAX MOBILES
                </p>
              </div>
              <p className="text-xs text-white/70 leading-relaxed">
                Quality-checked pre-owned smartphones &amp; gadgets in OMR Chennai.
              </p>
              <div className="text-xs text-white/75 space-y-1.5 pt-1">
                <p>
                  <strong className="text-white font-semibold">Address:</strong> 4, 21, NJK Avenue,
                  Raju Nagar, 1st Main Road, Thoraipakkam, Chennai – 600097, Tamil Nadu
                </p>
                <p>
                  <strong className="text-white font-semibold">Timings:</strong> Open Daily
                  (Mon–Sun): 9:00 AM – 9:00 PM
                </p>
              </div>
            </div>

            {/* Column 2 — Shop By */}
            <div>
              <h3 className="font-display text-xs font-bold uppercase tracking-[0.16em] text-white/60 mb-3.5">
                Shop By
              </h3>
              <ul className="space-y-2.5 text-sm text-white/80">
                <li>
                  <Link to="/" className="hover:text-white transition-colors">
                    Home
                  </Link>
                </li>
                <li>
                  <Link to="/mobiles" className="hover:text-white transition-colors">
                    Mobiles
                  </Link>
                </li>
                <li>
                  <Link to="/gadgets" className="hover:text-white transition-colors">
                    Gadgets
                  </Link>
                </li>
                <li>
                  <Link to="/accessories" className="hover:text-white transition-colors">
                    Accessories
                  </Link>
                </li>
                <li>
                  <Link to="/saved" className="hover:text-white transition-colors">
                    Saved
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 3 — Help */}
            <div>
              <h3 className="font-display text-xs font-bold uppercase tracking-[0.16em] text-white/60 mb-3.5">
                Help
              </h3>
              <ul className="space-y-2.5 text-sm text-white/80">
                <li>
                  <a
                    href="https://www.google.com/maps/search/?api=1&query=Max+Mobiles+Raju+Nagar+Thoraipakkam+Chennai+600097"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    Directions
                  </a>
                </li>
                <li>
                  <Link to="/policies" className="hover:text-white transition-colors">
                    Policies &amp; Terms
                  </Link>
                </li>
                <li>
                  <Link to="/policies?tab=terms" className="hover:text-white transition-colors">
                    Terms &amp; Conditions
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-white transition-colors">
                    Contact Us
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 4 — Follow Us On */}
            <div>
              <h3 className="font-display text-xs font-bold uppercase tracking-[0.16em] text-white/60 mb-3.5">
                Follow Us On
              </h3>
              <div className="flex items-center gap-3">
                <a
                  href="https://www.instagram.com/maxmobiles_omr/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Follow MAX MOBILES on Instagram"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-pink-500 transition-colors"
                >
                  <Instagram className="h-[18px] w-[18px]" />
                </a>
                <a
                  href="https://www.youtube.com/@Maxmobiless"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="MAX MOBILES on YouTube"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-red-600 transition-colors"
                >
                  <Youtube className="h-[18px] w-[18px]" />
                </a>
              </div>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-white/10 text-center text-xs text-white/55">
            © 2026 MAX MOBILES. All Rights Reserved.
          </div>
        </div>
      </footer>

      {/* Floating AI Chat Assistant (hidden on /admin) */}
      <ChatWidget products={products} />
      <SocialDock />
    </div>
  );
}
