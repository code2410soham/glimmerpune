import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { FAQ_ITEMS } from '../../data/cafe';
import { InView } from '../motion/MotionPrimitives';

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);
  const prefersReduced = useReducedMotion();

  return (
    <section
      id="faq"
      aria-label="Frequently asked questions"
      className="border-t border-plum/12 bg-ivory py-20 text-espresso wood-grain-subtle sm:py-28"
    >
      <div className="mx-auto max-w-4xl px-5 sm:px-8 lg:px-12">
        <InView className="mb-10">
          <div className="mb-4 flex items-center gap-3 text-xs font-medium tracking-[0.2em] text-muted uppercase">
            <span aria-hidden="true" className="h-px w-8 bg-gold" />
            <span>Good to Know</span>
          </div>
          <h2 className="font-serif text-[clamp(2rem,3.6vw,3rem)] font-normal leading-tight text-espresso">
            Frequently asked
          </h2>
        </InView>

        <div className="divide-y divide-plum/15 border-y border-plum/15">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div key={item.id}>
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-answer-${item.id}`}
                  className="flex min-h-[56px] w-full items-center justify-between gap-4 py-5 text-left transition-colors hover:text-plum"
                >
                  <span className="font-serif text-xl font-normal text-espresso sm:text-2xl">
                    {item.question}
                  </span>
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-plum/20 text-gold transition-transform duration-300 ${
                      isOpen ? 'rotate-45 border-gold bg-plum/5' : ''
                    }`}
                  >
                    <Plus className="h-4 w-4" strokeWidth={1.6} />
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`faq-answer-${item.id}`}
                      initial={
                        prefersReduced ? { opacity: 1 } : { height: 0, opacity: 0 }
                      }
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={
                        prefersReduced ? { opacity: 0 } : { height: 0, opacity: 0 }
                      }
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="max-w-[65ch] pb-6 pr-8 text-sm leading-relaxed text-muted sm:text-[15px]">
                        {item.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
