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
      className="fixed top-0 left-0 right-0 h-[3px] z-50 origin-left bg-gradient-to-r from-[#f07446] via-[#d9582b] to-[#b23e16]"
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
 * Continuous auto-rolling kinetic glass ribbon (loops seamlessly even without page scrolling).
 */
export function ScrollKineticBand({
  text = '2026 • SHINE • DANCE • RESERVE • EXPERIENCE LIVE •',
  dark = true,
}) {
  return (
    <div
      className={`group overflow-hidden border-y py-3.5 sm:py-4 select-none backdrop-blur-xl ${
        dark
          ? 'bg-[#1a130e]/72 border-white/15 text-[#ff9f78]'
          : 'bg-[#1a130e]/78 border-white/20 text-white'
      }`}
    >
      <div className="animate-marquee-left flex whitespace-nowrap items-center">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <span
            key={i}
            className="inline-flex items-center gap-8 pr-8 font-semibold text-base sm:text-2xl tracking-[-0.01em]"
          >
            <span>{text}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/**
 * Frosted prismatic divider seam between dark glass hero/showcase and light frosted surfaces.
 */
export function MosaicSeam({ topColor = 'rgba(255,255,255,0.2)', bottomColor = 'rgba(23,20,17,0.72)', accent = '#f07446' }) {
  const cols = 28;
  return (
    <div className="w-full overflow-hidden select-none backdrop-blur-md" style={{ backgroundColor: bottomColor }}>
      <div className="grid grid-cols-14 sm:grid-cols-28 h-5 sm:h-7">
        {Array.from({ length: cols }).map((_, idx) => (
          <div
            key={idx}
            style={{
              backgroundColor: idx % 3 === 0 ? accent : idx % 2 === 0 ? topColor : bottomColor,
              opacity: idx % 3 === 0 ? 0.38 : 0.65,
            }}
          />
        ))}
      </div>
    </div>
  );
}

/**
 * Subtle mint-glass cursor spotlight card with smooth hover elevation.
 */
export function SpotlightCard({ children, className = '' }) {
  const mouseX = useMotionValue(-300);
  const mouseY = useMotionValue(-300);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  const background = useMotionTemplate`radial-gradient(320px circle at ${mouseX}px ${mouseY}px, rgba(217, 88, 43, 0.14), transparent 75%)`;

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
