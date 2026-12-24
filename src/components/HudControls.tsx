import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, Camera, Gift, HeartHandshake, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { SITE_CONFIG } from '../data/content';

interface Props {
  visible: boolean;
  completedCount: number;
  unlockedMax: number;
  total: number;
  allCompleted: boolean;
  muted: boolean;
  onToggleMute: () => void;
  onCleanView: () => void;
  onOpenComfort: () => void;
  onOpenWealth: () => void;
  onOpenCurrentMemory: () => void;
  onOpenFinale: () => void;
}

/** Atelier floating HUD tracking 1 -> 6 sequential progress and quick tools. */
export default function HudControls({
  visible,
  completedCount,
  unlockedMax,
  total,
  allCompleted,
  muted,
  onToggleMute,
  onCleanView,
  onOpenComfort,
  onOpenWealth,
  onOpenCurrentMemory,
  onOpenFinale,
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
            transition={{ duration: 0.65, ease: [0.2, 0.7, 0.2, 1] }}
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
                      className={`h-1.5 w-3.5 rounded-full transition-all duration-700 ${
                        i < completedCount
                          ? 'bg-gradient-to-r from-[#f2d0a4] to-[#f5a7c0] shadow-[0_0_8px_rgba(245,167,192,0.85)]'
                          : i + 1 === unlockedMax
                            ? 'bg-[#f5a7c0]/60'
                            : 'bg-white/15'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-[11px] font-light text-[#fff5f8]/70">
                  Đã mở {completedCount}/{total} mảnh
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
            transition={{ duration: 0.65, ease: [0.2, 0.7, 0.2, 1], delay: 0.08 }}
            className="safe-bottom pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-3"
          >
            <div className="atelier-glass pointer-events-auto flex items-center gap-1 rounded-full p-1.5">
              <button type="button" onClick={onOpenComfort} className="dock-btn">
                <HeartHandshake className="h-4 w-4 shrink-0 text-[#f5a7c0]" strokeWidth={1.6} />
                <span className="whitespace-nowrap">Khi bà mệt</span>
              </button>

              <span className="h-5 w-px bg-[#f2d0a4]/20" />

              <button type="button" onClick={onOpenWealth} className="dock-btn">
                <Sparkles className="h-4 w-4 shrink-0 text-[#f2d0a4]" strokeWidth={1.6} />
                <span className="whitespace-nowrap">Vía Giàu</span>
              </button>

              <span className="h-5 w-px bg-[#f2d0a4]/20" />

              {allCompleted ? (
                <button
                  type="button"
                  onClick={onOpenFinale}
                  className="dock-btn bg-gradient-to-r from-[#f5a7c0]/25 to-[#f2d0a4]/20 text-[#fff5f8]"
                >
                  <Gift className="h-4 w-4 shrink-0 text-[#f5a7c0]" strokeWidth={1.6} />
                  <span className="whitespace-nowrap">Bất ngờ cuối</span>
                </button>
              ) : (
                <button type="button" onClick={onOpenCurrentMemory} className="dock-btn relative">
                  <BookOpen className="h-4 w-4 shrink-0 text-[#fff5f8]" strokeWidth={1.6} />
                  <span className="whitespace-nowrap">Mở mảnh 0{unlockedMax}</span>
                  <span className="h-1.5 w-1.5 rounded-full bg-[#f5a7c0] shadow-[0_0_8px_#f5a7c0]" />
                </button>
              )}
            </div>
          </motion.nav>
        </>
      )}
    </AnimatePresence>
  );
}
