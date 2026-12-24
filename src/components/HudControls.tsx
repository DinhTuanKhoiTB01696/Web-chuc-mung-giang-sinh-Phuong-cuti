import { AnimatePresence, motion } from 'framer-motion';
import { Camera, HeartHandshake, Mail, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { SITE_CONFIG } from '../data/content';

interface Props {
  visible: boolean;
  readCount: number;
  total: number;
  muted: boolean;
  onToggleMute: () => void;
  onCleanView: () => void;
  onOpenComfort: () => void;
  onOpenWealth: () => void;
  onReadLetters: () => void;
}

/** Clean minimalist atelier HUD — zero emojis, crisp thin-stroke lucide-react icons only. */
export default function HudControls({
  visible,
  readCount,
  total,
  muted,
  onToggleMute,
  onCleanView,
  onOpenComfort,
  onOpenWealth,
  onReadLetters,
}: Props) {
  return (
    <AnimatePresence>
      {visible && (
        <>
          <motion.header
            key="hud-top"
            initial={{ opacity: 0, y: -18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -18 }}
            transition={{ duration: 0.7, ease: [0.2, 0.7, 0.2, 1] }}
            className="safe-top pointer-events-none fixed inset-x-0 top-0 z-30 flex items-start justify-between gap-3 px-4 sm:px-6"
          >
            <div className="atelier-glass pointer-events-auto rounded-2xl px-4 py-2.5">
              <p className="font-display text-[15px] italic leading-tight text-[#fff5f8] glow-text sm:text-[17px]">
                {SITE_CONFIG.headerTitle}
              </p>
              <div className="mt-1.5 flex items-center gap-2">
                <div className="flex gap-1">
                  {Array.from({ length: total }, (_, i) => (
                    <span
                      key={i}
                      className={`h-1 w-3 rounded-full transition-all duration-700 ${
                        i < readCount
                          ? 'bg-gradient-to-r from-[#f2d0a4] to-[#f5a7c0] shadow-[0_0_8px_rgba(245,167,192,0.85)]'
                          : 'bg-white/15'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-[11px] font-light text-[#fff5f8]/65">
                  {readCount}/{total} lá thư
                </span>
              </div>
            </div>

            <div className="pointer-events-auto flex items-center gap-2">
              <button
                type="button"
                onClick={onCleanView}
                aria-label="Chế độ chụp màn hình"
                title="Ẩn giao diện để chụp màn hình"
                className="atelier-glass grid h-10 w-10 place-items-center rounded-full text-[#fff5f8]/85 transition hover:border-[#f5a7c0]/50 hover:text-[#fff5f8]"
              >
                <Camera className="h-[17px] w-[17px]" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={onToggleMute}
                aria-label={muted ? 'Bật nhạc' : 'Tắt nhạc'}
                className="atelier-glass grid h-10 w-10 place-items-center rounded-full text-[#fff5f8]/85 transition hover:border-[#f5a7c0]/50 hover:text-[#fff5f8]"
              >
                {muted ? (
                  <VolumeX className="h-[17px] w-[17px]" strokeWidth={1.5} />
                ) : (
                  <Volume2 className="h-[17px] w-[17px]" strokeWidth={1.5} />
                )}
              </button>
            </div>
          </motion.header>

          <motion.nav
            key="hud-dock"
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 26 }}
            transition={{ duration: 0.7, ease: [0.2, 0.7, 0.2, 1], delay: 0.08 }}
            className="safe-bottom pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-3"
          >
            <div className="atelier-glass pointer-events-auto flex items-center gap-1 rounded-full p-1.5">
              <button type="button" onClick={onOpenComfort} className="dock-btn">
                <HeartHandshake className="h-4 w-4 shrink-0 text-[#f5a7c0]" strokeWidth={1.5} />
                <span className="whitespace-nowrap">Hộp khi bà mệt</span>
              </button>

              <span className="h-5 w-px bg-[#f2d0a4]/20" />

              <button type="button" onClick={onOpenWealth} className="dock-btn">
                <Sparkles className="h-4 w-4 shrink-0 text-[#f2d0a4]" strokeWidth={1.5} />
                <span className="whitespace-nowrap">Vía Giàu 2026</span>
              </button>

              <span className="h-5 w-px bg-[#f2d0a4]/20" />

              <button type="button" onClick={onReadLetters} className="dock-btn relative">
                <Mail className="h-4 w-4 shrink-0 text-[#fff5f8]" strokeWidth={1.5} />
                <span className="whitespace-nowrap">Đọc thư</span>
                {readCount < total && (
                  <span className="absolute right-2.5 top-2 h-1.5 w-1.5 rounded-full bg-[#f5a7c0] shadow-[0_0_8px_#f5a7c0]" />
                )}
              </button>
            </div>
          </motion.nav>
        </>
      )}
    </AnimatePresence>
  );
}
