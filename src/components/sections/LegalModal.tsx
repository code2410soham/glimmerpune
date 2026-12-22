import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { CAFE_INFO } from '../../data/cafe';

export type LegalDocType = 'privacy' | 'terms' | null;

interface LegalModalProps {
  doc: LegalDocType;
  onClose: () => void;
}

export function LegalModal({ doc, onClose }: LegalModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (doc) {
      window.addEventListener('keydown', onKey);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [doc, onClose]);

  return (
    <AnimatePresence>
      {doc && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={
            doc === 'privacy' ? 'Privacy Policy' : 'Terms of Use'
          }
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/85 p-4 sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-plum/20 bg-ivory p-6 text-espresso shadow-[0_24px_60px_rgba(0,0,0,0.4)] sm:p-9"
          >
            <div className="flex items-start justify-between gap-4 border-b border-plum/15 pb-4">
              <div>
                <p className="text-xs tracking-[0.16em] text-muted uppercase">
                  {CAFE_INFO.brandName} · India
                </p>
                <h2 className="mt-1 font-serif text-3xl text-espresso">
                  {doc === 'privacy'
                    ? 'Privacy Policy (DPDP Act, 2023)'
                    : 'Terms of Use'}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close legal document"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-plum/20 text-espresso hover:border-gold"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {doc === 'privacy' ? (
              <div className="mt-6 space-y-4 text-sm leading-relaxed text-muted">
                <p>
                  This Privacy Policy describes how{' '}
                  <strong className="text-espresso">{CAFE_INFO.brandName}</strong>{' '}
                  (Koregaon Park Annexe, Pune) handles personal data in
                  accordance with India’s{' '}
                  <strong className="text-espresso">
                    Digital Personal Data Protection Act, 2023 (DPDP Act)
                  </strong>
                  .
                </p>
                <h3 className="pt-2 font-serif text-xl text-espresso">
                  1. Data We Collect &amp; Purpose
                </h3>
                <p>
                  When you submit our enquiry form, we collect only the name,
                  email address, optional mobile number, and message you
                  voluntarily provide, solely to respond to your enquiry. We do
                  not set non-essential tracking or advertising cookies.
                </p>
                <h3 className="pt-2 font-serif text-xl text-espresso">
                  2. Retention &amp; Third-Party Services
                </h3>
                <p>
                  Enquiry details are retained only for as long as needed to
                  address your request. Embedded maps are provided by Google Maps
                  under Google’s privacy terms.
                </p>
                <h3 className="pt-2 font-serif text-xl text-espresso">
                  3. Your Rights &amp; Grievance Contact
                </h3>
                <p>
                  Under the DPDP Act 2023, you have the right to access,
                  correct, or request erasure of your personal data and withdraw
                  consent at any time. To exercise these rights, contact us via{' '}
                  <a
                    href={CAFE_INFO.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-gold"
                  >
                    {CAFE_INFO.instagramHandle}
                  </a>{' '}
                  or in person at {CAFE_INFO.address}.
                </p>
              </div>
            ) : (
              <div className="mt-6 space-y-4 text-sm leading-relaxed text-muted">
                <p>
                  By accessing this website for{' '}
                  <strong className="text-espresso">{CAFE_INFO.brandName}</strong>,
                  you agree to use it for lawful, personal, and informational
                  purposes.
                </p>
                <h3 className="pt-2 font-serif text-xl text-espresso">
                  1. Menu &amp; Availability
                </h3>
                <p>
                  Seasonal specials, pourovers, and bakery items shown on
                  posters are subject to daily availability at our Koregaon Park
                  Annexe café.
                </p>
                <h3 className="pt-2 font-serif text-xl text-espresso">
                  2. Intellectual Property
                </h3>
                <p>
                  All Glimmer logos, artwork, photography, and videos belong to{' '}
                  {CAFE_INFO.brandName} and may not be reproduced commercially
                  without prior permission.
                </p>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
