import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Phone, Mail, MapPin, Clock } from 'lucide-react';
import {
  ADMIN_PHONE_DISPLAY,
  ADMIN_PHONE_TEL,
  SUPPORT_EMAIL,
  STORE_ADDRESS_OMR,
  STORE_HOURS_DAILY,
} from '../config/store.js';

const POLICY_SECTIONS = [
  { id: 'warranty', label: 'Warranty' },
  { id: 'returns', label: 'Returns' },
  { id: 'exchange', label: 'Exchange' },
  { id: 'payment-emi', label: 'Payment & EMI' },
  { id: 'delivery', label: 'Delivery' },
  { id: 'privacy-terms', label: 'Privacy & Terms' },
  { id: 'support', label: 'Support' },
];

const TERMS_SECTIONS = [
  { id: 'tc-stock', label: 'Stock & Pricing' },
  { id: 'tc-condition', label: 'Condition' },
  { id: 'tc-emi', label: 'Payments & EMI' },
  { id: 'tc-warranty', label: 'Warranty & Repair' },
  { id: 'tc-returns', label: 'Returns' },
  { id: 'tc-usage', label: 'Usage' },
  { id: 'tc-modify', label: 'Modifications' },
];

export default function PoliciesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') === 'terms' ? 'terms' : 'policies';
  const [activeTab, setActiveTab] = useState(initialTab);
  const [activeSection, setActiveSection] = useState(
    initialTab === 'terms' ? 'tc-stock' : 'warranty',
  );

  useEffect(() => {
    const paramTab = searchParams.get('tab') === 'terms' ? 'terms' : 'policies';
    setActiveTab(paramTab);
    setActiveSection(paramTab === 'terms' ? 'tc-stock' : 'warranty');
  }, [searchParams]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeTab]);

  const handleTabSwitch = (tab) => {
    setActiveTab(tab);
    if (tab === 'terms') {
      setSearchParams({ tab: 'terms' });
      setActiveSection('tc-stock');
    } else {
      setSearchParams({});
      setActiveSection('warranty');
    }
  };

  const handleJump = (id) => {
    setActiveSection(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const quickLinks = activeTab === 'terms' ? TERMS_SECTIONS : POLICY_SECTIONS;

  return (
    <div className="bg-white min-h-screen">
      {/* Page Header + Prominent 2-Tab Switcher */}
      <section className="border-b border-[#E5E5E5] bg-[#F5F5F7]">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-black hover:text-[#1428A0] transition-colors mb-4"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Home</span>
          </Link>

          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#1428A0]">
            Official Store Guidelines
          </p>
          <h1 className="mt-1.5 font-display text-2xl sm:text-4xl font-extrabold tracking-[-0.025em] text-black">
            {activeTab === 'terms'
              ? 'MAX MOBILES – Terms & Conditions'
              : 'MAX MOBILES — Store Policies & Customer Guidelines'}
          </h1>

          {/* Two Prominent Switchable Tabs */}
          <div
            role="tablist"
            aria-label="Policy documents"
            className="mt-6 inline-flex flex-wrap gap-2 rounded-2xl sm:rounded-full bg-white border border-[#E5E5E5] p-1.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'policies'}
              onClick={() => handleTabSwitch('policies')}
              className={`rounded-full px-5 py-2.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                activeTab === 'policies'
                  ? 'bg-black text-white'
                  : 'bg-transparent text-[#555555] hover:text-black'
              }`}
            >
              Store Policies &amp; Warranty
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'terms'}
              onClick={() => handleTabSwitch('terms')}
              className={`rounded-full px-5 py-2.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                activeTab === 'terms'
                  ? 'bg-black text-white'
                  : 'bg-transparent text-[#555555] hover:text-black'
              }`}
            >
              Terms &amp; Conditions
            </button>
          </div>
        </div>
      </section>

      {/* Sticky Quick-Jump Navigation Bar */}
      <div className="sticky top-16 z-30 border-b border-[#E5E5E5] bg-white/95 backdrop-blur-md">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Policy sections"
            className="flex items-center gap-2 overflow-x-auto no-scrollbar py-3"
          >
            {quickLinks.map((sec) => {
              const isActive = activeSection === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => handleJump(sec.id)}
                  className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-black border-black text-white'
                      : 'bg-[#F5F5F7] border-[#E5E5E5] text-black hover:border-black/40'
                  }`}
                >
                  {sec.label}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* TAB 1: Store Policies & Warranty */}
      {activeTab === 'policies' && (
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6 animate-fade-in">
          {/* 1. Warranty Policy */}
          <article
            id="warranty"
            className="scroll-mt-32 rounded-3xl bg-[#F5F5F7] border border-[#E5E5E5] p-6 sm:p-8 space-y-4"
          >
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-black">
                1. Warranty Policy
              </h2>
              <p className="mt-1 text-sm font-semibold italic text-[#1428A0]">
                One-Day Checking Warranty
              </p>
            </div>
            <ul className="list-disc pl-5 space-y-2 text-sm sm:text-[15px] text-[#555555] leading-relaxed">
              <li>All eligible devices come with a one-day checking warranty from the date of purchase covering existing functional issues only.</li>
              <li>Physical damage, accidental damage, water damage, misuse, or unauthorized repairs are not covered.</li>
              <li>Original purchase invoice and device IMEI/serial number are required.</li>
              <li>Subject to inspection and verification by MAX MOBILES.</li>
            </ul>
          </article>

          {/* 2. Return, Replacement & Refund Policy */}
          <article
            id="returns"
            className="scroll-mt-32 rounded-3xl bg-white border border-[#E5E5E5] p-6 sm:p-8 space-y-4"
          >
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-black">
                2. Return, Replacement &amp; Refund Policy
              </h2>
              <p className="mt-1 text-sm font-semibold italic text-[#1428A0]">
                1-Day Return Window
              </p>
            </div>
            <ul className="list-disc pl-5 space-y-2 text-sm sm:text-[15px] text-[#555555] leading-relaxed">
              <li>Must report and request a return within one day of purchase.</li>
              <li>Device must be in the same physical condition as purchased with all original accessories, packaging (if provided), and purchase invoice.</li>
              <li>New scratches, dents, physical/water damage, or missing accessories void eligibility.</li>
              <li>All iCloud, Google, and personal account locks must be removed.</li>
              <li>Subject to inspection and approval by MAX MOBILES.</li>
            </ul>
          </article>

          {/* 3. Exchange & Buyback Policy */}
          <article
            id="exchange"
            className="scroll-mt-32 rounded-3xl bg-[#F5F5F7] border border-[#E5E5E5] p-6 sm:p-8 space-y-5"
          >
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-black">
                3. Exchange &amp; Buyback Policy
              </h2>
              <p className="mt-2 text-sm sm:text-[15px] text-[#555555] leading-relaxed">
                Based on condition and market value.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-bold italic text-black mb-2">Device Inspection:</h3>
                <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-[15px] text-[#555555]">
                  <li>Display &amp; touchscreen, body/scratches/dents, battery health &amp; performance, Face ID/fingerprint/hardware, network connectivity &amp; IMEI status.</li>
                </ul>
              </div>

              <div>
                <h3 className="text-sm font-bold italic text-black mb-2">Ownership Verification:</h3>
                <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-[15px] text-[#555555]">
                  <li>Valid government-issued ID required; declaration of rightful ownership may be required; lost, stolen, or blacklisted devices not accepted.</li>
                </ul>
              </div>

              <div>
                <h3 className="text-sm font-bold italic text-black mb-2">Data Protection:</h3>
                <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-[15px] text-[#555555]">
                  <li>Customers must back up personal data, remove personal accounts/screen locks, and factory-reset before handover. Final value determined after physical inspection.</li>
                </ul>
              </div>
            </div>
          </article>

          {/* 4. Pricing, Payment & EMI Policy */}
          <article
            id="payment-emi"
            className="scroll-mt-32 rounded-3xl bg-white border border-[#E5E5E5] p-6 sm:p-8 space-y-4"
          >
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-black">
              4. Pricing, Payment &amp; EMI Policy
            </h2>
            <ul className="list-disc pl-5 space-y-2 text-sm sm:text-[15px] text-[#555555] leading-relaxed">
              <li>Transparent pricing communicated on website or by sales team; additional charges communicated before payment; prices may change based on market conditions and availability.</li>
              <li>
                <strong className="text-black">Accepted methods:</strong> Cash, UPI, Debit &amp; Credit Cards, Bank Transfer.
              </li>
              <li>EMI availability depends on the bank/financial partner (down payment, interest rates, processing fees, and eligibility determined by the institution).</li>
            </ul>
          </article>

          {/* 5. Shipping, Delivery & Store Pickup Policy */}
          <article
            id="delivery"
            className="scroll-mt-32 rounded-3xl bg-[#F5F5F7] border border-[#E5E5E5] p-6 sm:p-8 space-y-4"
          >
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-black">
              5. Shipping, Delivery &amp; Store Pickup Policy
            </h2>
            <ul className="list-disc pl-5 space-y-2 text-sm sm:text-[15px] text-[#555555] leading-relaxed">
              <li>Store pickup daily 10:00 AM – 10:00 PM.</li>
              <li>Local delivery available in selected areas of OMR and Chennai (availability, time, and any charges confirmed during processing; return shipping charges communicated during returns).</li>
              <li>Orders confirmed only via official phone call, WhatsApp message, or payment confirmation.</li>
            </ul>
          </article>

          {/* 6. Privacy Policy & Terms of Use */}
          <article
            id="privacy-terms"
            className="scroll-mt-32 rounded-3xl bg-white border border-[#E5E5E5] p-6 sm:p-8 space-y-4"
          >
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-black">
              6. Privacy Policy &amp; Terms of Use
            </h2>
            <ul className="list-disc pl-5 space-y-2 text-sm sm:text-[15px] text-[#555555] leading-relaxed">
              <li>We collect customer name, contact number, email address, delivery address (when required), and order/transaction info to process orders/enquiries, send updates, provide support, and improve services.</li>
              <li>Data is never sold to third parties (shared only with relevant service providers when necessary or legally required). Customers may request access, correction, or deletion.</li>
              <li>
                <strong className="text-black">Stock &amp; pricing disclaimer:</strong> prices, specs, and availability may change without prior notice.
              </li>
            </ul>
          </article>

          {/* 7. Customer Support & Grievance Redressal */}
          <article
            id="support"
            className="scroll-mt-32 rounded-3xl bg-[#F5F5F7] border border-[#E5E5E5] p-6 sm:p-8 space-y-4"
          >
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-black">
              7. Customer Support &amp; Grievance Redressal
            </h2>

            <ul className="space-y-2.5 text-sm sm:text-[15px] text-[#555555] leading-relaxed">
              <li>
                <strong className="text-black">Business Name:</strong> MAX MOBILES
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-[#1428A0] shrink-0 mt-1" />
                <span>
                  <strong className="text-black">Business Address:</strong> {STORE_ADDRESS_OMR}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Clock className="h-4 w-4 text-[#1428A0] shrink-0 mt-1" />
                <span>
                  <strong className="text-black">Store Timings:</strong> {STORE_HOURS_DAILY}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Phone className="h-4 w-4 text-[#1428A0] shrink-0 mt-1" />
                <span>
                  <strong className="text-black">Customer Support:</strong>{' '}
                  <a
                    href={ADMIN_PHONE_TEL}
                    className="font-semibold text-black hover:text-[#1428A0] underline-offset-2 hover:underline"
                  >
                    {ADMIN_PHONE_DISPLAY}
                  </a>
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Mail className="h-4 w-4 text-[#1428A0] shrink-0 mt-1" />
                <span>
                  <strong className="text-black">Email:</strong>{' '}
                  <a
                    href={`mailto:${SUPPORT_EMAIL}`}
                    className="font-semibold text-black hover:text-[#1428A0] underline-offset-2 hover:underline"
                  >
                    {SUPPORT_EMAIL}
                  </a>
                </span>
              </li>
              <li>
                <strong className="text-black">Grievance Officer:</strong> Customer Grievance Officer — reachable via the same official email and contact number above. Every complaint receives a reference/ticket number and is worked toward resolution within the applicable timeframe.
              </li>
            </ul>
          </article>

          {/* Closing Statement */}
          <div className="rounded-3xl bg-black text-white px-6 py-8 text-center">
            <p className="font-display text-sm sm:text-base font-bold tracking-wide">
              &ldquo;MAX MOBILES – Your Trusted Destination for New &amp; Pre-Owned Devices. Thank you for choosing MAX MOBILES!&rdquo;
            </p>
          </div>
        </div>
      )}

      {/* TAB 2: Terms & Conditions */}
      {activeTab === 'terms' && (
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6 animate-fade-in">
          {/* 1. Stock & Pricing Policy */}
          <article
            id="tc-stock"
            className="scroll-mt-32 rounded-3xl bg-[#F5F5F7] border border-[#E5E5E5] p-6 sm:p-8 space-y-3"
          >
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-black">
              1. Stock &amp; Pricing Policy
            </h2>
            <p className="text-sm sm:text-[15px] text-[#555555] leading-relaxed">
              Product prices, offers, and stock availability may change daily without prior notice. Displaying a product on our website does not guarantee availability or reservation. Orders are confirmed only after verification by MAX MOBILES through phone call, WhatsApp, or advance payment.
            </p>
          </article>

          {/* 2. Product Description & Condition */}
          <article
            id="tc-condition"
            className="scroll-mt-32 rounded-3xl bg-white border border-[#E5E5E5] p-6 sm:p-8 space-y-3"
          >
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-black">
              2. Product Description &amp; Condition
            </h2>
            <p className="text-sm sm:text-[15px] text-[#555555] leading-relaxed">
              Product images are for reference purposes only. Actual product condition, battery health, colour, specifications, and included accessories will be verified at the store or shared via WhatsApp before purchase. Customers should confirm all details before payment.
            </p>
          </article>

          {/* 3. Payments & EMI Policy */}
          <article
            id="tc-emi"
            className="scroll-mt-32 rounded-3xl bg-[#F5F5F7] border border-[#E5E5E5] p-6 sm:p-8 space-y-4"
          >
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-black">
              3. Payments &amp; EMI Policy
            </h2>
            <p className="text-sm sm:text-[15px] text-[#555555] leading-relaxed">
              Full payment must be completed before product handover or dispatch. Bajaj EMI facilities are available only for eligible customers who provide valid Chennai address proof.
            </p>
            <div>
              <p className="text-sm font-bold text-black mb-2">Required documents:</p>
              <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-[15px] text-[#555555]">
                <li>Aadhaar Card with Chennai address.</li>
                <li>PAN Card.</li>
                <li>Valid Gas Bill as address proof.</li>
              </ul>
            </div>
            <p className="text-sm sm:text-[15px] text-[#555555] leading-relaxed">
              EMI approval is subject to Bajaj Finance eligibility, document verification, and applicable terms. MAX MOBILES does not guarantee EMI approval.
            </p>
          </article>

          {/* 4. Warranty & Repair Policy */}
          <article
            id="tc-warranty"
            className="scroll-mt-32 rounded-3xl bg-white border border-[#E5E5E5] p-6 sm:p-8 space-y-3"
          >
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-black">
              4. Warranty &amp; Repair Policy
            </h2>
            <p className="text-sm sm:text-[15px] text-[#555555] leading-relaxed">
              Warranty coverage is limited to internal hardware defects covered under the applicable store or brand warranty. Physical damage, water damage, cracked screens, accidental damage, software misuse, and repairs carried out by unauthorised third parties are not covered. Original purchase invoice required.
            </p>
          </article>

          {/* 5. Returns, Replacements & Exchanges */}
          <article
            id="tc-returns"
            className="scroll-mt-32 rounded-3xl bg-[#F5F5F7] border border-[#E5E5E5] p-6 sm:p-8 space-y-3"
          >
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-black">
              5. Returns, Replacements &amp; Exchanges
            </h2>
            <p className="text-sm sm:text-[15px] text-[#555555] leading-relaxed">
              Report eligible issues within the specified return or checking warranty period. Products must be returned in original condition with purchase invoice and all supplied accessories. Physical damage, water damage, scratches after purchase, and missing accessories may result in rejection. Replacement or repair follows applicable store policy.
            </p>
          </article>

          {/* 6. Website Usage & Customer Responsibilities */}
          <article
            id="tc-usage"
            className="scroll-mt-32 rounded-3xl bg-white border border-[#E5E5E5] p-6 sm:p-8 space-y-3"
          >
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-black">
              6. Website Usage &amp; Customer Responsibilities
            </h2>
            <p className="text-sm sm:text-[15px] text-[#555555] leading-relaxed">
              Customers must not copy, reproduce, distribute, or misuse any website content, product images, descriptions, or branding belonging to MAX MOBILES. Submitting fake enquiries, misleading information, or fraudulent orders is strictly prohibited.
            </p>
          </article>

          {/* 7. Right to Modify Terms & Conditions */}
          <article
            id="tc-modify"
            className="scroll-mt-32 rounded-3xl bg-[#F5F5F7] border border-[#E5E5E5] p-6 sm:p-8 space-y-3"
          >
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-black">
              7. Right to Modify Terms &amp; Conditions
            </h2>
            <p className="text-sm sm:text-[15px] text-[#555555] leading-relaxed">
              MAX MOBILES reserves the right to modify product prices, offers, stock information, policies, and these Terms &amp; Conditions at any time without prior notice. Updated terms apply once published on the website.
            </p>
          </article>

          {/* Closing Statement */}
          <div className="rounded-3xl bg-black text-white px-6 py-8 text-center">
            <p className="font-display text-sm sm:text-base font-bold tracking-wide">
              &ldquo;MAX MOBILES — Your Trusted Destination for New &amp; Pre-Owned Mobiles, Laptops, Cameras &amp; Tablets.&rdquo;
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
