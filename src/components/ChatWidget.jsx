import { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  MessageCircle,
  X,
  Send,
  Sparkles,
  Image as ImageIcon,
  ArrowRight,
  Loader2,
  Phone,
} from 'lucide-react';
import { formatPriceINR, getProductPricing, parsePrice } from '../lib/catalog.js';
import { ADMIN_WHATSAPP_NUMBER, ADMIN_PHONE_TEL } from '../config/store.js';

const QUICK_PROMPTS = [
  'iPhone stock',
  'EMI options?',
  'Shop location?',
  'Warranty & Exchange',
];

const BRAND_ALIAS_MAP = {
  iphone: ['apple', 'iphone'],
  apple: ['apple', 'iphone', 'ipad'],
  samsung: ['samsung', 'galaxy'],
  oneplus: ['oneplus', 'one plus'],
  xiaomi: ['xiaomi', 'redmi', 'mi', 'poco'],
  redmi: ['redmi', 'xiaomi', 'mi'],
  vivo: ['vivo'],
  oppo: ['oppo'],
  realme: ['realme'],
  nothing: ['nothing', 'cmf'],
  google: ['google', 'pixel'],
  pixel: ['pixel', 'google'],
  sony: ['sony'],
  dell: ['dell'],
};

const STOP_WORDS = new Set([
  'show',
  'me',
  'find',
  'do',
  'you',
  'have',
  'any',
  'in',
  'stock',
  'available',
  'phones',
  'phone',
  'mobiles',
  'mobile',
  'price',
  'for',
  'the',
  'a',
  'an',
  'please',
  'looking',
  'want',
  'need',
  'with',
  'under',
  'below',
  'less',
  'than',
  'above',
  'over',
  'between',
  'and',
  'rs',
  'inr',
  'budget',
  'around',
  'is',
  'are',
  'what',
]);

function parsePriceToken(raw) {
  if (!raw) return null;
  const cleaned = raw.replace(/[₹,\s]/g, '').toLowerCase();
  if (cleaned.endsWith('k')) {
    const val = parseFloat(cleaned.slice(0, -1));
    return Number.isNaN(val) ? null : val * 1000;
  }
  const val = parsePrice(cleaned);
  return val > 0 ? val : null;
}

function searchCatalog(query, products) {
  const lower = query.toLowerCase();
  let maxPrice = null;
  let minPrice = null;

  const betweenMatch = lower.match(
    /between\s+₹?\s*([\d,]+(?:\.\d+)?k?)\s+and\s+₹?\s*([\d,]+(?:\.\d+)?k?)/,
  );
  if (betweenMatch) {
    minPrice = parsePriceToken(betweenMatch[1]);
    maxPrice = parsePriceToken(betweenMatch[2]);
  } else {
    const underMatch = lower.match(
      /(?:under|below|less than|within|upto|up to|max)\s+₹?\s*([\d,]+(?:\.\d+)?k?)/,
    );
    if (underMatch) maxPrice = parsePriceToken(underMatch[1]);

    const aboveMatch = lower.match(
      /(?:above|over|more than|min)\s+₹?\s*([\d,]+(?:\.\d+)?k?)/,
    );
    if (aboveMatch) minPrice = parsePriceToken(aboveMatch[1]);
  }

  const rawTokens = lower
    .replace(/₹/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((token) => token.length > 1 && !STOP_WORDS.has(token))
    .filter((token) => !/^\d+(?:\.\d+)?k?$/.test(token));

  const hasCriteria = maxPrice !== null || minPrice !== null || rawTokens.length > 0;
  if (!hasCriteria) return { matched: [], hasCriteria: false, minPrice, maxPrice };

  const matched = products.filter((product) => {
    const { sellingPrice: price } = getProductPricing(product);
    if (maxPrice !== null && price > maxPrice) return false;
    if (minPrice !== null && price < minPrice) return false;

    if (rawTokens.length === 0) return true;

    const haystack = [
      product.name,
      product.brand,
      product.category,
      product.storage,
      product.colour,
      product.condition,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    return rawTokens.every((token) => {
      const aliases = BRAND_ALIAS_MAP[token];
      if (aliases) return aliases.some((a) => haystack.includes(a));
      return haystack.includes(token);
    });
  });

  return { matched, hasCriteria: true, minPrice, maxPrice };
}

function getLocalFaqReply(lower) {
  if (/bajaj|emi|installment|monthly|aadhaar|pan|gas bill/.test(lower)) {
    return {
      text: 'Bajaj EMI & partner EMI options are available for eligible customers with valid Chennai address proof. Required documents: Aadhaar Card (Chennai address), PAN Card, and a valid Gas Bill as address proof. Approval depends on Bajaj Finance eligibility.',
      policiesLink: '/policies?tab=terms',
    };
  }
  if (/payment|pay|upi|card|cash|bank|qr|fraud|scam|website payment/.test(lower)) {
    return {
      text: 'We accept Cash, UPI, Debit/Credit Cards, and Bank Transfer. For your security against payment fraud, we do NOT accept payments directly on the website—reserve your order on /cart and our team will confirm stock and share our official verified QR code on WhatsApp.',
      policiesLink: '/policies',
    };
  }
  if (/return|refund|replace|window|icloud|google lock/.test(lower)) {
    return {
      text: 'We offer a 1-day return window from purchase. The device must be in the same physical condition with all original accessories, packaging (if provided), original invoice, and all iCloud/Google locks removed (subject to inspection).',
      policiesLink: '/policies',
    };
  }
  if (/warranty|guarantee|checking/.test(lower)) {
    return {
      text: 'All eligible devices come with a 1-day checking warranty covering existing functional issues (physical, water, or accidental damage is excluded; original invoice & IMEI required). Individual devices may also include extra store or brand warranty shown on their product page.',
      policiesLink: '/policies',
    };
  }
  if (/exchange|buyback|trade[\s-]?in|sell my|old phone/.test(lower)) {
    return {
      text: 'Yes! Exchange & buyback value is based on physical inspection (display, body, battery health, Face ID/fingerprint, network/IMEI). Please bring a valid government ID, back up your data, and factory-reset the device before handover.',
      policiesLink: '/policies',
    };
  }
  if (/battery|cycle count|health/.test(lower)) {
    return {
      text: 'For Apple / iPhone devices, Battery Health and Cycle Count are shown directly on the product detail page whenever available.',
    };
  }
  if (/condition|grade|super|good|fair/.test(lower)) {
    return {
      text: 'We grade pre-owned devices into three clear tiers: Super (90%–100%), Good (50%–89%), and Fair (<45%). Each product page highlights its exact grade and what it covers.',
    };
  }
  if (/polic|terms|guideline|privacy/.test(lower)) {
    return {
      text: 'You can read our complete Store Policies & Warranty as well as Terms & Conditions anytime on our Policies page.',
      policiesLink: '/policies',
    };
  }
  if (/location|address|map|where|hour|timing|open|close|visit|contact|deliver|pickup|shipping|omr|chennai|thoraipakkam/.test(lower)) {
    return {
      text: 'Store pickup is available daily from 10:00 AM – 10:00 PM at MAX MOBILES, 399A, OMR Main Road, OMR Service Road, Chennai – 600096. Local delivery is available in selected areas of OMR and Chennai. Orders are confirmed only via official call, WhatsApp, or payment confirmation.',
      policiesLink: '/policies',
    };
  }
  if (/^(hi|hello|hey|vanakkam)\b/.test(lower)) {
    return {
      text: "Hi! I'm MaxBot. Ask me to find phones (like 'iPhone stock' or 'under 25000'), or ask about warranty, returns, exchange, Bajaj EMI, delivery, or store hours!",
    };
  }
  return null;
}

async function askGeminiIfConfigured(userText, products) {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) return null;

  const catalogSummary =
    products.length > 0
      ? products
          .slice(0, 20)
          .map(
            (p) =>
              `- ${p.name} (${p.brand || 'Device'}, ${p.storage || 'N/A'}, ${p.colour || 'N/A'}, ${p.condition || 'Condition not listed'}) — ${formatPriceINR(p.price)}, stock: ${p.stock ?? 0}`,
          )
          .join('\n')
      : 'No live devices uploaded right now.';

  const systemInstruction = `You are the friendly retail assistant for MAX MOBILES, a mobiles and gadgets shop on OMR, Chennai.
Keep replies concise (2-3 short sentences), helpful, and grounded ONLY in the live inventory and facts below. Never invent phone numbers, street addresses, or products not in the list.
Facts:
- Every device is quality-checked before listing.
- Store warranty is available on eligible devices (exact terms confirmed in-store).
- Old phone exchange / trade-in is supported in-store.
- Payments: UPI, cards, and cash in-store; ask team about eligible EMI options.
Live Inventory:
${catalogSummary}`;

  try {
    const response = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/interactions',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          model: 'gemini-3.8-flash',
          system_instruction: systemInstruction,
          input: userText,
        }),
      },
    );

    if (!response.ok) return null;
    const data = await response.json();
    const outputs = Array.isArray(data?.outputs) ? data.outputs : [];
    const textOutput = [...outputs].reverse().find((item) => item?.type === 'text');
    return textOutput?.text?.trim() || null;
  } catch {
    return null;
  }
}

const WELCOME_MESSAGE = {
  id: 'welcome',
  role: 'assistant',
  text: "Hi! Looking for a specific phone or budget? Try asking for 'iPhone', 'Samsung', or 'under ₹25,000' — I'll check Today's Stock live.",
  products: [],
};

export default function ChatWidget({ products = [] }) {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [showCallout, setShowCallout] = useState(true);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const endRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
      inputRef.current?.focus();
    }
  }, [isOpen, messages]);

  // Keep /admin uncluttered
  if (location.pathname.startsWith('/admin')) {
    return null;
  }

  const sendMessage = async (rawText) => {
    const text = (rawText ?? input).trim();
    if (!text || sending) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
      products: [],
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);

    const lower = text.toLowerCase();

    // 1. Check live FAQ instant answers
    const faqReply = getLocalFaqReply(lower);

    // 2. Check live Supabase catalog search
    const { matched, hasCriteria, minPrice, maxPrice } = searchCatalog(text, products);

    let replyText = '';
    let replyProducts = [];
    let replyPoliciesLink = null;
    let showFallbackActions = false;

    if (matched.length > 0 && hasCriteria) {
      const priceNote =
        maxPrice !== null && minPrice !== null
          ? ` between ${formatPriceINR(minPrice)} and ${formatPriceINR(maxPrice)}`
          : maxPrice !== null
            ? ` under ${formatPriceINR(maxPrice)}`
            : minPrice !== null
              ? ` above ${formatPriceINR(minPrice)}`
              : '';
      replyText = `I found ${matched.length} matching device${matched.length === 1 ? '' : 's'}${priceNote} in Today's Stock:`;
      replyProducts = matched.slice(0, 4);
    } else if (faqReply) {
      replyText = faqReply.text;
      replyPoliciesLink = faqReply.policiesLink || null;
    } else {
      // 3. Optional Gemini API hook (falls back cleanly if unset or fails)
      const aiReply = await askGeminiIfConfigured(text, products);
      if (aiReply) {
        replyText = aiReply;
      } else if (hasCriteria && products.length > 0) {
        replyText =
          "I couldn't find an exact match in Today's Stock right now. Here's what's currently available, or reach out to our store team directly:";
        replyProducts = products.slice(0, 3);
        showFallbackActions = true;
      } else {
        replyText =
          "I'm not 100% sure about that—our store team can help you directly! Call us during store hours (10:00 AM – 10:00 PM daily) or message us on WhatsApp.";
        showFallbackActions = true;
      }
    }

    setMessages((prev) => [
      ...prev,
      {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: replyText,
        products: replyProducts,
        policiesLink: replyPoliciesLink,
        showActions: showFallbackActions,
      },
    ]);
    setSending(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end gap-3">
      {/* Chat Panel */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="MaxBot Assistant"
          className="w-[calc(100vw-2rem)] sm:w-[370px] max-h-[540px] flex flex-col overflow-hidden rounded-3xl bg-white border border-[#E5E5E5] shadow-[0_24px_60px_rgba(0,0,0,0.16)] animate-fade-up"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 px-5 py-4 bg-black text-white">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15">
                <Sparkles className="h-4 w-4 text-white" />
                <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-black" />
              </div>
              <div className="min-w-0">
                <p className="font-display text-sm font-bold leading-tight truncate">
                  MaxBot
                </p>
                <p className="text-[11px] text-white/70 truncate">
                  Live stock &amp; store help
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
              className="flex h-8 w-8 items-center justify-center rounded-full text-white/80 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-[#F7F7F7]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-black text-white rounded-br-sm'
                      : 'bg-white border border-[#E5E5E5] text-black rounded-bl-sm'
                  }`}
                >
                  {msg.text}
                  {msg.policiesLink && (
                    <div className="mt-2 pt-2 border-t border-[#E5E5E5]">
                      <Link
                        to={msg.policiesLink}
                        onClick={() => setIsOpen(false)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#1428A0] hover:underline"
                      >
                        <span>View Store Policies &amp; Terms</span>
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  )}
                  {msg.showActions && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      <a
                        href={ADMIN_PHONE_TEL}
                        className="inline-flex items-center gap-1.5 rounded-full bg-black hover:bg-[#1428A0] px-3 py-1.5 text-[11px] font-semibold text-white transition-colors"
                      >
                        <Phone className="h-3 w-3" />
                        <span>Call Store</span>
                      </a>
                      <a
                        href={`https://wa.me/${ADMIN_WHATSAPP_NUMBER}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#128C7E] hover:bg-[#0E7468] px-3 py-1.5 text-[11px] font-semibold text-white transition-colors"
                      >
                        <MessageCircle className="h-3 w-3" />
                        <span>WhatsApp Us</span>
                      </a>
                    </div>
                  )}
                </div>

                {/* Clickable product matches linking to /product/:id */}
                {msg.products?.length > 0 && (
                  <div className="mt-2 w-[92%] space-y-2">
                    {msg.products.map((product) => (
                      <Link
                        key={product.id}
                        to={`/product/${product.id}`}
                        state={{ product }}
                        onClick={() => setIsOpen(false)}
                        className="flex items-center gap-3 rounded-2xl bg-white border border-[#E5E5E5] hover:border-[#1428A0] p-2.5 transition-all shadow-xs group"
                      >
                        <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[#F5F5F7] border border-[#E5E5E5] flex items-center justify-center">
                          {product.image_url || product.image_urls?.[0] ? (
                            <img
                              src={product.image_url || product.image_urls[0]}
                              alt={product.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <ImageIcon className="h-4 w-4 text-[#A1A1AA]" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-black truncate group-hover:text-[#1428A0] transition-colors">
                            {product.name}
                          </p>
                          <p className="text-xs font-semibold text-[#555555]">
                            {formatPriceINR(getProductPricing(product).sellingPrice)}
                          </p>
                        </div>
                        <ArrowRight className="h-3.5 w-3.5 text-[#555555] group-hover:text-[#1428A0] shrink-0 mr-1 transition-transform group-hover:translate-x-0.5" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {sending && (
              <div className="flex items-center gap-2 text-xs text-[#555555] px-1">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#1428A0]" />
                Thinking...
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Quick Suggestion Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar px-4 py-2.5 bg-white border-t border-[#E5E5E5]">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => sendMessage(prompt)}
                className="shrink-0 whitespace-nowrap rounded-full bg-[#F5F5F7] border border-[#E5E5E5] hover:border-[#1428A0] hover:text-[#1428A0] px-3 py-1 text-[11px] font-medium text-black transition-colors cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 px-3 py-3 bg-white border-t border-[#E5E5E5]"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about a phone or warranty..."
              aria-label="Ask MAX MOBILES assistant"
              className="flex-1 rounded-full bg-[#F5F5F7] border border-transparent focus:border-[#1428A0] focus:bg-white px-4 py-2 text-sm text-black placeholder-[#555555] focus:outline-none transition-colors"
            />
            <button
              type="submit"
              disabled={!input.trim() || sending}
              aria-label="Send message"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-black text-white hover:bg-[#1428A0] disabled:opacity-40 transition-colors cursor-pointer"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {/* Samsung-style Floating Bubble + Callout */}
      <div className="flex items-center gap-2.5">
        {!isOpen && showCallout && (
          <div className="hidden sm:flex items-center gap-2 rounded-full bg-white border border-[#E5E5E5] pl-4 pr-2 py-2 shadow-[0_10px_30px_rgba(0,0,0,0.12)] animate-fade-in">
            <button
              type="button"
              onClick={() => setIsOpen(true)}
              className="text-xs font-semibold text-black hover:text-[#1428A0] transition-colors whitespace-nowrap cursor-pointer"
            >
              Check for special offers, chat with us
            </button>
            <button
              type="button"
              onClick={() => setShowCallout(false)}
              aria-label="Dismiss chat prompt"
              className="flex h-5 w-5 items-center justify-center rounded-full text-[#555555] hover:bg-[#F5F5F7] hover:text-black transition-colors cursor-pointer"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label={isOpen ? 'Close chat assistant' : 'Open chat assistant'}
          aria-expanded={isOpen}
          className="relative flex h-14 w-14 items-center justify-center rounded-full bg-black text-white shadow-[0_14px_34px_rgba(0,0,0,0.24)] hover:bg-[#1428A0] hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1428A0] focus-visible:ring-offset-2"
        >
          {isOpen ? (
            <X className="h-6 w-6" />
          ) : (
            <>
              <MessageCircle className="h-6 w-6" />
              <span
                aria-hidden="true"
                className="absolute top-2.5 right-2.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-black"
              />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
