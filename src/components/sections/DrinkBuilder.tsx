import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Download, RotateCcw, Share2, Sparkles } from 'lucide-react';
import { CAFE_INFO, MEDIA_ASSETS } from '../../data/cafe';
import { FEATURES } from '../../config/features';
import { MENU_ITEMS, type MenuEntry } from '../../data/menu';
import { getTimeAwareState } from '../../lib/hours';
import { InView } from '../motion/MotionPrimitives';

type StepIndex = 0 | 1 | 2 | 3;

function uniqueSorted(values: string[]): string[] {
  return Array.from(new Set(values)).sort((a, b) => a.localeCompare(b));
}

async function generateShareCardPng(drink: MenuEntry): Promise<Blob | null> {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Brand Maroon & Cream frame
  ctx.fillStyle = '#4D192B';
  ctx.fillRect(0, 0, 1080, 1350);

  ctx.strokeStyle = '#C49A59';
  ctx.lineWidth = 4;
  ctx.strokeRect(36, 36, 1008, 1278);

  // Header badge
  ctx.fillStyle = '#F2C9D0';
  ctx.font = '600 22px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('GLIMMER COFFEE BAR · PUNE', 84, 110);

  ctx.fillStyle = '#E9DCC9';
  ctx.font = '500 18px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('CONCEPT PREVIEW', 820, 110);

  // Load and draw drink poster un-cropped
  const loadImg = (src: string) =>
    new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });

  try {
    const posterImg = await loadImg(drink.poster);
    const boxW = 620;
    const boxH = 740;
    const scale = Math.min(boxW / posterImg.width, boxH / posterImg.height);
    const drawW = posterImg.width * scale;
    const drawH = posterImg.height * scale;
    const dx = (1080 - drawW) / 2;
    const dy = 165 + (boxH - drawH) / 2;
    ctx.fillStyle = '#1F1218';
    ctx.fillRect(215, 155, 650, 760);
    ctx.drawImage(posterImg, dx, dy, drawW, drawH);
  } catch {
    /* Fallback to typography-only card if image fails */
  }

  // Drink Name & Tagline
  ctx.fillStyle = '#F7F0E6';
  ctx.font = '500 54px Georgia, serif';
  ctx.fillText(drink.name, 84, 1015);

  ctx.fillStyle = '#E9DCC9';
  ctx.font = '400 24px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText(drink.shortDescription.slice(0, 72), 84, 1068);

  ctx.fillStyle = '#C49A59';
  ctx.font = 'italic 30px Georgia, serif';
  ctx.fillText(`“${CAFE_INFO.tagline}”`, 84, 1155);

  ctx.fillStyle = '#F2C9D0';
  ctx.font = '600 22px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText(`${CAFE_INFO.instagramHandle} · Koregaon Park Annexe`, 84, 1235);

  try {
    const logoImg = await loadImg(MEDIA_ASSETS.logo);
    ctx.fillStyle = '#F7F0E6';
    ctx.fillRect(884, 1164, 112, 112);
    ctx.drawImage(logoImg, 892, 1172, 96, 96);
  } catch {
    /* Skip logo if unavailable */
  }

  return new Promise((resolve) =>
    canvas.toBlob((blob) => resolve(blob), 'image/png', 0.95)
  );
}

export function DrinkBuilder() {
  const prefersReduced = useReducedMotion();
  const [step, setStep] = useState<StepIndex>(0);
  const [selectedBase, setSelectedBase] = useState<string | null>(null);
  const [selectedFlavour, setSelectedFlavour] = useState<string | null>(null);
  const [selectedTopping, setSelectedTopping] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const bases = useMemo(
    () => uniqueSorted(MENU_ITEMS.map((m) => m.base)),
    []
  );

  const availableFlavours = useMemo(() => {
    const pool = selectedBase
      ? MENU_ITEMS.filter((m) => m.base === selectedBase)
      : MENU_ITEMS;
    return uniqueSorted(pool.flatMap((m) => m.flavourTags));
  }, [selectedBase]);

  const availableToppings = useMemo(() => {
    const byBase = selectedBase
      ? MENU_ITEMS.filter((m) => m.base === selectedBase)
      : MENU_ITEMS;
    const byFlavour = selectedFlavour
      ? byBase.filter((m) => m.flavourTags.includes(selectedFlavour))
      : byBase;
    const pool = byFlavour.length > 0 ? byFlavour : byBase;
    return uniqueSorted(pool.flatMap((m) => m.toppingTags));
  }, [selectedBase, selectedFlavour]);

  const matchResult = useMemo(() => {
    const timeWindow = getTimeAwareState().menuWindow;
    let best: MenuEntry = MENU_ITEMS[0];
    let bestScore = -1;
    let exactMatch = false;

    for (const item of MENU_ITEMS) {
      let score = 0;
      if (selectedBase && item.base === selectedBase) score += 4;
      if (selectedFlavour && item.flavourTags.includes(selectedFlavour)) score += 3;
      if (selectedTopping && item.toppingTags.includes(selectedTopping)) score += 2;
      if (item.timeOfDay.includes(timeWindow)) score += 0.5;

      if (score > bestScore) {
        bestScore = score;
        best = item;
        exactMatch =
          (!selectedBase || item.base === selectedBase) &&
          (!selectedFlavour || item.flavourTags.includes(selectedFlavour)) &&
          (!selectedTopping || item.toppingTags.includes(selectedTopping));
      }
    }

    return { drink: best, exactMatch };
  }, [selectedBase, selectedFlavour, selectedTopping]);

  if (!FEATURES.drinkBuilder) return null;

  const reset = () => {
    setStep(0);
    setSelectedBase(null);
    setSelectedFlavour(null);
    setSelectedTopping(null);
  };

  const handleDownload = async () => {
    setExporting(true);
    try {
      const blob = await generateShareCardPng(matchResult.drink);
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `glimmer-${matchResult.drink.id}.png`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setExporting(false);
    }
  };

  const handleShare = async () => {
    setExporting(true);
    try {
      const blob = await generateShareCardPng(matchResult.drink);
      if (!blob) return;
      const file = new File([blob], `glimmer-${matchResult.drink.id}.png`, {
        type: 'image/png',
      });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `${matchResult.drink.name} — ${CAFE_INFO.brandName}`,
          text: `${CAFE_INFO.tagline} ${CAFE_INFO.instagramHandle}`,
          files: [file],
        });
      } else {
        await handleDownload();
      }
    } catch {
      /* User cancelled share sheet */
    } finally {
      setExporting(false);
    }
  };

  return (
    <section
      id="builder"
      aria-label="Drink builder"
      className="border-b border-maroon/12 bg-cream py-20 text-ink sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-12">
        <InView className="flex flex-col justify-between gap-4 border-b border-maroon/12 pb-8 md:flex-row md:items-end">
          <div>
            <div className="mb-3 flex items-center gap-2.5 text-xs font-medium tracking-[0.2em] text-berry uppercase">
              <Sparkles className="h-3.5 w-3.5 text-gold" />
              <span>Interactive Matchmaker</span>
            </div>
            <h2 className="font-serif text-[clamp(2rem,4vw,3.3rem)] font-normal leading-[1.08] text-ink">
              {CAFE_INFO.tagline}
            </h2>
          </div>

          <div className="flex items-center gap-2 text-xs font-medium tracking-[0.12em] text-muted uppercase">
            <span>Step {Math.min(step + 1, 3)} of 3</span>
          </div>
        </InView>

        <div className="mt-10 rounded-2xl border border-maroon/15 bg-sand/55 p-6 shadow-[0_14px_38px_rgba(31,18,24,0.07)] sm:p-10">
          <AnimatePresence mode="wait">
            {step === 0 && (
              <motion.div
                key="step-base"
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
                transition={{ duration: 0.35 }}
              >
                <h3 className="font-serif text-2xl text-ink sm:text-3xl">
                  1. Pick a base
                </h3>
                <div className="mt-6 flex flex-wrap gap-3">
                  {bases.map((base) => (
                    <button
                      key={base}
                      type="button"
                      onClick={() => {
                        setSelectedBase(base);
                        setSelectedFlavour(null);
                        setSelectedTopping(null);
                        setStep(1);
                      }}
                      className="min-h-[48px] rounded-xl border border-maroon/25 bg-cream px-6 py-3 text-sm font-medium text-ink transition-colors hover:border-gold hover:bg-maroon hover:text-cream"
                    >
                      {base}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {step === 1 && (
              <motion.div
                key="step-flavour"
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
                transition={{ duration: 0.35 }}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-serif text-2xl text-ink sm:text-3xl">
                    2. Pick a flavour note
                  </h3>
                  <button
                    type="button"
                    onClick={() => setStep(0)}
                    className="text-xs font-medium tracking-[0.1em] text-berry uppercase underline decoration-gold underline-offset-4"
                  >
                    Change base ({selectedBase})
                  </button>
                </div>
                <div className="mt-6 flex flex-wrap gap-3">
                  {availableFlavours.map((flav) => (
                    <button
                      key={flav}
                      type="button"
                      onClick={() => {
                        setSelectedFlavour(flav);
                        setSelectedTopping(null);
                        setStep(2);
                      }}
                      className="min-h-[48px] rounded-xl border border-maroon/25 bg-cream px-6 py-3 text-sm font-medium text-ink transition-colors hover:border-gold hover:bg-maroon hover:text-cream"
                    >
                      {flav}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step-topping"
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
                transition={{ duration: 0.35 }}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-serif text-2xl text-ink sm:text-3xl">
                    3. Pick a finish or topping
                  </h3>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="text-xs font-medium tracking-[0.1em] text-berry uppercase underline decoration-gold underline-offset-4"
                  >
                    Back to flavour
                  </button>
                </div>
                <div className="mt-6 flex flex-wrap gap-3">
                  {availableToppings.map((top) => (
                    <button
                      key={top}
                      type="button"
                      onClick={() => {
                        setSelectedTopping(top);
                        setStep(3);
                      }}
                      className="min-h-[48px] rounded-xl border border-maroon/25 bg-cream px-6 py-3 text-sm font-medium text-ink transition-colors hover:border-gold hover:bg-maroon hover:text-cream"
                    >
                      {top}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step-result"
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
                transition={{ duration: 0.35 }}
                className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12"
              >
                {/* Poster-Style Result Card */}
                <div className="rounded-2xl border border-gold/45 bg-maroon p-5 text-cream shadow-[0_18px_48px_rgba(31,18,24,0.22)] sm:p-6 lg:col-span-6">
                  <div className="flex items-center justify-between gap-3 text-[11px] tracking-[0.14em] text-blush uppercase">
                    <span>{CAFE_INFO.instagramHandle}</span>
                    <span className="rounded border border-gold/45 px-2 py-0.5 text-[10px] text-gold">
                      Concept preview
                    </span>
                  </div>

                  <div className="mt-4 flex flex-col items-center gap-5 sm:flex-row">
                    <img
                      src={matchResult.drink.poster}
                      alt={matchResult.drink.posterAlt}
                      width={220}
                      height={275}
                      className="h-56 w-44 shrink-0 rounded-xl bg-ink/50 object-contain"
                    />
                    <div>
                      <p className="text-xs font-medium tracking-[0.14em] text-gold uppercase">
                        {matchResult.drink.category}
                      </p>
                      <h3 className="mt-1 font-serif text-3xl text-cream">
                        {matchResult.drink.name}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-sand">
                        {matchResult.drink.shortDescription}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Details + Export PNG / Share / Try Again */}
                <div className="lg:col-span-6">
                  <p className="text-xs font-medium tracking-[0.16em] text-berry uppercase">
                    {matchResult.exactMatch
                      ? 'Your Glimmer match'
                      : 'Closest match from our real menu'}
                  </p>
                  <h3 className="mt-2 font-serif text-3xl text-ink">
                    {matchResult.drink.name}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted">
                    Matched from: <strong>{selectedBase}</strong> ·{' '}
                    <strong>{selectedFlavour}</strong> ·{' '}
                    <strong>{selectedTopping}</strong>.
                  </p>

                  <div className="mt-7 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={handleShare}
                      disabled={exporting}
                      className="inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-maroon px-5 py-3 text-xs font-medium tracking-[0.08em] text-cream uppercase transition-colors hover:bg-berry disabled:opacity-60"
                    >
                      <Share2 className="h-4 w-4 text-gold" />
                      <span>{exporting ? 'Preparing…' : 'Share Card'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleDownload}
                      disabled={exporting}
                      className="inline-flex min-h-[48px] items-center gap-2 rounded-lg border border-maroon/25 bg-cream px-5 py-3 text-xs font-medium tracking-[0.08em] text-ink uppercase transition-colors hover:border-gold disabled:opacity-60"
                    >
                      <Download className="h-4 w-4 text-maroon" />
                      <span>Download 1080×1350 PNG</span>
                    </button>

                    <button
                      type="button"
                      onClick={reset}
                      className="inline-flex min-h-[48px] items-center gap-2 rounded-lg border border-maroon/20 px-4 py-3 text-xs font-medium tracking-[0.08em] text-muted uppercase transition-colors hover:border-gold hover:text-ink"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Try again</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
