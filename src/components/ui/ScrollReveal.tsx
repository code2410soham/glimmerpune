import { type ReactNode } from 'react';
import { InView } from '../motion/MotionPrimitives';

interface FadeUpProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

export function FadeUp({
  children,
  className = '',
  delay = 0,
  y = 20,
}: FadeUpProps) {
  return (
    <InView className={className} delay={delay} y={y}>
      {children}
    </InView>
  );
}
