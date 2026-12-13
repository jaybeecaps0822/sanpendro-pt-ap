import React from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';

interface BentoCardProps extends HTMLMotionProps<'section'> {
  variant?: 'default' | 'clay' | 'glass';
  interactive?: boolean;
  children: React.ReactNode;
}

export function BentoCard({
  variant = 'default',
  interactive = false,
  className = '',
  children,
  ...props
}: BentoCardProps) {
  const surfaceClass =
    variant === 'clay'
      ? 'apex-clay'
      : variant === 'glass'
        ? 'apex-glass rounded-[1.5rem] shadow-card'
        : 'apex-card';

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      whileHover={interactive ? { y: -2, transition: { duration: 0.16 } } : undefined}
      className={`${surfaceClass} ${className}`}
      {...props}
    >
      {children}
    </motion.section>
  );
}
