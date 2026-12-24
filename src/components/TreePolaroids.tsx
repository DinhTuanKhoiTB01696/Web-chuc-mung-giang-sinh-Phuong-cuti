import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { Check, Lock, Sparkles } from 'lucide-react';
import * as THREE from 'three';
import { TREE_BASE_Y, TREE_HEIGHT, treeRadiusAt } from './RealisticPinkTree';
import type { MemoryChapter } from '../data/content';

interface Props {
  chapters: MemoryChapter[];
  unlockedMax: number;
  completedIds: Set<number>;
  revealed: boolean;
  showLabels: boolean;
  onSelectUnlocked: (chapter: MemoryChapter, worldPos: THREE.Vector3) => void;
  onSelectLocked: (chapter: MemoryChapter) => void;
}

/** 6 well-spaced Polaroids orbiting the Pink Atelier tree. #1 is front-center so it greets her immediately. */
const PLACEMENTS: { h: number; angle: number; tiltZ: number }[] = [
  { h: 0.56, angle: 0.0, tiltZ: 0.03 },      // 01 front-center (initial unlocked hero)
  { h: 0.36, angle: 0.82, tiltZ: -0.06 },    // 02 front-right
  { h: 0.32, angle: -0.84, tiltZ: 0.06 },    // 03 front-left
  { h: 0.52, angle: 1.98, tiltZ: -0.05 },    // 04 mid-right
  { h: 0.46, angle: -2.02, tiltZ: 0.05 },    // 05 mid-left
  { h: 0.30, angle: Math.PI, tiltZ: -0.04 }, // 06 back-center
];

function buildPolaroidCanvas(chapter: MemoryChapter, locked: boolean, img?: HTMLImageElement): HTMLCanvasElement {
  const W = 512;
  const H = 640;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;

  if (locked) {
    // Frosted dim plum-blush veil so future chapters stay mysterious until unlocked
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#362333');
    bg.addColorStop(1, '#221524');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = 'rgba(242, 208, 164, 0.25)';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, W - 8, H - 8);

    const pad = 34;
    const winW = W - pad * 2;
    const winH = 468;
    const winBg = ctx.createLinearGradient(pad, pad, pad + winW, pad + winH);
    winBg.addColorStop(0, 'rgba(245, 167, 192, 0.14)');
    winBg.addColorStop(1, 'rgba(242, 208, 164, 0.08)');
    ctx.fillStyle = winBg;
    ctx.fillRect(pad, pad, winW, winH);

    // Draw clean geometric padlock icon in the center
    const cx = W / 2;
    const cy = pad + winH / 2 - 12;
    ctx.strokeStyle = 'rgba(242, 208, 164, 0.65)';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(cx, cy - 26, 28, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = 'rgba(245, 167, 192, 0.3)';
    ctx.strokeStyle = 'rgba(242, 208, 164, 0.7)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(cx - 42, cy - 22, 84, 72, 14);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 245, 248, 0.72)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '500 26px "Be Vietnam Pro", sans-serif';
    ctx.fillText(`Mảnh 0${chapter.id} • Đang khóa`, cx, pad + winH + 54);
    return c;
  }

  // Unlocked cream-blush fine-art Polaroid paper
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#fdf8f5');
  bg.addColorStop(1, '#f4e6e2');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = 'rgba(212, 168, 146, 0.4)';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, W - 4, H - 4);

  const pad = 32;
  const winW = W - pad * 2;
  const winH = 472;

  if (img) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(pad, pad, winW, winH);
    ctx.clip();

    const imgRatio = img.naturalWidth / img.naturalHeight;
    const winRatio = winW / winH;
    let drawW = winW;
    let drawH = winH;
    let dx = pad;
    let dy = pad;
    if (imgRatio > winRatio) {
      drawW = winH * imgRatio;
      dx = pad - (drawW - winW) / 2;
    } else {
      drawH = winW / imgRatio;
      dy = pad - (drawH - winH) / 2;
    }
    ctx.drawImage(img, dx, dy, drawW, drawH);

    // Warm blush film tint & subtle vignette
    ctx.fillStyle = 'rgba(255, 196, 214, 0.08)';
    ctx.fillRect(pad, pad, winW, winH);

    const vig = ctx.createRadialGradient(W / 2, pad + winH / 2, winW * 0.25, W / 2, pad + winH / 2, winW * 0.78);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(35,14,26,0.2)');
    ctx.fillStyle = vig;
    ctx.fillRect(pad, pad, winW, winH);
    ctx.restore();
  } else {
    const ph = ctx.createLinearGradient(pad, pad, pad + winW, pad + winH);
    ph.addColorStop(0, '#f3dce4');
    ph.addColorStop(1, '#e8cbd6');
    ctx.fillStyle = ph;
    ctx.fillRect(pad, pad, winW, winH);
    ctx.fillStyle = '#6f4a56';
    ctx.textAlign = 'center';
    ctx.font = 'italic 500 24px "Playfair Display", Georgia, serif';
    ctx.fillText(chapter.orbLabel, W / 2, pad + winH / 2);
  }

  ctx.strokeStyle = 'rgba(43, 30, 33, 0.14)';
  ctx.lineWidth = 2;
  ctx.strokeRect(pad, pad, winW, winH);

  ctx.fillStyle = '#3b252b';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'italic 600 27px "Playfair Display", Georgia, serif';
  ctx.fillText(chapter.orbLabel, W / 2, pad + winH + 56);

  ctx.fillStyle = 'rgba(130, 82, 96, 0.75)';
  ctx.font = '500 17px "Be Vietnam Pro", sans-serif';
  ctx.fillText(chapter.dateTag.toUpperCase(), W / 2, pad + winH + 98);

  return c;
}

function PolaroidFrame({
  chapter,
  index,
  locked,
  isCurrent,
  completed,
  revealed,
  showLabel,
  onSelectUnlocked,
  onSelectLocked,
}: {
  chapter: MemoryChapter;
  index: number;
  locked: boolean;
  isCurrent: boolean;
  completed: boolean;
  revealed: boolean;
  showLabel: boolean;
  onSelectUnlocked: Props['onSelectUnlocked'];
  onSelectLocked: Props['onSelectLocked'];
}) {
  const pivotRef = useRef<THREE.Group>(null);
  const scaleRef = useRef(0.001);
  const facingRef = useRef(true);
  const [hovered, setHovered] = useState(false);
  const [frontFacing, setFrontFacing] = useState(true);
  const loadedImgRef = useRef<HTMLImageElement | null>(null);

  const placement = PLACEMENTS[index % PLACEMENTS.length];
  const radius = treeRadiusAt(placement.h) + (isCurrent ? 0.44 : 0.35);
  const pos = useMemo(
    () =>
      new THREE.Vector3(
        Math.sin(placement.angle) * radius,
        TREE_BASE_Y + placement.h * TREE_HEIGHT,
        Math.cos(placement.angle) * radius,
      ),
    [placement.angle, placement.h, radius],
  );
  const outward = useMemo(
    () => new THREE.Vector2(Math.sin(placement.angle), Math.cos(placement.angle)),
    [placement.angle],
  );

  const texture = useMemo(() => {
    const t = new THREE.CanvasTexture(buildPolaroidCanvas(chapter, true));
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }, [chapter]);

  // Preload chapter cover photo so unlocking swaps texture instantly
  useEffect(() => {
    const cover = chapter.slides[0]?.image;
    if (!cover) return;
    let alive = true;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!alive) return;
      loadedImgRef.current = img;
      if (!locked) {
        texture.image = buildPolaroidCanvas(chapter, false, img);
        texture.needsUpdate = true;
      }
    };
    img.src = cover;
    return () => {
      alive = false;
    };
  }, [chapter, locked, texture]);

  // Redraw whenever locked state changes
  useEffect(() => {
    texture.image = buildPolaroidCanvas(chapter, locked, loadedImgRef.current ?? undefined);
    texture.needsUpdate = true;
  }, [chapter, locked, texture]);

  useEffect(() => () => texture.dispose(), [texture]);

  const width = isCurrent ? 1.02 : 0.84;
  const height = width * 1.25;

  useFrame((state, delta) => {
    const g = pivotRef.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    const pulse = isCurrent ? 1 + Math.sin(t * 2.8) * 0.035 : 1;
    const baseTarget = locked ? 0.92 : hovered ? 1.1 : 1.0;
    const targetScale = revealed ? baseTarget * pulse : 0.001;
    scaleRef.current = THREE.MathUtils.damp(scaleRef.current, targetScale, 4.5, delta);
    g.scale.setScalar(Math.max(scaleRef.current, 0.001));
    g.visible = scaleRef.current > 0.02;

    g.rotation.z = placement.tiltZ + Math.sin(t * 0.95 + index * 1.35) * (locked ? 0.02 : 0.045);
    g.rotation.x = 0.08 + Math.cos(t * 0.72 + index * 1.9) * (locked ? 0.015 : 0.035);

    const camX = state.camera.position.x;
    const camZ = state.camera.position.z;
    const camLen = Math.hypot(camX, camZ) || 1;
    const dot = (outward.x * camX + outward.y * camZ) / camLen;
    const isFront = dot > 0.08;
    if (isFront !== facingRef.current) {
      facingRef.current = isFront;
      setFrontFacing(isFront);
    }
  });

  const handleClick = (e?: ThreeEvent<MouseEvent>) => {
    e?.stopPropagation();
    if (locked) {
      onSelectLocked(chapter);
      return;
    }
    if (!pivotRef.current) return;
    const wp = new THREE.Vector3();
    pivotRef.current.getWorldPosition(wp);
    onSelectUnlocked(chapter, wp);
  };

  return (
    <group position={pos} rotation={[0, placement.angle, 0]}>
      <group ref={pivotRef}>
        {/* Hanging silk wire & champagne clip */}
        <mesh position={[0, height / 2 + 0.16, -0.02]}>
          <cylinderGeometry args={[0.005, 0.005, 0.34, 6]} />
          <meshStandardMaterial color={locked ? '#6f5c66' : '#f2d0a4'} metalness={0.85} roughness={0.25} />
        </mesh>
        <mesh position={[0, height / 2 + 0.015, 0.01]}>
          <boxGeometry args={[0.14, 0.08, 0.055]} />
          <meshPhysicalMaterial
            color={locked ? '#6e5866' : '#f2d0a4'}
            metalness={0.9}
            roughness={0.2}
            clearcoat={0.8}
          />
        </mesh>

        {/* Physical Polaroid board */}
        <mesh
          onClick={handleClick}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHovered(true);
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            setHovered(false);
            document.body.style.cursor = '';
          }}
        >
          <boxGeometry args={[width, height, 0.024]} />
          <meshStandardMaterial
            color={locked ? '#2a1a28' : '#f5e9e4'}
            roughness={locked ? 0.5 : 0.65}
            metalness={0.05}
            transparent={locked}
            opacity={locked ? 0.65 : 1}
          />
        </mesh>

        {/* Front face */}
        <mesh position={[0, 0, 0.0135]}>
          <planeGeometry args={[width, height]} />
          <meshPhysicalMaterial
            map={texture}
            roughness={locked ? 0.45 : 0.28}
            metalness={0.04}
            clearcoat={locked ? 0.2 : 0.45}
            clearcoatRoughness={0.22}
            transparent={locked}
            opacity={locked ? 0.72 : 1}
            emissive={isCurrent ? '#ffb8d0' : '#fff0f4'}
            emissiveIntensity={locked ? 0.01 : isCurrent ? 0.22 : hovered ? 0.14 : 0.04}
          />
        </mesh>

        {/* Back face */}
        <mesh position={[0, 0, -0.0135]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[width * 0.94, height * 0.94]} />
          <meshStandardMaterial color={locked ? '#221524' : '#e8d6d0'} roughness={0.8} transparent={locked} opacity={locked ? 0.65 : 1} />
        </mesh>

        {/* Radiant champagne-pink aura behind the CURRENT active memory to unlock */}
        {isCurrent && (
          <mesh position={[0, 0, -0.005]}>
            <planeGeometry args={[width + 0.14, height + 0.14]} />
            <meshBasicMaterial color="#f5a7c0" transparent opacity={0.42} side={THREE.DoubleSide} toneMapped={false} />
          </mesh>
        )}

        {showLabel && frontFacing && (
          <Html position={[0, -height / 2 - 0.18, 0.04]} center zIndexRange={[18, 8]} style={{ pointerEvents: 'auto' }}>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleClick();
              }}
              className={`polaroid-tag ${
                locked ? 'polaroid-tag--locked' : isCurrent ? 'polaroid-tag--current' : ''
              }`}
            >
              {locked ? (
                <Lock className="h-2.5 w-2.5 text-[#fff5f8]/55" strokeWidth={1.8} />
              ) : completed ? (
                <Check className="h-2.5 w-2.5 text-[#f2d0a4]" strokeWidth={2.2} />
              ) : (
                <Sparkles className="h-2.5 w-2.5 text-[#f5a7c0]" strokeWidth={2} />
              )}
              <span>{chapter.orbLabel}</span>
            </button>
          </Html>
        )}
      </group>
    </group>
  );
}

/** 6 sequential Polaroid memories hanging on the Pink Atelier tree (strict 1 -> 2 -> 3 -> 4 -> 5 -> 6 unlock). */
export default function TreePolaroids({
  chapters,
  unlockedMax,
  completedIds,
  revealed,
  showLabels,
  onSelectUnlocked,
  onSelectLocked,
}: Props) {
  return (
    <group>
      {chapters.map((chapter, idx) => {
        const locked = chapter.id > unlockedMax;
        const completed = completedIds.has(chapter.id);
        const isCurrent = chapter.id === unlockedMax && !completed;
        return (
          <PolaroidFrame
            key={chapter.id}
            chapter={chapter}
            index={idx}
            locked={locked}
            isCurrent={isCurrent}
            completed={completed}
            revealed={revealed}
            showLabel={showLabels}
            onSelectUnlocked={onSelectUnlocked}
            onSelectLocked={onSelectLocked}
          />
        );
      })}
    </group>
  );
}
