"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { Plus, Minus } from "lucide-react";
import { useTranslations } from "next-intl";

interface FAQ {
  question: string;
  answer: string;
}



export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const t = useTranslations('FAQ');

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section className="py-12" style={{ backgroundColor: 'hsl(var(--background))' }}>
      <div className="container mx-auto px-4 sm:px-6 lg:px-12">
        <div className="max-w-7xl mx-auto">

          {/* Section Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <p className="font-semibold text-sm uppercase tracking-wider mb-4" style={{ color: 'hsl(var(--primary))' }}>
              {t('badge')}
            </p>
            <h2 className="text-4xl lg:text-5xl font-bold" style={{ color: 'hsl(var(--text))' }}>
              {t('title')}
            </h2>
          </motion.div>

          {/* FAQ Items */}
          <div className="space-y-4">
            {(t.raw('items') as FAQ[]).map((faq, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="rounded-2xl overflow-hidden border" style={{ backgroundColor: 'hsl(var(--surface))', borderColor: 'hsl(var(--surface))' }}
              >
                {/* Question */}
                <button
                  onClick={() => toggleFAQ(index)}
                  aria-expanded={openIndex === index}
                  aria-controls={`faq-answer-${index}`}
                  className="w-full px-6 py-5 flex items-center justify-between text-left transition-colors" style={{ backgroundColor: openIndex === index ? 'hsl(var(--surface))' : undefined }}
                >
                  <div className="flex items-center gap-4">
                    <span className="font-bold text-lg" style={{ color: 'hsl(var(--primary))' }}>
                      {String(index + 1).padStart(2, '0')}.
                    </span>
                    <span className="font-semibold text-lg" style={{ color: 'hsl(var(--text))' }}>
                      {faq.question}
                    </span>
                  </div>

                  <div className="flex-shrink-0 ml-4">
                    {openIndex === index ? (
                      <Minus className="w-5 h-5" style={{ color: 'hsl(var(--primary))' }} aria-hidden="true" />
                    ) : (
                      <Plus className="w-5 h-5" style={{ color: 'hsl(var(--text-secondary))' }} aria-hidden="true" />
                    )}
                  </div>
                </button>

                {/* Answer */}
                <motion.div
                  id={`faq-answer-${index}`}
                  initial={false}
                  animate={{
                    height: openIndex === index ? "auto" : 0,
                    opacity: openIndex === index ? 1 : 0
                  }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <div className="px-6 pb-5 pl-[4.5rem]">
                    {/* Capped at a readable measure; at full width lines ran ~136 characters. */}
                    <p className="leading-relaxed max-w-prose" style={{ color: 'hsl(var(--text-secondary))' }}>
                      {faq.answer}
                    </p>
                  </div>
                </motion.div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
