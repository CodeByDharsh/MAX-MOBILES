import { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import TopHeader from './components/TopHeader.jsx';
import NavBar from './components/NavBar.jsx';
import BrandsRow from './components/BrandsRow.jsx';
import TodaysStockBanner from './components/TodaysStockBanner.jsx';
import PlaceholderPage from './pages/PlaceholderPage.jsx';
import AdminPage from './pages/AdminPage.jsx';

function HomePage({ searchQuery, onClearSearch }) {
  const [selectedBrand, setSelectedBrand] = useState(null);

  return (
    <>
      {/* Layer 3 – Brands Row */}
      <BrandsRow
        selectedBrand={selectedBrand}
        onSelectBrand={setSelectedBrand}
      />

      {/* Layer 4 – Today's Stock (Large Hero Thumbnail + Live Supabase Products) */}
      <TodaysStockBanner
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

  return (
    <div className="min-h-screen flex flex-col bg-[#0D0D0D] text-white">
      {/* Layer 1 – Top Header (no Admin link) */}
      <TopHeader
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {/* Layer 2 – Navigation Bar (no Admin link) */}
      <NavBar />

      {/* Main Content */}
      <main className="flex-1">
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                searchQuery={searchQuery}
                onClearSearch={() => setSearchQuery('')}
              />
            }
          />
          <Route
            path="/gadgets"
            element={
              <PlaceholderPage
                title="Gadgets"
                description="Pre-owned tablets, smartwatches, laptops, and audio gear from top brands will be available here soon."
              />
            }
          />
          <Route
            path="/mobiles"
            element={
              <PlaceholderPage
                title="Mobiles"
                description="Quality-checked second-hand smartphones updated daily at MAX MOBILES will appear here soon."
              />
            }
          />
          <Route
            path="/game"
            element={
              <PlaceholderPage
                title="Game"
                description="Pre-owned gaming consoles, controllers, and accessories will be listed here soon."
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

      {/* Clean Minimal Footer */}
      <footer className="border-t border-white/[0.08] bg-[#0D0D0D]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#A1A1AA]">
          <p className="font-medium">
            <span className="text-[#D4AF37] font-semibold">MAX MOBILES</span>
            {' '}• Second-Hand Gadgets &amp; Electronics, OMR Chennai
          </p>
          <p>© {new Date().getFullYear()} MAX MOBILES. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
