import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import type { MemoryLetter } from '../data/content';

interface Props {
  letters: MemoryLetter[];
  index: number;
  preferredImage?: string;
  onSelectIndex: (idx: number) => void;
  onClose: () => void;
}

/** Fine-art Polaroid slot with unified Pink-Champagne film color grade & blush vignette. */
function StationeryPolaroid({
  src,
  secondarySrc,
  caption,
  isBlank,
  preferredImage,
}: {
  src: string;
  secondarySrc?: string;
  caption: string;
  isBlank: boolean;
  preferredImage?: string;
}) {
  const photos = [src, secondarySrc].filter((s): s is string => Boolean(s));
  const initialIdx = preferredImage && photos.indexOf(preferredImage) >= 0 ? photos.indexOf(preferredImage) : 0;
  const [photoIdx, setPhotoIdx] = useState(initialIdx);
  const [errored, setErrored] = useState(false);

  useEffect(() => {
    const nextIdx = preferredImage && photos.indexOf(preferredImage) >= 0 ? photos.indexOf(preferredImage) : 0;
    setPhotoIdx(nextIdx);
    setErrored(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, secondarySrc, preferredImage]);

  if (isBlank) {
    return (
      <div className="mx-auto mb-7 w-[82%] max-w-[270px] -rotate-1 rounded-[4px] border border-[#e3c8c0] bg-[#fffaf8] p-3 pb-10 shadow-[0_14px_34px_-12px_rgba(43,30,33,0.22)]">
        <div className="flex aspect-[4/5] flex-col items-center justify-center rounded-[2px] border border-dashed border-[#c995a4]/60 bg-gradient-to-br from-[#f8e6ec] via-[#f4dde5] to-[#f6e8df] px-5 text-center">
          <div className="mb-3 grid h-9 w-9 place-items-center rounded-full border border-[#c995a4]/50 text-[#8b5565]">
            <Plus className="h-4 w-4" strokeWidth={1.5} />
          </div>
          <p className="font-display text-[15px] italic leading-relaxed text-[#4c2e37]">
            Dành cho buổi đi chơi tiếp theo — nếu bà chịu đi cùng tui
          </p>
        </div>
        <p className="mt-3 text-center font-script text-lg text-[#7c535f]">Hẹn lần tới</p>
      </div>
    );
  }

  const currentSrc = photos[photoIdx];
  if (!currentSrc || errored) {
    return (
      <div className="mx-auto mb-7 w-[82%] max-w-[270px] rounded-[4px] border border-[#e3c8c0] bg-[#fffaf8] p-3 pb-9 shadow-[0_14px_34px_-12px_rgba(43,30,33,0.2)]">
        <div className="flex aspect-[4/5] items-center justify-center rounded-[2px] bg-gradient-to-br from-[#f5dee6] to-[#edd2dc] px-4 text-center">
          <p className="font-display text-sm italic text-[#6d4552]">{caption}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto mb-7 flex flex-col items-center">
      <figure className="relative w-[84%] max-w-[280px] rotate-[-1.2deg] rounded-[4px] border border-[#e3c8c0] bg-[#fffaf8] p-2.5 pb-10 shadow-[0_16px_38px_-12px_rgba(43,30,33,0.28)]">
        <div className="relative overflow-hidden rounded-[2px] bg-[#f3e4e0]">
          <img
            src={currentSrc}
            alt={caption}
            loading="eager"
            onError={() => setErrored(true)}
            className="pink-film-grade aspect-[4/5] w-full object-cover"
          />
          {/* Soft warm-blush vignette overlay matching the tree Polaroids */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at center, rgba(255, 196, 214, 0.08) 45%, rgba(43, 18, 30, 0.16) 100%)',
            }}
          />
        </div>
        <figcaption className="absolute bottom-2.5 left-0 right-0 text-center font-script text-lg text-[#6e4752]">
          {caption}
        </figcaption>
      </figure>

      {photos.length > 1 && (
        <div className="mt-3 flex items-center gap-2">
          {photos.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setPhotoIdx(idx);
                setErrored(false);
              }}
              className={`rounded-full px-3 py-1 text-[11px] font-medium transition ${
                idx === photoIdx
                  ? 'bg-[#2b1e21] text-[#faf3f0]'
                  : 'border border-[#2b1e21]/20 bg-white/60 text-[#2b1e21]/70 hover:bg-white'
              }`}
            >
              Ảnh {idx + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.15 } },
};
const itemAnim = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.65, ease: [0.2, 0.7, 0.2, 1] } },
};

/** Fine-art cream-blush stationery letter modal with espresso editorial typography and pastel pink highlighter. */
export default function LetterModal({ letters, index, preferredImage, onSelectIndex, onClose }: Props) {
  const letter = letters[index];
  const total = letters.length;
  const prevIdx = (index - 1 + total) % total;
  const nextIdx = (index + 1) % total;

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.35 } }}
    >
      <motion.button
        type="button"
        aria-label="Đóng thư"
        onClick={onClose}
        className="absolute inset-0 bg-[#040308]/72 backdrop-blur-[5px]"
      />

      <motion.article
        key={letter.id}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`letter-title-${letter.id}`}
        initial={{ y: 48, opacity: 0, scale: 0.97 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 36, opacity: 0, scale: 0.98 }}
        transition={{ type: 'spring', damping: 28, stiffness: 240 }}
        className="stationery-paper relative flex max-h-[90dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-[26px] sm:rounded-[24px]"
      >
        {/* Top chapter tabs & close button */}
        <div className="flex items-center justify-between gap-2 border-b border-[#2b1e21]/10 px-5 py-3.5 sm:px-8">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {letters.map((l, i) => (
              <button
                key={l.id}
                type="button"
                onClick={() => onSelectIndex(i)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-medium tracking-wider transition ${
                  i === index
                    ? 'bg-[#2b1e21] text-[#faf3f0]'
                    : 'text-[#2b1e21]/55 hover:bg-[#2b1e21]/8 hover:text-[#2b1e21]'
                }`}
              >
                {String(i + 1).padStart(2, '0')}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[#2b1e21]/15 text-[#2b1e21]/70 transition hover:bg-[#2b1e21]/8 hover:text-[#2b1e21]"
          >
            <X className="h-4 w-4" strokeWidth={1.6} />
          </button>
        </div>

        {/* Scrollable fine-art letter sheet */}
        <div className="letter-scroll overflow-y-auto px-6 pb-6 pt-6 sm:px-10 sm:pt-8">
          <motion.div variants={container} initial="hidden" animate="show">
            <motion.p
              variants={itemAnim}
              className="text-center text-[11px] font-medium uppercase tracking-[0.26em] text-[#8d5c68]"
            >
              {letter.dateTag} &middot; {String(index + 1).padStart(2, '0')}/{String(total).padStart(2, '0')}
            </motion.p>

            <motion.h2
              variants={itemAnim}
              id={`letter-title-${letter.id}`}
              className="mt-2.5 text-center font-display text-[1.65rem] font-bold leading-snug text-[#2b1e21] sm:text-[2.05rem]"
            >
              {letter.title}
            </motion.h2>

            <motion.div variants={itemAnim} className="mx-auto my-5 flex items-center justify-center gap-3">
              <span className="h-px w-12 bg-[#c798a4]/60" />
              <span className="h-1.5 w-1.5 rotate-45 bg-[#c798a4]" />
              <span className="h-px w-12 bg-[#c798a4]/60" />
            </motion.div>

            <motion.div variants={itemAnim}>
              <StationeryPolaroid
                src={letter.image}
                secondarySrc={letter.secondaryImage}
                caption={letter.label}
                isBlank={!letter.image}
                preferredImage={preferredImage}
              />
            </motion.div>

            {letter.paragraphs.map((p, i) => (
              <motion.p
                key={i}
                variants={itemAnim}
                className="mb-4 text-[15px] font-normal leading-[1.85] text-[#2b1e21]/88 sm:text-[15.5px]"
              >
                {p}
              </motion.p>
            ))}

            {/* Highlighted line with pastel pink editorial highlighter stroke */}
            <motion.div variants={itemAnim} className="my-6 px-1 text-center">
              <p className="font-display text-[17px] font-medium italic leading-[1.75] text-[#2b1e21] sm:text-[18.5px]">
                <span className="pink-highlighter">{letter.highlightedLine}</span>
              </p>
            </motion.div>

            <motion.p
              variants={itemAnim}
              className="mt-4 text-right font-script text-[1.7rem] text-[#6d3e4b]"
            >
              — {letter.signature}
            </motion.p>
          </motion.div>
        </div>

        {/* Footer navigation */}
        <div className="safe-bottom flex items-center justify-between gap-2.5 border-t border-[#2b1e21]/10 bg-[#f4e7e2]/80 px-5 pt-3 sm:px-8">
          <button
            type="button"
            onClick={() => onSelectIndex(prevIdx)}
            className="flex items-center gap-1.5 rounded-full border border-[#2b1e21]/20 bg-white/60 px-4 py-2.5 text-xs font-medium text-[#2b1e21] transition hover:bg-white sm:text-sm"
          >
            <ChevronLeft className="h-4 w-4" strokeWidth={1.6} />
            Trước
          </button>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full px-3.5 py-2.5 text-xs font-medium text-[#2b1e21]/65 transition hover:text-[#2b1e21] sm:text-sm"
          >
            Đóng lại
          </button>

          <button
            type="button"
            onClick={() => onSelectIndex(nextIdx)}
            className="flex items-center gap-1.5 rounded-full bg-[#2b1e21] px-4 py-2.5 text-xs font-medium text-[#faf3f0] shadow-sm transition hover:bg-[#3d2a2f] sm:text-sm"
          >
            Lá tiếp theo
            <ChevronRight className="h-4 w-4" strokeWidth={1.6} />
          </button>
        </div>
      </motion.article>
    </motion.div>
  );
}
