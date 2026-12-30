import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useReveal } from '../hooks/useReveal.js';

const FAQ_ITEMS = [
  {
    question: 'Do you offer exchange?',
    answer:
      'Yes, bring your old smartphone to our Thoraipakkam store for an instant check and best exchange value toward your next upgrade.',
  },
  {
    question: 'Is warranty included?',
    answer:
      'Yes, every device is quality-checked before sale; ask our team in-store or on WhatsApp for exact warranty details on your chosen model.',
  },
  {
    question: 'Is EMI option available?',
    answer:
      'Yes, easy EMI options are available on eligible smartphones and gadgets. Ask our team in-store or on WhatsApp for monthly plan details.',
  },
  {
    question: 'Do you have delivery or store pickup?',
    answer:
      'You can walk in for same-day pickup at our Raju Nagar, Thoraipakkam store, or message us on WhatsApp to check local delivery options across OMR & Chennai.',
  },
  {
    question: 'How do I reserve a phone?',
    answer:
      "Tap the WhatsApp or Call icon in the floating deals dock with the model name, and we'll hold the stock for you.",
  },
];

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState(0);
  const { ref, visible } = useReveal();

  const handleToggle = (index) => {
    setOpenIndex((prev) => (prev === index ? -1 : index));
  };

  return (
    <section
      id="faq-section"
      ref={ref}
      aria-labelledby="faq-heading"
      className={`scroll-mt-20 border-t border-[#E5E5E5] bg-[#F5F5F7] reveal ${
        visible ? 'reveal-visible' : ''
      }`}
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="text-center mb-7 sm:mb-9">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#1428A0] mb-1.5">
            Quick Answers
          </p>
          <h2
            id="faq-heading"
            className="font-display text-2xl sm:text-3xl font-extrabold tracking-[-0.025em] text-black"
          >
            Frequently Asked Questions
          </h2>
        </div>

        <div className="rounded-3xl bg-white border border-[#E5E5E5] divide-y divide-[#E5E5E5] overflow-hidden shadow-[0_12px_36px_rgba(0,0,0,0.03)]">
          {FAQ_ITEMS.map((item, index) => {
            const isOpen = openIndex === index;
            const panelId = `faq-panel-${index}`;
            const buttonId = `faq-button-${index}`;

            return (
              <div key={item.question}>
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => handleToggle(index)}
                  className="w-full flex items-center justify-between gap-4 px-5 sm:px-7 py-4 sm:py-5 text-left hover:bg-[#FAFAFA] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1428A0]"
                >
                  <span className="font-display text-[15px] sm:text-base font-bold tracking-[-0.01em] text-black">
                    {item.question}
                  </span>
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
                      isOpen
                        ? 'bg-black border-black text-white rotate-180'
                        : 'bg-[#F5F5F7] border-[#E5E5E5] text-black'
                    }`}
                  >
                    <ChevronDown className="h-4 w-4" />
                  </span>
                </button>

                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                    isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="px-5 sm:px-7 pb-5 pt-0 text-sm text-[#555555] leading-relaxed max-w-2xl">
                      {item.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
