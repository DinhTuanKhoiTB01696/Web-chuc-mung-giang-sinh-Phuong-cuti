import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { HeartHandshake, Sparkles, X } from 'lucide-react';
import { FINALE_CONFIG } from '../data/content';

interface Props {
  onAcceptFireworks: () => void;
  onOpenComfort: () => void;
  onOpenWealth: () => void;
  onClose: () => void;
}

const CONFETTI_COLORS = ['#f5a7c0', '#f2d0a4', '#fff5f8', '#ff85b3', '#ffd49b'];

/** Floating rose-gold confetti celebration shower inside the Finale certificate state. */
function ConfettiRain() {
  const pieces = Array.from({ length: 28 }, (_, i) => ({
    id: i,
    left: `${(i * 37) % 100}%`,
    delay: (i % 7) * 0.14,
    dur: 2.2 + (i % 5) * 0.45,
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    rotate: (i * 53) % 360,
  }));

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {pieces.map((p) => (
        <motion.span
          key={p.id}
          initial={{ y: -24, opacity: 1, rotate: p.rotate }}
          animate={{ y: '105vh', opacity: [1, 1, 0], rotate: p.rotate + 360 }}
          transition={{ duration: p.dur, delay: p.delay, ease: 'easeOut' }}
          style={{ left: p.left, backgroundColor: p.color }}
          className="absolute top-0 h-2.5 w-2 rounded-sm shadow-sm"
        />
      ))}
    </div>
  );
}

/**
 * Dual Grand Finale (Combine A + B):
 * 1. No-pressure heartfelt note
 * 2. Playful interactive choice ("Chốt kèo" -> fireworks + Chứng nhận kèo hẹn vs dodging "Từ chối 🗿")
 * 3. Quick access to Hộp khi bà thấy mệt & Bùa Vía Giàu 2026
 */
export default function FinaleOverlay({ onAcceptFireworks, onOpenComfort, onOpenWealth, onClose }: Props) {
  const [accepted, setAccepted] = useState(false);
  const [dodgeCount, setDodgeCount] = useState(0);
  const [dodgePos, setDodgePos] = useState({ x: 0, y: 0 });

  const rejectLabel =
    dodgeCount === 0
      ? FINALE_CONFIG.rejectInitial
      : FINALE_CONFIG.rejectCycle[(dodgeCount - 1) % FINALE_CONFIG.rejectCycle.length];

  const triggerDodge = () => {
    setDodgeCount((c) => c + 1);
    const angle = Math.random() * Math.PI * 2;
    const dist = 54 + Math.random() * 44;
    const nx = Math.max(-105, Math.min(105, Math.cos(angle) * dist));
    const ny = Math.max(-36, Math.min(36, Math.sin(angle) * (dist * 0.45)));
    setDodgePos({ x: nx, y: ny });
    try {
      navigator.vibrate?.(15);
    } catch {
      /* noop */
    }
  };

  const handleAccept = () => {
    setAccepted(true);
    onAcceptFireworks();
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.3 } }}
    >
      <button
        type="button"
        aria-label="Đóng"
        onClick={onClose}
        className="absolute inset-0 bg-[#040308]/76 backdrop-blur-[6px]"
      />

      {accepted && <ConfettiRain />}

      <motion.div
        role="dialog"
        aria-modal="true"
        initial={{ y: 30, opacity: 0, scale: 0.95 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 20, opacity: 0, scale: 0.96 }}
        transition={{ type: 'spring', damping: 24, stiffness: 220 }}
        className="atelier-card relative z-10 w-full max-w-lg overflow-hidden rounded-[28px] px-6 pb-6 pt-11 text-center sm:px-8"
      >
        <div className="pointer-events-none absolute -top-24 left-1/2 h-48 w-72 -translate-x-1/2 rounded-full bg-[#f5a7c0]/20 blur-3xl" />

        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng"
          className="absolute right-3.5 top-3.5 z-20 grid h-8 w-8 place-items-center rounded-full border border-[#f2d0a4]/25 bg-[#1a0e1d]/80 text-[#fff5f8]/75 transition hover:bg-white/15 hover:text-[#fff5f8]"
        >
          <X className="h-4 w-4" strokeWidth={1.6} />
        </button>

        <AnimatePresence mode="wait">
          {!accepted ? (
            <motion.div
              key="choice"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="relative z-10"
            >
              <img
                src="/stickers/cat-bouquet.png"
                alt="Sticker mèo tặng hoa"
                crossOrigin="anonymous"
                className="animate-sticker-bob mx-auto mb-2 h-24 w-24 object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.45)]"
              />

              <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-[#f2d0a4]/85">
                {FINALE_CONFIG.eyebrow}
              </p>

              <h2 className="mt-2 font-display text-[1.9rem] font-bold italic leading-tight sm:text-4xl">
                <span className="text-shimmer">{FINALE_CONFIG.title.replace(' 💗', '')}</span>{' '}
                <span className="not-italic">💗</span>
              </h2>

              {/* Part A: No-pressure heartfelt note */}
              <div className="mt-4 rounded-2xl border border-[#f2d0a4]/25 bg-white/8 px-4 py-3.5">
                <p className="text-[14.5px] font-light leading-relaxed text-[#fff5f8]/92">
                  {FINALE_CONFIG.heartfeltNote}
                </p>
              </div>

              {/* Part B: Playful interactive choice */}
              <div className="mt-5 flex flex-col items-center gap-3">
                <button
                  type="button"
                  onClick={handleAccept}
                  className="w-full rounded-full bg-gradient-to-r from-[#f2d0a4] via-[#ffe8ee] to-[#f5a7c0] px-6 py-3.5 text-sm font-semibold text-[#2b1e21] shadow-[0_12px_32px_-8px_rgba(245,167,192,0.75)] transition hover:brightness-105 active:scale-[0.98] sm:text-[15px]"
                >
                  {FINALE_CONFIG.acceptButton}
                </button>

                <div className="relative flex h-14 w-full items-center justify-center">
                  <motion.button
                    type="button"
                    animate={{ x: dodgePos.x, y: dodgePos.y }}
                    transition={{ type: 'spring', stiffness: 380, damping: 20 }}
                    onMouseEnter={triggerDodge}
                    onClick={triggerDodge}
                    className="rounded-full border border-[#fff5f8]/20 bg-white/6 px-5 py-2 text-xs font-medium text-[#fff5f8]/75 transition hover:border-[#f5a7c0]/40 sm:text-sm"
                  >
                    {rejectLabel}
                  </motion.button>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="certificate"
              initial={{ opacity: 0, scale: 0.92, rotate: -1.5 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ type: 'spring', damping: 20, stiffness: 210 }}
              className="relative z-10"
            >
              {/* Keepsake Chứng Nhận Kèo Hẹn Card */}
              <div className="stationery-paper relative overflow-hidden rounded-[22px] px-5 py-6 text-center">
                <div className="pointer-events-none absolute inset-2.5 rounded-[16px] border border-dashed border-[#c795a4]/60" />
                <img
                  src="/stickers/cat-heart.png"
                  alt="Sticker mèo ôm tim"
                  crossOrigin="anonymous"
                  className="animate-sticker-bob mx-auto mb-2 h-20 w-20 object-contain"
                />
                <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#8d5566]">
                  25 &middot; 12 &middot; 2026 &middot; ĐÃ CHỐT KÈO
                </p>
                <h3 className="mt-1.5 font-display text-2xl font-bold italic text-[#2b1e21] sm:text-3xl">
                  {FINALE_CONFIG.certificateTitle}
                </h3>
                <p className="mt-1 text-xs font-medium text-[#7b4a58]">{FINALE_CONFIG.certificateSubtitle}</p>
                <p className="mt-4 text-[14.5px] leading-relaxed text-[#2b1e21]/90">
                  {FINALE_CONFIG.certificateBody}
                </p>
                <div className="mt-4 rounded-xl bg-[#f5a7c0]/20 px-3.5 py-2 text-xs font-medium text-[#5c2c3b]">
                  {FINALE_CONFIG.certificateFooter}
                </div>
              </div>

              <button
                type="button"
                onClick={onAcceptFireworks}
                className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#f2d0a4]/35 bg-white/8 px-4 py-2 text-xs font-medium text-[#fff5f8] transition hover:bg-white/15"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#f2d0a4]" />
                Bắn pháo hoa nữa nè 💗
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Quick access to Comfort Box & Wealth Ticket */}
        <div className="relative z-10 mt-5 grid grid-cols-2 gap-2.5 border-t border-[#f2d0a4]/15 pt-4">
          <button
            type="button"
            onClick={onOpenComfort}
            className="flex items-center justify-center gap-1.5 rounded-2xl border border-[#f5a7c0]/25 bg-white/6 px-3 py-2.5 text-xs font-medium text-[#fff5f8]/90 transition hover:bg-white/12"
          >
            <HeartHandshake className="h-4 w-4 shrink-0 text-[#f5a7c0]" strokeWidth={1.6} />
            <span>Hộp khi bà mệt</span>
          </button>
          <button
            type="button"
            onClick={onOpenWealth}
            className="flex items-center justify-center gap-1.5 rounded-2xl border border-[#f2d0a4]/25 bg-white/6 px-3 py-2.5 text-xs font-medium text-[#fff5f8]/90 transition hover:bg-white/12"
          >
            <Sparkles className="h-4 w-4 shrink-0 text-[#f2d0a4]" strokeWidth={1.6} />
            <span>Bùa Vía Giàu 2026</span>
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
