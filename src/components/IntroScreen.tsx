import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { SITE_CONFIG } from '../data/content';
import { audioManager } from '../utils/audioManager';

const HOLD_MS = 1400;
const R = 46;
const CIRC = 2 * Math.PI * R;

interface Props {
  onIgnite: () => void;
}

/** Act 1 — Editorial velvet-plum hold-to-ignite intro. */
export default function IntroScreen({ onIgnite }: Props) {
  const [progress, setProgress] = useState(0);
  const [holding, setHolding] = useState(false);
  const [showTapHint, setShowTapHint] = useState(false);
  const [done, setDone] = useState(false);
  const raf = useRef<number>(0);
  const holdStart = useRef(0);
  const progressRef = useRef(0);
  const holdingRef = useRef(false);
  const lastBuzz = useRef(0);
  const lastFrame = useRef(0);

  const loop = useCallback(() => {
    const now = performance.now();
    const dt = Math.min(100, now - (lastFrame.current || now));
    lastFrame.current = now;

    if (holdingRef.current) {
      const p = Math.min(1, progressRef.current + dt / HOLD_MS);
      progressRef.current = p;
      if (now - lastBuzz.current > 350) {
        lastBuzz.current = now;
        try {
          navigator.vibrate?.(12);
        } catch {
          /* noop */
        }
      }
      if (p >= 1) {
        holdingRef.current = false;
        setHolding(false);
        setProgress(1);
        setDone(true);
        try {
          navigator.vibrate?.([40, 40, 80]);
        } catch {
          /* noop */
        }
        audioManager.start();
        window.setTimeout(onIgnite, 120);
        return;
      }
    } else {
      progressRef.current = Math.max(0, progressRef.current - dt / 600);
    }

    setProgress(progressRef.current);
    if (holdingRef.current || progressRef.current > 0) raf.current = requestAnimationFrame(loop);
  }, [onIgnite]);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const begin = (e: React.PointerEvent) => {
    if (done) return;
    try {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    } catch {
      /* noop */
    }
    audioManager.start();
    try {
      navigator.vibrate?.(25);
    } catch {
      /* noop */
    }
    holdStart.current = performance.now();
    holdingRef.current = true;
    setHolding(true);
    setShowTapHint(false);
    cancelAnimationFrame(raf.current);
    lastFrame.current = performance.now();
    raf.current = requestAnimationFrame(loop);
  };

  const end = () => {
    if (!holdingRef.current) return;
    holdingRef.current = false;
    setHolding(false);
    audioManager.start();
    if (performance.now() - holdStart.current < 450) setShowTapHint(true);
  };

  return (
    <motion.div
      className="fixed inset-0 z-40 flex flex-col items-center justify-center px-6 text-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 1.5, ease: 'easeInOut' } }}
      transition={{ duration: 1.1 }}
    >
      <motion.div
        className="absolute inset-0 bg-[#0b0610]/60"
        animate={{ opacity: done ? 0 : 1 }}
        transition={{ duration: 1.3 }}
      />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(4,3,8,0.78)_76%)]" />

      <div className="relative flex flex-col items-center">
        <motion.p
          initial={{ opacity: 0, y: 12, letterSpacing: '0.24em' }}
          animate={{ opacity: 1, y: 0, letterSpacing: '0.38em' }}
          transition={{ delay: 0.25, duration: 1.3 }}
          className="mb-5 text-[11px] font-medium uppercase text-[#f2d0a4]/80 sm:text-xs"
        >
          {SITE_CONFIG.introEyebrow}
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 18, filter: 'blur(10px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ delay: 0.55, duration: 1.5, ease: [0.2, 0.7, 0.2, 1] }}
          className="text-shimmer font-display text-[2.5rem] font-bold italic leading-[1.15] sm:text-7xl"
        >
          {SITE_CONFIG.recipientName}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.1, duration: 1.3 }}
          className="mt-5 max-w-md text-[15px] font-light leading-relaxed text-[#fff5f8]/80 sm:text-lg"
        >
          {SITE_CONFIG.introSubtitle}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, scale: 0.86 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1.6, duration: 1.1, ease: [0.2, 0.8, 0.2, 1] }}
          className="mt-12 flex flex-col items-center"
        >
          <button
            type="button"
            aria-label={SITE_CONFIG.introHint}
            onPointerDown={begin}
            onPointerUp={end}
            onPointerCancel={end}
            onLostPointerCapture={end}
            onContextMenu={(e) => e.preventDefault()}
            className="relative grid h-32 w-32 touch-none place-items-center rounded-full outline-none [-webkit-touch-callout:none]"
          >
            <span className="animate-pulse-ring absolute inset-3 rounded-full border border-[#f5a7c0]/35" />
            <span
              className="absolute inset-4 rounded-full transition-all duration-300"
              style={{
                background: `radial-gradient(circle, rgba(245,167,192,${0.22 + progress * 0.48}) 0%, rgba(242,208,164,${0.08 + progress * 0.28}) 48%, transparent 74%)`,
                transform: `scale(${1 + progress * 0.35})`,
                filter: `blur(${4 + progress * 8}px)`,
              }}
            />
            <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 100 100">
              <defs>
                <linearGradient id="atelierRingGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#fff5f8" />
                  <stop offset="50%" stopColor="#f2d0a4" />
                  <stop offset="100%" stopColor="#f5a7c0" />
                </linearGradient>
              </defs>
              <circle cx="50" cy="50" r={R} fill="none" stroke="rgba(242,208,164,0.2)" strokeWidth="1.3" />
              <circle
                cx="50"
                cy="50"
                r={R}
                fill="none"
                stroke="url(#atelierRingGrad)"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeDasharray={CIRC}
                strokeDashoffset={CIRC * (1 - progress)}
                style={{ filter: 'drop-shadow(0 0 6px rgba(245,167,192,0.85))' }}
              />
            </svg>
            <span
              className={`relative grid h-16 w-16 place-items-center rounded-full border border-[#f2d0a4]/40 bg-[#1a0d1c]/70 backdrop-blur-md ${holding ? '' : 'animate-heartbeat'}`}
              style={{
                transform: holding ? `scale(${1 + progress * 0.16})` : undefined,
                boxShadow: `0 0 ${18 + progress * 36}px rgba(245,167,192,${0.32 + progress * 0.5})`,
              }}
            >
              <Heart className="h-6 w-6 text-[#f5a7c0]" fill="#f5a7c0" strokeWidth={1.3} />
            </span>
          </button>

          <p className="mt-6 text-sm font-light tracking-wide text-[#fff5f8]/75 glow-text">
            {showTapHint ? SITE_CONFIG.introTapHint : SITE_CONFIG.introHint}
          </p>
          <p className="mt-2 font-script text-lg text-[#f2d0a4]/75">từ {SITE_CONFIG.senderName}</p>
        </motion.div>
      </div>

      {done && (
        <motion.div
          className="pointer-events-none absolute left-1/2 top-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(255,245,248,0.95) 0%, rgba(245,167,192,0.55) 35%, rgba(242,208,164,0.2) 60%, transparent 72%)',
          }}
          initial={{ scale: 0.2, opacity: 1 }}
          animate={{ scale: 18, opacity: 0 }}
          transition={{ duration: 1.6, ease: [0.1, 0.6, 0.2, 1] }}
        />
      )}
    </motion.div>
  );
}
