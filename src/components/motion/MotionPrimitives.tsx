import {
  Children,
  cloneElement,
  isValidElement,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
  type MouseEvent,
} from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  type Transition,
} from 'framer-motion';
import { cn } from '../../lib/utils';

/* -------------------------------------------------------------------------- */
/* 1. TextEffect (Motion-Primitives style per-word blur + transform reveal)   */
/* -------------------------------------------------------------------------- */
interface TextEffectProps {
  children: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  className?: string;
  delay?: number;
  stagger?: number;
}

export function TextEffect({
  children,
  as = 'h1',
  className,
  delay = 0.06,
  stagger = 0.075,
}: TextEffectProps) {
  const prefersReduced = useReducedMotion();
  const words = children.split(' ');
  const Tag = motion[as];

  return (
    <Tag className={className} aria-label={children}>
      {words.map((word, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          aria-hidden="true"
          className="inline-block mr-[0.26em] last:mr-0 will-change-transform"
          initial={
            prefersReduced
              ? { opacity: 1, y: 0, filter: 'blur(0px)' }
              : { opacity: 0, y: 18, filter: 'blur(8px)' }
          }
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{
            duration: prefersReduced ? 0 : 0.72,
            delay: prefersReduced ? 0 : delay + idx * stagger,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          {word}
        </motion.span>
      ))}
    </Tag>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. InView (Motion-Primitives style restrained viewport reveal)             */
/* -------------------------------------------------------------------------- */
interface InViewProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

export function InView({
  children,
  className,
  delay = 0,
  y = 20,
}: InViewProps) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{
        duration: prefersReduced ? 0 : 0.72,
        delay: prefersReduced ? 0 : delay,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {children}
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Magnetic (Motion-Primitives subtle pointer attraction on desktop)       */
/* -------------------------------------------------------------------------- */
interface MagneticProps {
  children: ReactNode;
  className?: string;
  intensity?: number;
}

export function Magnetic({
  children,
  className,
  intensity = 0.18,
}: MagneticProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 22 });
  const springY = useSpring(y, { stiffness: 260, damping: 22 });

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (prefersReduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    x.set((e.clientX - centerX) * intensity);
    y.set((e.clientY - centerY) * intensity);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={prefersReduced ? undefined : { x: springX, y: springY }}
      className={cn('inline-block', className)}
    >
      {children}
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Spotlight (Motion-Primitives subtle warm champagne radial glow)         */
/* -------------------------------------------------------------------------- */
interface SpotlightProps {
  children: ReactNode;
  className?: string;
  color?: string;
}

export function Spotlight({
  children,
  className,
  color = 'rgba(196, 154, 89, 0.16)',
}: SpotlightProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const [active, setActive] = useState(false);

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    if (prefersReduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    setCoords({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseEnter={() => !prefersReduced && setActive(true)}
      onMouseLeave={() => setActive(false)}
      className={cn('relative overflow-hidden', className)}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px transition-opacity duration-500"
        style={{
          opacity: active ? 1 : 0,
          background: `radial-gradient(320px circle at ${coords.x}px ${coords.y}px, ${color}, transparent 70%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. AnimatedBackground (Motion-Primitives shared layoutId hover/active pill) */
/* -------------------------------------------------------------------------- */
interface AnimatedBackgroundProps {
  children: ReactElement<{
    'data-id'?: string;
    className?: string;
    children?: ReactNode;
    onMouseEnter?: () => void;
    onClick?: () => void;
  }>[];
  defaultValue?: string;
  className?: string;
  transition?: Transition;
  enableHover?: boolean;
  onValueChange?: (id: string) => void;
}

export function AnimatedBackground({
  children,
  defaultValue,
  className,
  transition = { type: 'spring', stiffness: 320, damping: 30 },
  enableHover = false,
  onValueChange,
}: AnimatedBackgroundProps) {
  const [activeId, setActiveId] = useState<string | null>(defaultValue ?? null);
  const uniqueId = useId();
  const prefersReduced = useReducedMotion();

  const handleSet = (id: string) => {
    setActiveId(id);
    onValueChange?.(id);
  };

  return (
    <div
      className={cn('relative inline-flex items-center', className)}
      onMouseLeave={enableHover ? () => setActiveId(defaultValue ?? null) : undefined}
    >
      {Children.map(children, (child) => {
        if (!isValidElement(child)) return child;
        const id = child.props['data-id'];
        if (!id) return child;
        const isActive = activeId === id;

        return cloneElement(child, {
          className: cn('relative z-10', child.props.className),
          onMouseEnter: enableHover ? () => handleSet(id) : child.props.onMouseEnter,
          onClick: () => {
            handleSet(id);
            child.props.onClick?.();
          },
          children: (
            <>
              {isActive && (
                <motion.span
                  layoutId={`anim-bg-${uniqueId}`}
                  transition={prefersReduced ? { duration: 0 } : transition}
                  className="pointer-events-none absolute inset-0 -z-10 rounded-lg bg-gold/18 border border-gold/35"
                />
              )}
              {child.props.children}
            </>
          ),
        } as Partial<typeof child.props>);
      })}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 6. TextLoop (Motion-Primitives rotating editorial accent words)            */
/* -------------------------------------------------------------------------- */
interface TextLoopProps {
  items: string[];
  className?: string;
  intervalMs?: number;
}

export function TextLoop({
  items,
  className,
  intervalMs = 2800,
}: TextLoopProps) {
  const [idx, setIdx] = useState(0);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (prefersReduced || items.length <= 1) return;
    const timer = window.setInterval(
      () => setIdx((prev) => (prev + 1) % items.length),
      intervalMs
    );
    return () => window.clearInterval(timer);
  }, [items.length, intervalMs, prefersReduced]);

  if (prefersReduced) {
    return <span className={className}>{items[0]}</span>;
  }

  return (
    <span className={cn('relative inline-block overflow-hidden align-bottom', className)}>
      <AnimatePresence mode="wait">
        <motion.span
          key={items[idx]}
          initial={{ y: 14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -14, opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="inline-block"
        >
          {items[idx]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* 7. ScrollProgress (Motion-Primitives top hairline scroll indicator)        */
/* -------------------------------------------------------------------------- */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const prefersReduced = useReducedMotion();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  if (prefersReduced) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-gold"
    />
  );
}

/* -------------------------------------------------------------------------- */
/* 8. Cursor (Desktop-only subtle custom cursor, disabled on touch/reduced)   */
/* -------------------------------------------------------------------------- */
export function DesktopCursor() {
  const prefersReduced = useReducedMotion();
  const [enabled] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(pointer: fine)').matches
      : false
  );
  const [visible, setVisible] = useState(false);
  const [hoverInteractive, setHoverInteractive] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);
  const x = useSpring(mouseX, { stiffness: 420, damping: 32 });
  const y = useSpring(mouseY, { stiffness: 420, damping: 32 });

  useEffect(() => {
    if (prefersReduced || !enabled) return;

    const onMove = (e: globalThis.MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      setVisible(true);
      const target = e.target as HTMLElement | null;
      setHoverInteractive(
        Boolean(target?.closest('a, button, input, textarea, [role="button"]'))
      );
    };
    const onLeave = () => setVisible(false);

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [prefersReduced, enabled, mouseX, mouseY]);

  if (!enabled || !visible) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ x, y }}
      animate={{
        scale: hoverInteractive ? 1.8 : 1,
        opacity: hoverInteractive ? 0.55 : 0.75,
      }}
      transition={{ duration: 0.22 }}
      className="pointer-events-none fixed left-0 top-0 z-[70] -ml-2 -mt-2 hidden h-4 w-4 rounded-full border border-gold bg-gold/20 md:block"
    />
  );
}
