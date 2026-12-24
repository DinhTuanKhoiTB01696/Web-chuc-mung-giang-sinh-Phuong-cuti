import { motion } from 'framer-motion';
import { Sparkles, X } from 'lucide-react';
import { WEALTH_TICKET } from '../data/content';

interface Props {
  onBurstAgain: () => void;
  onClose: () => void;
}

/** Luxury champagne-pink foil VIP ticket Easter Egg ("Bùa Vía Giàu 2026"). */
export default function WealthTicketModal({ onBurstAgain, onClose }: Props) {
  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center px-5"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.3 } }}
    >
      <button
        type="button"
        aria-label="Đóng bùa vía giàu"
        onClick={onClose}
        className="absolute inset-0 bg-[#040308]/70 backdrop-blur-[5px]"
      />

      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="wealth-ticket-title"
        initial={{ y: 32, opacity: 0, scale: 0.92, rotate: -2 }}
        animate={{ y: 0, opacity: 1, scale: 1, rotate: 0 }}
        exit={{ y: 24, opacity: 0, scale: 0.95 }}
        transition={{ type: 'spring', damping: 20, stiffness: 210 }}
        className="relative w-full max-w-md overflow-hidden rounded-[24px] p-[1.5px] shadow-[0_28px_80px_-14px_rgba(245,167,192,0.45)]"
        style={{
          background: 'linear-gradient(135deg, #f2d0a4 0%, #fff5f8 35%, #f5a7c0 68%, #d4a97d 100%)',
        }}
      >
        <div
          className="relative overflow-hidden rounded-[22.5px] px-6 pb-6 pt-7 text-center text-[#2b1e21] sm:px-8"
          style={{
            background:
              'linear-gradient(155deg, #fff8f4 0%, #fae9ee 52%, #f7e4d9 100%)',
          }}
        >
          {/* Side ticket perforation notches */}
          <span className="pointer-events-none absolute -left-3.5 top-1/2 h-7 w-7 -translate-y-1/2 rounded-full bg-[#0b0610]" />
          <span className="pointer-events-none absolute -right-3.5 top-1/2 h-7 w-7 -translate-y-1/2 rounded-full bg-[#0b0610]" />

          {/* Subtle champagne inner double border */}
          <div className="pointer-events-none absolute inset-3 rounded-[16px] border border-[#c79a72]/45" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="absolute right-4 top-4 z-20 grid h-8 w-8 place-items-center rounded-full border border-[#2b1e21]/15 text-[#2b1e21]/65 transition hover:bg-[#2b1e21]/8 hover:text-[#2b1e21]"
          >
            <X className="h-4 w-4" strokeWidth={1.6} />
          </button>

          <div className="relative z-10">
            <div className="mx-auto mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#c79a72]/50 bg-white/75 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#7c4d58]">
              <Sparkles className="h-3 w-3 text-[#b57c4b]" strokeWidth={1.7} />
              VIP PASS &middot; 2026
            </div>

            <h2
              id="wealth-ticket-title"
              className="font-display text-3xl font-bold italic text-[#2b1e21] sm:text-[2.1rem]"
            >
              {WEALTH_TICKET.title}
            </h2>

            <p className="mt-1.5 text-xs font-medium uppercase tracking-[0.2em] text-[#8d5c68]">
              {WEALTH_TICKET.subtitle}
            </p>

            {/* Dashed perforation divider */}
            <div className="my-5 border-t border-dashed border-[#b58792]/55" />

            <p className="text-[15px] font-normal leading-[1.8] text-[#2b1e21]/90">
              {WEALTH_TICKET.message}
            </p>

            <div className="mt-5 rounded-xl border border-[#c79a72]/35 bg-white/60 px-4 py-2.5 text-[11px] font-medium tracking-wide text-[#6d4550]">
              {WEALTH_TICKET.footer}
            </div>

            <div className="mt-5 flex items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={onBurstAgain}
                className="flex items-center gap-2 rounded-full bg-[#2b1e21] px-5 py-2.5 text-xs font-medium tracking-wide text-[#faf3f0] transition hover:bg-[#3f2b30] active:scale-95 sm:text-sm"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#f2d0a4]" strokeWidth={1.7} />
                Bắn pháo vía giàu
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-[#2b1e21]/20 bg-white/65 px-4 py-2.5 text-xs font-medium text-[#2b1e21]/80 transition hover:bg-white sm:text-sm"
              >
                Cất vào ví
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
