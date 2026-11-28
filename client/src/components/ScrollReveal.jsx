import { useEffect, useRef, useState } from 'react';
import {
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';

/**
 * Top Vermilion-to-Gold scroll progress bar.
 */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 170,
    damping: 26,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 h-[3px] z-50 origin-left bg-gradient-to-r from-[#da352b] via-[#d4a55b] to-[#232323]"
    />
  );
}

/**
 * Non-hiding physical spring settle: elements are ALWAYS opacity: 1 so nothing ever hides on scroll.
 */
export function ScrollReveal({
  children,
  delay = 0,
  y = 24,
  direction = 'up',
  className = '',
  once = true,
}) {
  const initialOffset =
    direction === 'up'
      ? { y, x: 0 }
      : direction === 'down'
      ? { y: -y, x: 0 }
      : direction === 'left'
      ? { x: y, y: 0 }
      : { x: -y, y: 0 };

  return (
    <motion.div
      initial={{ opacity: 1, ...initialOffset, scale: 0.985 }}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      viewport={{ once, amount: 0.08 }}
      transition={{
        duration: 0.65,
        delay,
        ease: [0.165, 0.84, 0.44, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Scroll-linked parallax depth layer.
 */
export function ParallaxLayer({ children, speed = 45, className = '' }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-speed, speed]);

  return (
    <motion.div ref={ref} style={{ y }} className={className}>
      {children}
    </motion.div>
  );
}

/**
 * Kinetic horizontal typography ribbon linked to vertical scroll.
 */
export function ScrollKineticBand({
  text = '2026 • SHINE • DANCE • RESERVE • EXPERIENCE LIVE •',
  dark = false,
}) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const x = useTransform(scrollYProgress, [0, 1], ['0%', '-24%']);

  return (
    <div
      ref={ref}
      className={`overflow-hidden border-y py-5 select-none ${
        dark ? 'bg-[#0e0805] border-[#f2d9a1]/20' : 'bg-[#f4e9d2] border-[#232323]/15'
      }`}
    >
      <motion.div style={{ x }} className="flex whitespace-nowrap gap-10 items-center">
        {[1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className={`font-editorial italic font-semibold text-3xl sm:text-5xl tracking-tight ${
              dark ? 'text-[#f2d9a1]' : 'text-[#232323]'
            }`}
          >
            {text}
          </span>
        ))}
      </motion.div>
    </div>
  );
}

/**
 * Le Borrel inspired mirror-tile checkerboard architectural divider between light and dark stages.
 */
export function MosaicSeam({ topColor = '#f6f4f2', bottomColor = '#0e0805', accent = '#d4a55b' }) {
  const cols = 28;
  return (
    <div className="w-full overflow-hidden select-none" style={{ backgroundColor: bottomColor }}>
      <div className="grid grid-cols-14 sm:grid-cols-28 h-6 sm:h-8">
        {Array.from({ length: cols }).map((_, idx) => (
          <div
            key={idx}
            style={{
              backgroundColor: idx % 3 === 0 ? accent : idx % 2 === 0 ? topColor : bottomColor,
              opacity: idx % 3 === 0 ? 0.35 : 1,
            }}
          />
        ))}
      </div>
    </div>
  );
}

/**
 * Subtle warm cursor spotlight card with smooth hover elevation.
 */
export function SpotlightCard({ children, className = '' }) {
  const mouseX = useMotionValue(-300);
  const mouseY = useMotionValue(-300);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  const background = useMotionTemplate`radial-gradient(320px circle at ${mouseX}px ${mouseY}px, rgba(212, 165, 91, 0.14), transparent 75%)`;

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={() => {
        mouseX.set(-300);
        mouseY.set(-300);
      }}
      whileHover={{ y: -5 }}
      transition={{ duration: 0.35, ease: [0.165, 0.84, 0.44, 1] }}
      className={`relative overflow-hidden ${className}`}
    >
      <motion.div style={{ background }} className="pointer-events-none absolute inset-0 z-10" />
      {children}
    </motion.div>
  );
}

/**
 * Smooth animated counter (always visible).
 */
export function AnimatedCounter({ target, suffix = '', prefix = '', duration = 1100 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const [count, setCount] = useState(target);

  useEffect(() => {
    if (!inView) return;
    let start = null;
    let frameId;
    const step = (timestamp) => {
      if (!start) start = timestamp;
      const progress = Math.min((timestamp - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * target));
      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      }
    };
    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [inView, target, duration]);

  return (
    <span ref={ref}>
      {prefix}
      {count.toLocaleString('en-IN')}
      {suffix}
    </span>
  );
}
