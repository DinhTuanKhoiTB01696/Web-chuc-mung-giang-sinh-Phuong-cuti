import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Scene3D, { type Stage } from './components/Scene3D';
import IntroScreen from './components/IntroScreen';
import HudControls from './components/HudControls';
import LetterModal from './components/LetterModal';
import ComfortBoxModal from './components/ComfortBoxModal';
import WealthTicketModal from './components/WealthTicketModal';
import { MEMORY_LETTERS, SITE_CONFIG, type TreePolaroidItem } from './data/content';
import { audioManager } from './utils/audioManager';

/**
 * V3 Pink Atelier Snowglobe orchestration:
 * INTRO -> UNIVERSE (with 7 hanging Polaroids, Comfort Box, Wealth Ticket & clean screenshot mode)
 */
export default function App() {
  const [isMobile] = useState(() => typeof window !== 'undefined' && window.innerWidth < 768);
  const [stage, setStage] = useState<Stage>('intro');
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [preferredImage, setPreferredImage] = useState<string | undefined>(undefined);
  const [readIds, setReadIds] = useState<Set<number>>(() => new Set());
  const [muted, setMuted] = useState(false);
  const [comfortOpen, setComfortOpen] = useState(false);
  const [wealthOpen, setWealthOpen] = useState(false);
  const [cleanView, setCleanView] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const cleanTimer = useRef<number>();

  useEffect(() => audioManager.subscribe(setMuted), []);

  useEffect(() => {
    if (stage !== 'universe') return;
    const a = window.setTimeout(() => setShowHint(true), 3200);
    const b = window.setTimeout(() => setShowHint(false), 9800);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, [stage]);

  useEffect(() => () => window.clearTimeout(cleanTimer.current), []);

  const openLetter = useCallback((idx: number, imageOverride?: string) => {
    setShowHint(false);
    setComfortOpen(false);
    setWealthOpen(false);
    setPreferredImage(imageOverride);
    setActiveIdx(idx);
    setReadIds((prev) => {
      const id = MEMORY_LETTERS[idx].id;
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  }, []);

  const handlePolaroidSelect = useCallback(
    (item: TreePolaroidItem) => {
      const idx = MEMORY_LETTERS.findIndex((l) => l.id === item.letterId);
      if (idx >= 0) openLetter(idx, item.image || undefined);
    },
    [openLetter],
  );

  const handleReadLetters = () => {
    const firstUnread = MEMORY_LETTERS.findIndex((l) => !readIds.has(l.id));
    openLetter(firstUnread >= 0 ? firstUnread : 0);
  };

  const handleOpenComfort = () => {
    setShowHint(false);
    setActiveIdx(null);
    setWealthOpen(false);
    setComfortOpen(true);
  };

  const handleOpenWealth = () => {
    setShowHint(false);
    setActiveIdx(null);
    setComfortOpen(false);
    setBurstKey((k) => k + 1);
    setWealthOpen(true);
    try {
      navigator.vibrate?.([25, 45, 70]);
    } catch {
      /* noop */
    }
  };

  const handleCleanView = () => {
    setShowHint(false);
    setCleanView(true);
    window.clearTimeout(cleanTimer.current);
    cleanTimer.current = window.setTimeout(() => setCleanView(false), 6000);
  };

  const modalOpen = activeIdx !== null || comfortOpen || wealthOpen;
  const hudVisible = stage === 'universe' && !modalOpen && !cleanView;

  return (
    <main className="fixed inset-0 select-none overflow-hidden">
      <Scene3D
        stage={stage}
        isMobile={isMobile}
        readIds={readIds}
        modalOpen={modalOpen}
        cleanView={cleanView}
        burstKey={burstKey}
        onPolaroidSelect={handlePolaroidSelect}
      />

      {/* Tap anywhere during clean screenshot mode to bring UI back immediately */}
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
        readCount={readIds.size}
        total={MEMORY_LETTERS.length}
        muted={muted}
        onToggleMute={() => audioManager.toggleMute()}
        onCleanView={handleCleanView}
        onOpenComfort={handleOpenComfort}
        onOpenWealth={handleOpenWealth}
        onReadLetters={handleReadLetters}
      />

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
            <p className="atelier-glass animate-floaty rounded-full px-4 py-2 text-center text-xs font-light tracking-wide text-[#fff5f8]/85 sm:text-[13px]">
              {SITE_CONFIG.universeHint}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {activeIdx !== null && (
          <LetterModal
            key="letter"
            letters={MEMORY_LETTERS}
            index={activeIdx}
            preferredImage={preferredImage}
            onSelectIndex={(idx) => openLetter(idx)}
            onClose={() => setActiveIdx(null)}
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
    </main>
  );
}
