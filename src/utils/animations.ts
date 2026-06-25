import { useState, useEffect } from 'react';

// Premium Bezier Easing curve (similar to Linear / Vercel)
export const EASE_PREMIUM = [0.16, 1, 0.3, 1]; // Out-Expo / Custom ease
export const DURATION_FAST = 0.2;
export const DURATION_NORMAL = 0.3;
export const DURATION_SLOW = 0.5;

// Hook to check if reduced motion is requested
export function usePrefersReducedMotion() {
  const [prefersReduced, setPrefersReduced] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const listener = (event: MediaQueryListEvent) => {
      setPrefersReduced(event.matches);
    };

    mediaQuery.addEventListener('change', listener);
    return () => mediaQuery.removeEventListener('change', listener);
  }, []);

  return prefersReduced;
}

// Hook to count up a number smoothly
export function useCountUp(endValue: number, durationMs: number = 800, trigger: boolean = true) {
  const [count, setCount] = useState(0);
  const prefersReduced = usePrefersReducedMotion();

  useEffect(() => {
    if (!trigger) return;
    if (prefersReduced) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCount(endValue);
      return;
    }

    let startTimestamp: number | null = null;
    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / durationMs, 1);
      
      // Easing function: outExpo
      const easeProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const currentVal = Math.floor(easeProgress * endValue);
      
      setCount(currentVal);
      
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        setCount(endValue);
      }
    };

    window.requestAnimationFrame(step);
  }, [endValue, durationMs, trigger, prefersReduced]);

  return count;
}

// Framer Motion Variants
export const pageVariants = {
  initial: {
    opacity: 0,
    y: 8,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: DURATION_NORMAL,
      ease: EASE_PREMIUM,
    },
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: {
      duration: DURATION_FAST,
      ease: EASE_PREMIUM,
    },
  },
};

export const staggerContainerVariants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.05,
    },
  },
};

export const staggerChildVariants = {
  initial: {
    opacity: 0,
    y: 12,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: DURATION_NORMAL,
      ease: EASE_PREMIUM,
    },
  },
};

export const modalOverlayVariants = {
  initial: { opacity: 0 },
  animate: { 
    opacity: 1,
    transition: { duration: DURATION_FAST }
  },
  exit: { 
    opacity: 0,
    transition: { duration: DURATION_FAST }
  }
};

export const modalContentVariants = {
  initial: { 
    opacity: 0, 
    scale: 0.96 
  },
  animate: { 
    opacity: 1, 
    scale: 1,
    transition: { 
      duration: DURATION_NORMAL, 
      ease: EASE_PREMIUM 
    }
  },
  exit: { 
    opacity: 0, 
    scale: 0.96,
    transition: { 
      duration: DURATION_FAST, 
      ease: EASE_PREMIUM 
    }
  }
};

export const buttonScaleVariants = {
  hover: {
    scale: 1.02,
    transition: {
      duration: 0.15,
      ease: 'easeOut',
    },
  },
  tap: {
    scale: 0.98,
    transition: {
      duration: 0.1,
      ease: 'easeOut',
    },
  },
};
