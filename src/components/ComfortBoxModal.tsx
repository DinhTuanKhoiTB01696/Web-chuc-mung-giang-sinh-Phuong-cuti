import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { HeartHandshake, RefreshCw, X } from 'lucide-react';
import { COMFORT_NOTES } from '../data/content';

interface Props {
  onClose: () => void;
}

/** Crystal Comfort Box — "Mở khi bà thấy mệt" */
export default function ComfortBoxModal({ onClose }: Props) {
  const [idx, setIdx] = useState(() => Math.floor(Math.random() * COMFORT_NOTES.length));

  const drawAnother = () => {
    setIdx((prev) => {
      if (COMFORT_NOTES.length <= 1) return 0;
      let next = prev;
      while (next === prev) next = Math.floor(Math.random() * COMFORT_NOTES.length);
      return next;
    });
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center px-5"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.3 } }}
    >
      <button
        type="button"
        aria-label="Đóng hộp"
        onClick={onClose}
        className="absolute inset-0 bg-[#040308]/72 backdrop-blur-[6px]"
      />

      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="comfort-box-title"
        initial={{ y: 28, opacity: 0, scale: 0.95 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 20, opacity: 0, scale: 0.96 }}
        transition={{ type: 'spring', damping: 24, stiffness: 230 }}
        className="atelier-card relative w-full max-w-md overflow-hidden rounded-[28px] px-6 pb-6 pt-7 text-center sm:px-8"
      >
        <div className="pointer-events-none absolute -top-20 left-1/2 h-40 w-64 -translate-x-1/2 rounded-full bg-[#f5a7c0]/18 blur-3xl" />

        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng"
          className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full border border-[#f2d0a4]/20 text-[#fff5f8]/65 transition hover:bg-white/10 hover:text-[#fff5f8]"
        >
          <X className="h-4 w-4" strokeWidth={1.5} />
        </button>

        <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-full border border-[#f5a7c0]/35 bg-[#f5a7c0]/12 text-[#f5a7c0]">
          <HeartHandshake className="h-5 w-5" strokeWidth={1.5} />
        </div>

        <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#f2d0a4]/80">
          Hộp pha lê &middot; Mẩu {String(idx + 1).padStart(2, '0')}/{String(COMFORT_NOTES.length).padStart(2, '0')}
        </p>

        <h2
          id="comfort-box-title"
          className="mt-2 font-display text-2xl font-bold italic text-[#fff5f8] sm:text-[1.7rem]"
        >
          Mở khi bà thấy mệt
        </h2>

        {/* Crystal note slip */}
        <div className="mt-6 min-h-[144px] rounded-2xl border border-[#f2d0a4]/25 bg-[#faf3f0] px-5 py-6 text-[#2b1e21] shadow-inner flex items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.p
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.32 }}
              className="font-display text-[17px] italic leading-relaxed text-[#2b1e21]"
            >
              “{COMFORT_NOTES[idx]}”
            </motion.p>
          </AnimatePresence>
        </div>

        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={drawAnother}
            className="flex items-center gap-2 rounded-full bg-gradient-to-r from-[#f2d0a4] to-[#f5a7c0] px-5 py-2.5 text-sm font-semibold text-[#231419] shadow-[0_8px_24px_-6px_rgba(245,167,192,0.65)] transition hover:brightness-105 active:scale-95"
          >
            <RefreshCw className="h-4 w-4" strokeWidth={1.8} />
            Rút mẩu khác
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-[#f2d0a4]/25 bg-white/5 px-4 py-2.5 text-sm font-medium text-[#fff5f8]/80 transition hover:bg-white/10"
          >
            Đóng lại
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
