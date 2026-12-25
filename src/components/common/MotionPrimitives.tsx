import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, useSpring } from 'framer-motion';
import { BrandLogo } from './BrandLogo';

/* Subtle pointer-following magnetic button for hero & signature CTAs */
export const MagneticButton: React.FC<{
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  type?: 'button' | 'submit';
  href?: string;
}> = ({ children, className = '', onClick, type = 'button', href }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const x = useSpring(pos.x, { stiffness: 260, damping: 18 });
  const y = useSpring(pos.y, { stiffness: 260, damping: 18 });

  const handleMove = (e: React.MouseEvent) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.16;
    setPos({ x: dx, y: dy });
  };

  const reset = () => setPos({ x: 0, y: 0 });

  return (
    <motion.div
      ref={ref}
      style={{ x, y }}
      onMouseMove={handleMove}
      onMouseLeave={reset}
      className="inline-block"
    >
      {href ? (
        <a href={href} className={className}>
          {children}
        </a>
      ) : (
        <button type={type} onClick={onClick} className={className}>
          {children}
        </button>
      )}
    </motion.div>
  );
};

/* Scroll-triggered smooth numeric counter */
export const AnimatedCounter: React.FC<{
  value: number;
  suffix?: string;
  prefix?: string;
  duration?: number;
  className?: string;
}> = ({ value, suffix = '', prefix = '', duration = 1200, className = '' }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(value * eased));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value, duration]);

  return (
    <span ref={ref} className={`font-num tabular-nums ${className}`}>
      {prefix}
      {new Intl.NumberFormat('en-US').format(display)}
      {suffix}
    </span>
  );
};

/* Animated SVG global flight routes radiating from Algiers */
export const FlightPathsBackdrop: React.FC = () => {
  const routes = [
    { d: 'M 220 380 Q 480 180 760 220', delay: 0, dur: 6.5 },
    { d: 'M 220 380 Q 520 120 960 260', delay: 1.2, dur: 7.4 },
    { d: 'M 220 380 Q 640 310 1120 420', delay: 2.1, dur: 8.2 },
    { d: 'M 220 380 Q 380 210 560 120', delay: 0.7, dur: 5.8 },
  ];

  return (
    <svg
      viewBox="0 0 1280 560"
      fill="none"
      aria-hidden="true"
      className="w-full h-full object-cover pointer-events-none select-none opacity-65"
    >
      <defs>
        <linearGradient id="routeGold" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#F4B52B" stopOpacity="0" />
          <stop offset="45%" stopColor="#F4B52B" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#F58220" stopOpacity="0.2" />
        </linearGradient>
      </defs>
      {routes.map((rt, idx) => (
        <g key={idx}>
          <path
            d={rt.d}
            stroke="rgba(255,255,255,0.16)"
            strokeWidth="1.2"
            strokeDasharray="4 6"
          />
          <motion.path
            d={rt.d}
            stroke="url(#routeGold)"
            strokeWidth="2.2"
            strokeLinecap="round"
            initial={{ pathLength: 0, pathOffset: 0 }}
            animate={{ pathLength: [0, 0.35, 0], pathOffset: [0, 0.65, 1] }}
            transition={{
              duration: rt.dur,
              delay: rt.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        </g>
      ))}
      {/* Glowing hub nodes */}
      {[
        { x: 220, y: 380, label: 'ALG' },
        { x: 560, y: 120, label: 'CDG' },
        { x: 760, y: 220, label: 'IST' },
        { x: 960, y: 260, label: 'DXB' },
        { x: 1120, y: 420, label: 'MLE' },
      ].map((pt) => (
        <g key={pt.label}>
          <motion.circle
            cx={pt.x}
            cy={pt.y}
            r="10"
            fill="rgba(244,181,43,0.18)"
            animate={{ scale: [0.9, 1.45, 0.9], opacity: [0.35, 0.85, 0.35] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: `${pt.x}px ${pt.y}px` }}
          />
          <circle cx={pt.x} cy={pt.y} r="3.5" fill="#F4B52B" />
          <text
            x={pt.x}
            y={pt.y - 14}
            textAnchor="middle"
            fill="rgba(255,255,255,0.75)"
            fontSize="11"
            fontFamily="IBM Plex Mono, monospace"
            fontWeight="600"
          >
            {pt.label}
          </text>
        </g>
      ))}
    </svg>
  );
};

/* Crisp cinematic opening veil displaying original East Travel logo (< 650ms) */
export const BrandPreloader: React.FC = () => {
  const [done, setDone] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => setDone(true), 620);
    return () => window.clearTimeout(id);
  }, []);

  if (done) return null;

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: 0 }}
      transition={{ duration: 0.35, delay: 0.25 }}
      className="fixed inset-0 z-[100] bg-[#041230] flex flex-col items-center justify-center gap-4 pointer-events-none"
    >
      <motion.div
        initial={{ scale: 0.86, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      >
        <BrandLogo size={84} />
      </motion.div>
      <motion.p
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, delay: 0.08 }}
        className="text-sm font-bold tracking-[0.2em] text-[#F4B52B]"
      >
        EAST TRAVEL &amp; TOURISM
      </motion.p>
    </motion.div>
  );
};
