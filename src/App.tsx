import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Scene3D, { type Stage } from './components/Scene3D';
import IntroScreen from './components/IntroScreen';
import HudControls from './components/HudControls';
import LetterModal from './components/LetterModal';
import ComfortBoxModal from './components/ComfortBoxModal';
import WealthTicketModal from './components/WealthTicketModal';
import FinaleOverlay from './components/FinaleOverlay';
import { MEMORY_CHAPTERS, SITE_CONFIG, type MemoryChapter } from './data/content';
import { audioManager } from './utils/audioManager';

/**
 * V4 Sequential 3D Pink Atelier Tree + IG Flipbook Memories:
 * - Strictly unlocks chapters 1 -> 2 -> 3 -> 4 -> 5 -> 6 sequentially
 * - Locked Polaroids trigger a cute toast ("Mở mảnh trước đã nha bà ơi 🫣")
 * - Completing Chapter 6 reveals the Dual Grand Finale
 */
export default function App() {
  const [isMobile] = useState(() => typeof window !== 'undefined' && window.innerWidth < 768);
  const [stage, setStage] = useState<Stage>('intro');
  const [unlockedMax, setUnlockedMax] = useState(1);
  const [completedIds, setCompletedIds] = useState<Set<number>>(() => new Set());
  const [activeChapterIdx, setActiveChapterIdx] = useState<number | null>(null);
  const [muted, setMuted] = useState(false);
  const [comfortOpen, setComfortOpen] = useState(false);
  const [wealthOpen, setWealthOpen] = useState(false);
  const [finaleOpen, setFinaleOpen] = useState(false);
  const [cleanView, setCleanView] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [lockedToast, setLockedToast] = useState(false);
  const cleanTimer = useRef<number>();
  const toastTimer = useRef<number>();

  useEffect(() => audioManager.subscribe(setMuted), []);

  // Preload all slide photos & cat stickers so 3D book-flips render instantaneously with zero flicker
  useEffect(() => {
    const urls = new Set<string>();
    MEMORY_CHAPTERS.forEach((ch) => {
      ch.slides.forEach((s) => {
        if (s.image) urls.add(s.image);
        if (s.secondaryImage) urls.add(s.secondaryImage);
        if (s.sticker) urls.add(s.sticker);
      });
    });
    urls.forEach((src) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = src;
    });
  }, []);

  useEffect(() => {
    if (stage !== 'universe') return;
    const a = window.setTimeout(() => setShowHint(true), 3000);
    const b = window.setTimeout(() => setShowHint(false), 9500);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, [stage]);

  useEffect(
    () => () => {
      window.clearTimeout(cleanTimer.current);
      window.clearTimeout(toastTimer.current);
    },
    [],
  );

  const showLockedToast = useCallback(() => {
    setLockedToast(true);
    try {
      navigator.vibrate?.(20);
    } catch {
      /* noop */
    }
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setLockedToast(false), 2400);
  }, []);

  const openChapterByIndex = useCallback(
    (idx: number) => {
      const target = MEMORY_CHAPTERS[idx];
      if (!target) return;
      if (target.id > unlockedMax) {
        showLockedToast();
        return;
      }
      setShowHint(false);
      setComfortOpen(false);
      setWealthOpen(false);
      setFinaleOpen(false);
      setActiveChapterIdx(idx);
    },
    [unlockedMax, showLockedToast],
  );

  const handleChapterSelect = useCallback(
    (chapter: MemoryChapter) => {
      const idx = MEMORY_CHAPTERS.findIndex((c) => c.id === chapter.id);
      if (idx >= 0) openChapterByIndex(idx);
    },
    [openChapterByIndex],
  );

  const handleChapterComplete = useCallback((chapterId: number, nextIndex: number | null) => {
    setCompletedIds((prev) => {
      if (prev.has(chapterId)) return prev;
      const next = new Set(prev);
      next.add(chapterId);
      return next;
    });
    setUnlockedMax((prev) => Math.min(MEMORY_CHAPTERS.length, Math.max(prev, chapterId + 1)));
    if (nextIndex !== null) {
      setActiveChapterIdx(nextIndex);
    }
  }, []);

  const handleOpenCurrentMemory = () => {
    const idx = Math.min(unlockedMax - 1, MEMORY_CHAPTERS.length - 1);
    openChapterByIndex(idx);
  };

  const handleOpenComfort = () => {
    setShowHint(false);
    setActiveChapterIdx(null);
    setWealthOpen(false);
    setFinaleOpen(false);
    setComfortOpen(true);
  };

  const handleOpenWealth = () => {
    setShowHint(false);
    setActiveChapterIdx(null);
    setComfortOpen(false);
    setFinaleOpen(false);
    setBurstKey((k) => k + 1);
    setWealthOpen(true);
    try {
      navigator.vibrate?.([25, 45, 70]);
    } catch {
      /* noop */
    }
  };

  const handleOpenFinale = () => {
    setShowHint(false);
    setActiveChapterIdx(null);
    setComfortOpen(false);
    setWealthOpen(false);
    setBurstKey((k) => k + 1);
    setFinaleOpen(true);
  };

  const handleCleanView = () => {
    setShowHint(false);
    setCleanView(true);
    window.clearTimeout(cleanTimer.current);
    cleanTimer.current = window.setTimeout(() => setCleanView(false), 6000);
  };

  const allCompleted = completedIds.size >= MEMORY_CHAPTERS.length;
  const modalOpen = activeChapterIdx !== null || comfortOpen || wealthOpen || finaleOpen;
  const hudVisible = stage === 'universe' && !modalOpen && !cleanView;

  return (
    <main className="fixed inset-0 select-none overflow-hidden">
      <Scene3D
        stage={stage}
        isMobile={isMobile}
        unlockedMax={unlockedMax}
        completedIds={completedIds}
        modalOpen={modalOpen}
        cleanView={cleanView}
        burstKey={burstKey}
        onChapterSelect={handleChapterSelect}
        onLockedTap={showLockedToast}
      />

      {cleanView && (
        <button
          type="button"
          aria-label="Hiện lại giao diện"
          onClick={() => {
            window.clearTimeout(cleanTimer.current);
            setCleanView(false);
          }}
          className="fixed inset-0 z-30 cursor-default bg-transparent"
        />
      )}

      <AnimatePresence>
        {stage === 'intro' && <IntroScreen key="intro" onIgnite={() => setStage('universe')} />}
      </AnimatePresence>

      <HudControls
        visible={hudVisible}
        completedCount={completedIds.size}
        unlockedMax={unlockedMax}
        total={MEMORY_CHAPTERS.length}
        allCompleted={allCompleted}
        muted={muted}
        onToggleMute={() => audioManager.toggleMute()}
        onCleanView={handleCleanView}
        onOpenComfort={handleOpenComfort}
        onOpenWealth={handleOpenWealth}
        onOpenCurrentMemory={handleOpenCurrentMemory}
        onOpenFinale={handleOpenFinale}
      />

      {/* Locked memory gentle toast */}
      <AnimatePresence>
        {lockedToast && (
          <motion.div
            key="locked-toast"
            initial={{ opacity: 0, y: -14, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            className="pointer-events-none fixed inset-x-0 top-20 z-[60] flex justify-center px-5"
          >
            <div className="atelier-card rounded-full px-5 py-2.5 text-center text-xs font-medium text-[#fff5f8] sm:text-sm">
              {SITE_CONFIG.lockedToast}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showHint && hudVisible && (
          <motion.div
            key="hint"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.7 }}
            className="pointer-events-none fixed inset-x-0 bottom-24 z-30 flex justify-center px-6 sm:bottom-28"
          >
            <p className="atelier-glass animate-floaty rounded-full px-4 py-2 text-center text-xs font-light tracking-wide text-[#fff5f8]/90 sm:text-[13px]">
              {SITE_CONFIG.universeHint}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {activeChapterIdx !== null && (
          <LetterModal
            key="flipbook"
            chapters={MEMORY_CHAPTERS}
            chapterIndex={activeChapterIdx}
            unlockedMax={unlockedMax}
            completedIds={completedIds}
            onSelectChapter={openChapterByIndex}
            onLockedTap={showLockedToast}
            onChapterComplete={handleChapterComplete}
            onOpenFinale={handleOpenFinale}
            onClose={() => setActiveChapterIdx(null)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {comfortOpen && <ComfortBoxModal key="comfort" onClose={() => setComfortOpen(false)} />}
      </AnimatePresence>

      <AnimatePresence>
        {wealthOpen && (
          <WealthTicketModal
            key="wealth"
            onBurstAgain={() => setBurstKey((k) => k + 1)}
            onClose={() => setWealthOpen(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {finaleOpen && (
          <FinaleOverlay
            key="finale"
            onAcceptFireworks={() => setBurstKey((k) => k + 1)}
            onOpenComfort={handleOpenComfort}
            onOpenWealth={handleOpenWealth}
            onClose={() => setFinaleOpen(false)}
          />
        )}
      </AnimatePresence>
    </main>
  );
}
