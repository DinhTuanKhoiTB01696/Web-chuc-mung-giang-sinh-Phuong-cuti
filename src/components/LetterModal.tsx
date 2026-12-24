import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, Heart, Lock, X } from 'lucide-react';
import type { MemoryChapter } from '../data/content';

interface Props {
  chapters: MemoryChapter[];
  chapterIndex: number;
  unlockedMax: number;
  completedIds: Set<number>;
  onSelectChapter: (idx: number) => void;
  onLockedTap: () => void;
  onChapterComplete: (chapterId: number, nextIndex: number | null) => void;
  onOpenFinale: () => void;
  onClose: () => void;
}

const flipVariants = {
  enter: (dir: number) => ({
    rotateY: dir >= 0 ? 18 : -18,
    x: dir >= 0 ? 36 : -36,
    opacity: 0,
    scale: 0.96,
  }),
  center: {
    rotateY: 0,
    x: 0,
    opacity: 1,
    scale: 1,
    transition: { type: 'spring', stiffness: 250, damping: 24 },
  },
  exit: (dir: number) => ({
    rotateY: dir >= 0 ? -18 : 18,
    x: dir >= 0 ? -36 : 36,
    opacity: 0,
    scale: 0.96,
    transition: { duration: 0.22, ease: 'easeIn' },
  }),
};

/**
 * V4 IG Post + 3D Book-Flip Split-Card Modal:
 * - Desktop: Left = Polaroid/IG photo + floating cat sticker, Right = bite-sized message card + step button
 * - Mobile: Top = clean-crop photo + cat sticker, Bottom = short card + step button
 * - Strictly enforces sequential unlock across chapters 1 -> 6
 */
export default function LetterModal({
  chapters,
  chapterIndex,
  unlockedMax,
  completedIds,
  onSelectChapter,
  onLockedTap,
  onChapterComplete,
  onOpenFinale,
  onClose,
}: Props) {
  const chapter = chapters[chapterIndex];
  const [slideIdx, setSlideIdx] = useState(0);
  const [direction, setDirection] = useState(1);
  const [photoToggle, setPhotoToggle] = useState(0);
  const [liked, setLiked] = useState(false);

  useEffect(() => {
    setSlideIdx(0);
    setDirection(1);
    setPhotoToggle(0);
    setLiked(false);
  }, [chapter.id]);

  useEffect(() => {
    setPhotoToggle(0);
  }, [slideIdx]);

  const slides = chapter.slides;
  const slide = slides[Math.min(slideIdx, slides.length - 1)];
  const isLastSlide = slideIdx >= slides.length - 1;
  const isLastChapter = chapterIndex >= chapters.length - 1;
  const photoOptions = [slide.image, slide.secondaryImage].filter((s): s is string => Boolean(s));
  const activePhoto = photoOptions[photoToggle] || slide.image;

  const handleNext = () => {
    setDirection(1);
    if (!isLastSlide) {
      setSlideIdx((s) => s + 1);
      return;
    }
    // Finishing the final slide unlocks the next chapter & flips directly into it (or Finale after #6)
    onChapterComplete(chapter.id, !isLastChapter ? chapterIndex + 1 : null);
    if (isLastChapter) {
      onOpenFinale();
    }
  };

  const handlePrevSlide = () => {
    if (slideIdx <= 0) return;
    setDirection(-1);
    setSlideIdx((s) => s - 1);
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.3 } }}
    >
      <button
        type="button"
        aria-label="Đóng mảnh ký ức"
        onClick={onClose}
        className="absolute inset-0 bg-[#040308]/78 backdrop-blur-[6px]"
      />

      <motion.article
        role="dialog"
        aria-modal="true"
        aria-labelledby={`chapter-title-${chapter.id}`}
        initial={{ y: 36, opacity: 0, scale: 0.96 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 24, opacity: 0, scale: 0.97 }}
        transition={{ type: 'spring', damping: 26, stiffness: 230 }}
        className="stationery-paper relative flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-[26px]"
      >
        {/* Top Sequential Chapter Strip (1 -> 6) */}
        <div className="flex items-center justify-between gap-2 border-b border-[#2b1e21]/10 bg-[#f6eae5]/90 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {chapters.map((ch, idx) => {
              const isLocked = ch.id > unlockedMax;
              const isActive = idx === chapterIndex;
              const isDone = completedIds.has(ch.id);
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => {
                    if (isLocked) {
                      onLockedTap();
                    } else {
                      setDirection(idx >= chapterIndex ? 1 : -1);
                      onSelectChapter(idx);
                    }
                  }}
                  className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium tracking-wider transition ${
                    isActive
                      ? 'bg-[#2b1e21] text-[#faf3f0] shadow-sm'
                      : isLocked
                        ? 'border border-[#2b1e21]/10 bg-[#2b1e21]/5 text-[#2b1e21]/35'
                        : isDone
                          ? 'border border-[#d898ac]/50 bg-[#f5a7c0]/20 text-[#5c2c3b] hover:bg-[#f5a7c0]/35'
                          : 'border border-[#2b1e21]/15 bg-white/70 text-[#2b1e21]/80 hover:bg-white'
                  }`}
                >
                  {isLocked && <Lock className="h-2.5 w-2.5" strokeWidth={2} />}
                  <span>0{ch.id}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[#2b1e21]/15 bg-white/60 text-[#2b1e21]/75 transition hover:bg-white hover:text-[#2b1e21]"
          >
            <X className="h-4 w-4" strokeWidth={1.7} />
          </button>
        </div>

        {/* Main 3D Book-Flip IG Split-Card */}
        <div className="letter-scroll book-perspective flex-1 overflow-y-auto p-4 sm:p-6">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={`${chapter.id}-${slideIdx}`}
              custom={direction}
              variants={flipVariants}
              initial="enter"
              animate="center"
              exit="exit"
              style={{ transformOrigin: 'left center' }}
              className="grid grid-cols-1 items-center gap-5 md:grid-cols-[1.02fr_1fr] md:gap-7"
            >
              {/* LEFT / TOP: IG Post Polaroid Card + Floating Cat Sticker */}
              <div className="relative mx-auto w-full max-w-[380px]">
                <div className="overflow-hidden rounded-[20px] border border-[#e3c7bf] bg-[#fffaf8] shadow-[0_18px_40px_-14px_rgba(43,30,33,0.28)]">
                  {/* Mini IG Post Header */}
                  <div className="flex items-center justify-between px-3.5 py-2.5">
                    <div className="flex items-center gap-2">
                      <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-tr from-[#f5a7c0] to-[#f2d0a4] font-script text-sm font-bold text-[#2b1e21]">
                        K
                      </span>
                      <div className="leading-tight">
                        <p className="text-xs font-semibold text-[#2b1e21]">khoi.for.phuong</p>
                        <p className="text-[10px] text-[#855a66]">{chapter.dateTag}</p>
                      </div>
                    </div>
                    <span className="rounded-full bg-[#f5a7c0]/20 px-2.5 py-0.5 text-[10px] font-semibold text-[#7a3f52]">
                      {slideIdx + 1}/{slides.length}
                    </span>
                  </div>

                  {/* Clean-Crop Film-Graded Photo */}
                  <div className="relative aspect-[4/4] w-full overflow-hidden bg-[#f2e2de] sm:aspect-[4/4.3]">
                    <img
                      src={activePhoto}
                      alt={slide.imageCaption}
                      crossOrigin="anonymous"
                      loading="eager"
                      className="pink-film-grade h-full w-full object-cover"
                    />
                    <div
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          'radial-gradient(circle at center, rgba(255, 196, 214, 0.08) 45%, rgba(43, 18, 30, 0.14) 100%)',
                      }}
                    />

                    {/* Optional secondary photo switcher (e.g. Nhà Tù Hạnh Phúc movie screen in Ch. 2 Slide 3) */}
                    {photoOptions.length > 1 && (
                      <div className="absolute bottom-2.5 left-2.5 z-10 flex items-center gap-1.5">
                        {photoOptions.map((_, pIdx) => (
                          <button
                            key={pIdx}
                            type="button"
                            onClick={() => setPhotoToggle(pIdx)}
                            className={`rounded-full px-2.5 py-1 text-[10px] font-semibold backdrop-blur-md transition ${
                              pIdx === photoToggle
                                ? 'bg-[#2b1e21]/85 text-[#fff5f8]'
                                : 'bg-white/75 text-[#2b1e21] hover:bg-white'
                            }`}
                          >
                            {pIdx === 0 ? 'Gương Noel' : 'Rạp phim'}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Mini IG Caption Bar */}
                  <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
                    <p className="truncate text-xs font-medium text-[#4a2f37]">{slide.imageCaption}</p>
                    <button
                      type="button"
                      onClick={() => setLiked((v) => !v)}
                      aria-label="Thả tim ảnh"
                      className="shrink-0 p-1 text-[#d45780] transition active:scale-125"
                    >
                      <Heart className="h-4 w-4" fill={liked ? '#e25a88' : 'none'} strokeWidth={1.8} />
                    </button>
                  </div>
                </div>

                {/* Floating Die-Cut Cat Sticker perched cleanly on photo corner */}
                <img
                  src={slide.sticker}
                  alt="Sticker mèo trắng dễ thương"
                  crossOrigin="anonymous"
                  className="animate-sticker-bob pointer-events-none absolute bottom-10 -right-3 z-20 h-20 w-20 object-contain drop-shadow-[0_8px_14px_rgba(43,30,33,0.28)] sm:bottom-11 sm:-right-5 sm:h-24 sm:w-24"
                />
              </div>

              {/* RIGHT / BOTTOM: Bite-Sized Flipbook Story Card */}
              <div className="flex flex-col justify-between px-1 pt-2 md:py-2">
                <div>
                  {/* IG-Stories-style slide progress bars */}
                  <div className="mb-4 flex items-center gap-1.5">
                    {slides.map((_, idx) => (
                      <span
                        key={idx}
                        className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                          idx <= slideIdx
                            ? 'bg-gradient-to-r from-[#e684a7] to-[#d9a679]'
                            : 'bg-[#2b1e21]/12'
                        }`}
                      />
                    ))}
                  </div>

                  <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9a5e70]">
                    Mảnh 0{chapter.id}/0{chapters.length} &middot; {chapter.dateTag}
                  </p>

                  <h2
                    id={`chapter-title-${chapter.id}`}
                    className="mt-1.5 font-display text-[1.45rem] font-bold leading-snug text-[#2b1e21] sm:text-[1.85rem]"
                  >
                    {chapter.title}
                  </h2>

                  <p className="mt-4 text-[15px] font-normal leading-[1.8] text-[#2b1e21]/90 sm:text-[16px]">
                    {slide.text}
                  </p>

                  {slide.highlight && (
                    <div className="mt-4 rounded-2xl border border-[#e6b7c5]/60 bg-white/60 px-4 py-3.5">
                      <p className="font-display text-[16px] font-medium italic leading-relaxed text-[#2b1e21]">
                        <span className="pink-highlighter">{slide.highlight}</span>
                      </p>
                    </div>
                  )}
                </div>

                {/* Step Navigation Buttons */}
                <div className="mt-6 flex items-center gap-2.5">
                  {slideIdx > 0 && (
                    <button
                      type="button"
                      onClick={handlePrevSlide}
                      aria-label="Trang trước"
                      className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-[#2b1e21]/20 bg-white/75 text-[#2b1e21] transition hover:bg-white active:scale-95"
                    >
                      <ChevronLeft className="h-4 w-4" strokeWidth={1.8} />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleNext}
                    className="flex-1 rounded-full bg-gradient-to-r from-[#2b1e21] via-[#452831] to-[#2b1e21] px-5 py-3.5 text-sm font-semibold text-[#faf3f0] shadow-[0_10px_26px_-8px_rgba(43,30,33,0.55)] transition hover:brightness-110 active:scale-[0.98]"
                  >
                    {slide.nextButtonText}
                  </button>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.article>
    </motion.div>
  );
}
