import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { TREE_BASE_Y, TREE_HEIGHT, treeRadiusAt } from './RealisticPinkTree';
import type { TreePolaroidItem } from '../data/content';

interface Props {
  items: TreePolaroidItem[];
  readIds: Set<number>;
  revealed: boolean;
  showLabels: boolean;
  onSelect: (item: TreePolaroidItem, worldPos: THREE.Vector3) => void;
}

/** Well-spaced placement around the sculpted pine tiers. Index 2 (13/12 King BBQ) is front-center Hero. */
const PLACEMENTS: { h: number; angle: number; tiltZ: number }[] = [
  { h: 0.68, angle: -0.78, tiltZ: 0.08 },   // 01 Ao dai (upper-left)
  { h: 0.62, angle: 0.85, tiltZ: -0.07 },   // 02 Window smile (upper-right)
  { h: 0.43, angle: 0.0, tiltZ: 0.03 },     // 03 King BBQ (Hero front-center)
  { h: 0.22, angle: -0.72, tiltZ: -0.06 },  // 04 Noel mirror (lower-left)
  { h: 0.26, angle: 0.92, tiltZ: 0.07 },    // 05 Kitty locket (lower-right)
  { h: 0.48, angle: -2.2, tiltZ: -0.05 },   // 06 Lake sunset (back-left)
  { h: 0.40, angle: 2.24, tiltZ: 0.06 },    // 07 Blank slot (back-right)
];

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  startY: number,
  maxWidth: number,
  lineHeight: number,
) {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    const test = current ? `${current} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = w;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  const totalH = (lines.length - 1) * lineHeight;
  lines.forEach((line, idx) => {
    ctx.fillText(line, cx, startY - totalH / 2 + idx * lineHeight);
  });
}

function buildPolaroidCanvas(item: TreePolaroidItem, img?: HTMLImageElement): HTMLCanvasElement {
  const W = 512;
  const H = 640;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;

  // Cream-blush fine-art Polaroid stock
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#fdf8f5');
  bg.addColorStop(1, '#f4e6e2');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle paper frame border
  ctx.strokeStyle = 'rgba(212, 168, 146, 0.35)';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, W - 4, H - 4);

  const pad = 32;
  const winW = W - pad * 2;
  const winH = 472;

  if (item.isBlank) {
    // Frosted cream-pink blank Polaroid slot
    const cardGrad = ctx.createLinearGradient(pad, pad, pad + winW, pad + winH);
    cardGrad.addColorStop(0, '#f8e6eb');
    cardGrad.addColorStop(0.5, '#f2d9e2');
    cardGrad.addColorStop(1, '#f5e4db');
    ctx.fillStyle = cardGrad;
    ctx.fillRect(pad, pad, winW, winH);

    // Delicate dashed champagne inner frame
    ctx.save();
    ctx.setLineDash([10, 8]);
    ctx.strokeStyle = 'rgba(182, 128, 138, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(pad + 22, pad + 22, winW - 44, winH - 44);
    ctx.restore();

    // Minimal plus emblem
    ctx.strokeStyle = 'rgba(150, 92, 110, 0.5)';
    ctx.lineWidth = 2.5;
    const cx = W / 2;
    const cy = pad + 135;
    ctx.beginPath();
    ctx.moveTo(cx - 18, cy);
    ctx.lineTo(cx + 18, cy);
    ctx.moveTo(cx, cy - 18);
    ctx.lineTo(cx, cy + 18);
    ctx.stroke();

    ctx.fillStyle = '#4a2e36';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'italic 500 28px "Playfair Display", Georgia, serif';
    drawWrappedText(
      ctx,
      item.blankText || 'Dành cho buổi đi chơi tiếp theo — nếu bà chịu đi cùng tui',
      cx,
      pad + 275,
      winW - 84,
      40,
    );
  } else if (img) {
    // Center-crop ("cover") so portrait & landscape photos never stretch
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

    // Unified warm-blush film tint & soft vignette
    ctx.fillStyle = 'rgba(255, 196, 214, 0.08)';
    ctx.fillRect(pad, pad, winW, winH);

    const vig = ctx.createRadialGradient(W / 2, pad + winH / 2, winW * 0.25, W / 2, pad + winH / 2, winW * 0.78);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(35,14,26,0.22)');
    ctx.fillStyle = vig;
    ctx.fillRect(pad, pad, winW, winH);
    ctx.restore();
  } else {
    // Graceful frosted blush placeholder while loading or if offline
    const ph = ctx.createLinearGradient(pad, pad, pad + winW, pad + winH);
    ph.addColorStop(0, '#f3dce4');
    ph.addColorStop(1, '#e8cbd6');
    ctx.fillStyle = ph;
    ctx.fillRect(pad, pad, winW, winH);
    ctx.fillStyle = '#6f4a56';
    ctx.textAlign = 'center';
    ctx.font = 'italic 500 24px "Playfair Display", Georgia, serif';
    ctx.fillText(item.caption, W / 2, pad + winH / 2);
  }

  // Thin recessed inner edge around photo
  ctx.strokeStyle = 'rgba(43, 30, 33, 0.14)';
  ctx.lineWidth = 2;
  ctx.strokeRect(pad, pad, winW, winH);

  // Caption on Polaroid chin
  ctx.fillStyle = '#3b252b';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'italic 500 29px "Playfair Display", Georgia, serif';
  ctx.fillText(item.caption, W / 2, pad + winH + 56);

  ctx.fillStyle = 'rgba(130, 82, 96, 0.7)';
  ctx.font = '500 17px "Be Vietnam Pro", sans-serif';
  ctx.fillText(`NO. ${item.subCaption}`, W / 2, pad + winH + 98);

  return c;
}

function PolaroidFrame({
  item,
  index,
  read,
  revealed,
  showLabel,
  onSelect,
}: {
  item: TreePolaroidItem;
  index: number;
  read: boolean;
  revealed: boolean;
  showLabel: boolean;
  onSelect: Props['onSelect'];
}) {
  const pivotRef = useRef<THREE.Group>(null);
  const scaleRef = useRef(0.001);
  const facingRef = useRef(true);
  const [hovered, setHovered] = useState(false);
  const [frontFacing, setFrontFacing] = useState(true);

  const placement = PLACEMENTS[index % PLACEMENTS.length];
  const radius = treeRadiusAt(placement.h) + (item.isHero ? 0.42 : 0.34);
  const pos = useMemo(
    () =>
      new THREE.Vector3(
        Math.sin(placement.angle) * radius,
        TREE_BASE_Y + placement.h * TREE_HEIGHT,
        Math.cos(placement.angle) * radius,
      ),
    [placement.angle, placement.h, radius],
  );
  const outward = useMemo(() => new THREE.Vector2(Math.sin(placement.angle), Math.cos(placement.angle)), [placement.angle]);

  // Create initial canvas texture immediately (blank slot or loading placeholder), then upgrade when photo loads
  const texture = useMemo(() => {
    const t = new THREE.CanvasTexture(buildPolaroidCanvas(item));
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }, [item]);

  useEffect(() => {
    if (item.isBlank || !item.image) return;
    let alive = true;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!alive) return;
      const canvas = buildPolaroidCanvas(item, img);
      texture.image = canvas;
      texture.needsUpdate = true;
    };
    img.src = item.image;
    return () => {
      alive = false;
    };
  }, [item, texture]);

  useEffect(() => () => texture.dispose(), [texture]);

  const width = item.isHero ? 1.02 : 0.84;
  const height = width * 1.25;

  useFrame((state, delta) => {
    const g = pivotRef.current;
    if (!g) return;
    const targetScale = revealed ? (hovered ? 1.1 : 1.0) : 0.001;
    scaleRef.current = THREE.MathUtils.damp(scaleRef.current, targetScale, 4.5, delta);
    g.scale.setScalar(Math.max(scaleRef.current, 0.001));
    g.visible = scaleRef.current > 0.02;

    const t = state.clock.elapsedTime;
    g.rotation.z = placement.tiltZ + Math.sin(t * 0.95 + index * 1.35) * 0.045;
    g.rotation.x = 0.1 + Math.cos(t * 0.72 + index * 1.9) * 0.035;

    // Hide label when Polaroid is on the far side of the tree
    const camX = state.camera.position.x;
    const camZ = state.camera.position.z;
    const camLen = Math.hypot(camX, camZ) || 1;
    const dot = (outward.x * camX + outward.y * camZ) / camLen;
    const isFront = dot > 0.12;
    if (isFront !== facingRef.current) {
      facingRef.current = isFront;
      setFrontFacing(isFront);
    }
  });

  const handleClick = (e?: ThreeEvent<MouseEvent>) => {
    e?.stopPropagation();
    if (!pivotRef.current) return;
    const wp = new THREE.Vector3();
    pivotRef.current.getWorldPosition(wp);
    onSelect(item, wp);
  };

  return (
    <group position={pos} rotation={[0, placement.angle, 0]}>
      <group ref={pivotRef}>
        {/* Silk hanging thread up toward the pine branch */}
        <mesh position={[0, height / 2 + 0.16, -0.02]}>
          <cylinderGeometry args={[0.005, 0.005, 0.34, 6]} />
          <meshStandardMaterial color="#f2d0a4" metalness={0.85} roughness={0.25} />
        </mesh>

        {/* Champagne-gold atelier clip */}
        <mesh position={[0, height / 2 + 0.015, 0.01]}>
          <boxGeometry args={[0.14, 0.08, 0.055]} />
          <meshPhysicalMaterial color="#f2d0a4" metalness={0.92} roughness={0.18} clearcoat={0.8} />
        </mesh>

        {/* Physical cream-ivory Polaroid board */}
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
            color="#f5e9e4"
            roughness={0.65}
            metalness={0.05}
            transparent={item.isBlank}
            opacity={item.isBlank ? 0.9 : 1}
          />
        </mesh>

        {/* Printed front surface with slight glossy clearcoat laminate */}
        <mesh position={[0, 0, 0.0135]}>
          <planeGeometry args={[width, height]} />
          <meshPhysicalMaterial
            map={texture}
            roughness={item.isBlank ? 0.32 : 0.28}
            metalness={0.04}
            clearcoat={0.45}
            clearcoatRoughness={0.22}
            transparent={item.isBlank}
            opacity={item.isBlank ? 0.92 : 1}
            emissive="#fff0f4"
            emissiveIntensity={hovered ? 0.14 : 0.04}
          />
        </mesh>

        {/* Subtle warm backing face */}
        <mesh position={[0, 0, -0.0135]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[width * 0.94, height * 0.94]} />
          <meshStandardMaterial color="#e8d6d0" roughness={0.8} />
        </mesh>

        {/* Subtle Hero champagne rim glow */}
        {item.isHero && (
          <mesh position={[0, 0, -0.002]}>
            <planeGeometry args={[width + 0.05, height + 0.05]} />
            <meshBasicMaterial color="#f2d0a4" transparent opacity={0.28} side={THREE.DoubleSide} />
          </mesh>
        )}

        {showLabel && frontFacing && (
          <Html position={[0, -height / 2 - 0.17, 0.04]} center zIndexRange={[18, 8]} style={{ pointerEvents: 'auto' }}>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleClick();
              }}
              className="polaroid-tag"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#f5a7c0]" />
              <span>{item.caption}</span>
              {read && <span className="text-[9px] text-[#f2d0a4]">•</span>}
            </button>
          </Html>
        )}
      </group>
    </group>
  );
}

/** 7 physical hanging Polaroids mounted directly on the Pink Atelier tree branches. */
export default function TreePolaroids({ items, readIds, revealed, showLabels, onSelect }: Props) {
  return (
    <group>
      {items.map((item, idx) => (
        <PolaroidFrame
          key={item.id}
          item={item}
          index={idx}
          read={readIds.has(item.letterId)}
          revealed={revealed}
          showLabel={showLabels}
          onSelect={onSelect}
        />
      ))}
    </group>
  );
}
