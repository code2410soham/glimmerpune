import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp } from 'lucide-react';

export function ScrollToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 560);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll back to top"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.25 }}
          className="fixed bottom-20 right-5 z-30 hidden h-11 w-11 items-center justify-center rounded-xl border border-gold/50 bg-espresso text-ivory shadow-[0_10px_28px_rgba(41,32,25,0.22)] transition-colors hover:bg-plum md:bottom-6 md:flex"
        >
          <ArrowUp className="h-4 w-4 text-gold" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
