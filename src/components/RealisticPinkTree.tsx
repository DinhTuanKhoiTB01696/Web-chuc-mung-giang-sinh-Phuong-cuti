import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';

export const TREE_BASE_Y = -3.35;
export const TREE_HEIGHT = 7.2;
export const TREE_RADIUS = 2.75;
export const TREE_TOP_Y = TREE_BASE_Y + TREE_HEIGHT;

const TIERS = 7;

/** Shared outer radius profile of the sculpted pink atelier pine cone. */
export function treeRadiusAt(h: number): number {
  const clamped = Math.max(0, Math.min(1, h));
  const local = (clamped * TIERS) % 1;
  const tierFlare = 0.74 + 0.3 * (1 - local);
  return TREE_RADIUS * (1 - clamped * 0.96) * tierFlare;
}

type RGB = [number, number, number];
const lin = (v: number) => Math.pow(v / 255, 2.2);
const hex = (h: string): RGB => {
  const n = parseInt(h.replace('#', ''), 16);
  return [lin((n >> 16) & 255), lin((n >> 8) & 255), lin(n & 255)];
};
const mix = (a: RGB, b: RGB, t: number): RGB => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;

const COLORS = {
  deepPlumRose: hex('#6d2e4c'),
  velvetRose: hex('#b95882'),
  blushPink: hex('#f5a7c0'),
  frostSakura: hex('#ffd5e5'),
  pearlWhite: hex('#fff5f8'),
  champagne: hex('#f2d0a4'),
  warmGold: hex('#ffdfad'),
};

const foliageVert = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uReveal;
  uniform float uOpacity;

  attribute vec3 aColor;
  attribute float aRandom;
  attribute float aSize;
  attribute float aIsLight;

  varying vec3 vColor;
  varying float vTwinkle;
  varying float vIsLight;

  void main() {
    vec3 pos = position;

    // gentle breathing sway of pine needles
    float sway = (pos.y + 3.4) * 0.012;
    pos.x += sin(uTime * 0.55 + aRandom * 18.0 + pos.y * 0.7) * sway;
    pos.z += cos(uTime * 0.45 + aRandom * 15.0 + pos.x * 0.7) * sway;

    // intro reveal: stardust gathers gracefully into the pink tree
    float rev = smoothstep(0.0, 1.0, clamp((uReveal - aRandom * 0.25) / 0.75, 0.0, 1.0));
    float swirl = (1.0 - rev) * (1.8 + aRandom * 2.2);
    float cs = cos(swirl);
    float sn = sin(swirl);
    pos.xz = mat2(cs, -sn, sn, cs) * pos.xz;
    pos *= mix(2.3 + aRandom * 1.4, 1.0, rev);

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;

    float freq = mix(1.0 + aRandom * 2.2, 2.2 + aRandom * 3.5, aIsLight);
    float tw = 0.55 + 0.45 * sin(uTime * freq + aRandom * 6.2831);
    vTwinkle = tw;
    vIsLight = aIsLight;
    vColor = aColor;

    float basePx = mix(24.0, 38.0, aIsLight);
    gl_PointSize = aSize * basePx * uPixelRatio * (0.78 + 0.44 * tw) / max(-mv.z, 1.0);
  }
`;

const foliageFrag = /* glsl */ `
  uniform float uOpacity;
  varying vec3 vColor;
  varying float vTwinkle;
  varying float vIsLight;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;

    float glow = pow(1.0 - d * 2.0, mix(2.0, 2.5, vIsLight));
    float core = smoothstep(mix(0.22, 0.14, vIsLight), 0.0, d);
    float boost = mix(0.88, 1.45, vIsLight);
    vec3 col = vColor * (glow * 0.8 + core * 1.05) * boost * (0.75 + vTwinkle * 0.45);
    gl_FragColor = vec4(col * uOpacity, glow * uOpacity);
  }
`;

interface BaubleSpec {
  pos: THREE.Vector3;
  radius: number;
  color: THREE.Color;
}

interface Props {
  isMobile: boolean;
  revealed: boolean;
}

/**
 * Luxury Pink Atelier Christmas Tree:
 * - Sculpted frosted-pink & pearl foliage particle cone (6k mobile / 11k desktop)
 * - Warm champagne-gold spiral fairy lights
 * - Real 3D PBR clearcoat glossy baubles reflecting studio lightformers
 */
export default function RealisticPinkTree({ isMobile, revealed }: Props) {
  const gl = useThree((s) => s.gl);
  const count = isMobile ? 6000 : 11000;
  const baublesRef = useRef<THREE.InstancedMesh>(null);
  const capsRef = useRef<THREE.InstancedMesh>(null);
  const baubleGroupRef = useRef<THREE.Group>(null);
  const revealScale = useRef(0);

  // Build frosted pink foliage + warm golden fairy-light spiral buffers
  const { geometry, material } = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const rnd = new Float32Array(count);
    const size = new Float32Array(count);
    const isLight = new Float32Array(count);

    const nFoliage = Math.floor(count * 0.72);
    const nFairy = Math.floor(count * 0.17);
    const nSkirt = Math.floor(count * 0.08);
    let i = 0;

    // 1. Multi-layered frosted pink pine branches
    const arms = 11;
    for (let k = 0; k < nFoliage; k++, i++) {
      const h = Math.pow(Math.random(), 0.84);
      const arm = Math.floor(Math.random() * arms);
      const angle = (arm / arms) * Math.PI * 2 + h * Math.PI * 5.2 + gauss() * 0.34;
      const shell = 0.42 + 0.58 * Math.pow(Math.random(), 0.55);
      const r = treeRadiusAt(h) * shell;
      const y = TREE_BASE_Y + h * TREE_HEIGHT + gauss() * 0.06;

      pos[i * 3] = Math.cos(angle) * r;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = Math.sin(angle) * r;

      // Rich radial gradient: velvety plum-rose core -> blush pink -> pearl frosted tips
      let c: RGB;
      if (shell < 0.68) {
        c = mix(COLORS.deepPlumRose, COLORS.velvetRose, (shell - 0.42) / 0.26);
      } else if (shell < 0.9) {
        c = mix(COLORS.velvetRose, COLORS.blushPink, (shell - 0.68) / 0.22);
      } else {
        c = mix(COLORS.frostSakura, COLORS.pearlWhite, Math.random() * 0.8);
      }
      // Subtle champagne highlight dust
      if (Math.random() < 0.14) c = mix(c, COLORS.champagne, 0.65);

      const brightness = 0.52 + shell * 0.52;
      col[i * 3] = c[0] * brightness;
      col[i * 3 + 1] = c[1] * brightness;
      col[i * 3 + 2] = c[2] * brightness;
      rnd[i] = Math.random();
      size[i] = 0.65 + Math.pow(Math.random(), 2.2) * 1.45;
      isLight[i] = 0;
    }

    // 2. Warm golden fairy-light spiral ribbons (2 delicate intertwined strands)
    for (let k = 0; k < nFairy; k++, i++) {
      const strand = k % 2;
      const h = Math.random() * 0.95;
      const turns = strand === 0 ? 5.2 : 4.4;
      const angle = h * Math.PI * 2 * turns + strand * Math.PI;
      const r = treeRadiusAt(h) * 1.03 + 0.03 + gauss() * 0.04;
      const y = TREE_BASE_Y + h * TREE_HEIGHT + gauss() * 0.045;

      pos[i * 3] = Math.cos(angle) * r;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = Math.sin(angle) * r;

      const c = strand === 0
        ? mix(COLORS.warmGold, COLORS.pearlWhite, Math.random() * 0.35)
        : mix(COLORS.champagne, COLORS.blushPink, Math.random() * 0.45);
      col[i * 3] = c[0] * 1.25;
      col[i * 3 + 1] = c[1] * 1.25;
      col[i * 3 + 2] = c[2] * 1.25;
      rnd[i] = Math.random();
      size[i] = 0.7 + Math.pow(Math.random(), 2.5) * 1.6;
      isLight[i] = 1;
    }

    // 3. Soft shimmering snow-ring halo resting on the mirror floor
    for (let k = 0; k < nSkirt; k++, i++) {
      const r = 2.4 + Math.pow(Math.random(), 1.35) * 2.6;
      const angle = Math.random() * Math.PI * 2;
      pos[i * 3] = Math.cos(angle) * r;
      pos[i * 3 + 1] = TREE_BASE_Y + 0.03 + Math.abs(gauss()) * 0.08;
      pos[i * 3 + 2] = Math.sin(angle) * r;

      const t = (r - 2.4) / 2.6;
      const c = mix(COLORS.champagne, COLORS.blushPink, t);
      col[i * 3] = c[0] * 0.65;
      col[i * 3 + 1] = c[1] * 0.65;
      col[i * 3 + 2] = c[2] * 0.65;
      rnd[i] = Math.random();
      size[i] = 0.55 + Math.random() * 0.9;
      isLight[i] = 0.35;
    }

    // 4. Delicate floating atelier dust motes around the silhouette
    for (; i < count; i++) {
      const h = Math.random();
      const angle = Math.random() * Math.PI * 2;
      const r = treeRadiusAt(h) + 0.5 + Math.random() * 2.0;
      pos[i * 3] = Math.cos(angle) * r;
      pos[i * 3 + 1] = TREE_BASE_Y + h * TREE_HEIGHT * 1.08;
      pos[i * 3 + 2] = Math.sin(angle) * r;
      const c = Math.random() < 0.5 ? COLORS.champagne : COLORS.frostSakura;
      col[i * 3] = c[0] * 0.55;
      col[i * 3 + 1] = c[1] * 0.55;
      col[i * 3 + 2] = c[2] * 0.55;
      rnd[i] = Math.random();
      size[i] = 0.5 + Math.random() * 0.8;
      isLight[i] = 0.5;
    }

    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
    g.setAttribute('aRandom', new THREE.BufferAttribute(rnd, 1));
    g.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
    g.setAttribute('aIsLight', new THREE.BufferAttribute(isLight, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.3, 0), 20);

    const m = new THREE.ShaderMaterial({
      vertexShader: foliageVert,
      fragmentShader: foliageFrag,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(gl.getPixelRatio(), 1.5) },
        uReveal: { value: 0.35 },
        uOpacity: { value: 0.6 },
      },
    });
    return { geometry: g, material: m };
  }, [count, gl]);

  // Real 3D PBR glossy baubles nestled across the tiers (golden angle spiral so evenly spaced)
  const baubles = useMemo<BaubleSpec[]>(() => {
    const palette = [
      new THREE.Color('#f2d0a4'), // champagne gold
      new THREE.Color('#f5a7c0'), // blush rose
      new THREE.Color('#fff5f8'), // pearl white
      new THREE.Color('#e8b4c8'), // dusty rose satin
    ];
    const list: BaubleSpec[] = [];
    const total = isMobile ? 42 : 58;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let idx = 0; idx < total; idx++) {
      const frac = (idx + 0.5) / total;
      const h = 0.08 + frac * 0.84;
      const angle = idx * goldenAngle + 0.4;
      const r = treeRadiusAt(h) * (0.9 + (idx % 3) * 0.045);
      const y = TREE_BASE_Y + h * TREE_HEIGHT;
      const radius = 0.1 + ((idx * 37) % 10) * 0.0085 * (1 - h * 0.35);
      list.push({
        pos: new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r),
        radius,
        color: palette[idx % palette.length],
      });
    }
    return list;
  }, [isMobile]);

  useEffect(() => {
    const mesh = baublesRef.current;
    const caps = capsRef.current;
    if (!mesh || !caps) return;
    const dummy = new THREE.Object3D();
    baubles.forEach((b, idx) => {
      dummy.position.copy(b.pos);
      dummy.scale.setScalar(b.radius);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);
      mesh.setColorAt(idx, b.color);

      dummy.position.set(b.pos.x, b.pos.y + b.radius * 0.98, b.pos.z);
      dummy.scale.set(b.radius * 0.32, b.radius * 0.25, b.radius * 0.32);
      dummy.updateMatrix();
      caps.setMatrixAt(idx, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    caps.instanceMatrix.needsUpdate = true;
  }, [baubles]);

  useEffect(() => () => {
    geometry.dispose();
    material.dispose();
  }, [geometry, material]);

  useEffect(() => {
    const u = material.uniforms;
    gsap.to(u.uOpacity, { value: revealed ? 1 : 0.55, duration: revealed ? 2.0 : 1.2, ease: 'power2.out' });
    gsap.to(u.uReveal, { value: revealed ? 1 : 0.38, duration: revealed ? 2.8 : 1.2, ease: 'expo.out' });
  }, [revealed, material]);

  useFrame((state, delta) => {
    material.uniforms.uTime.value = state.clock.elapsedTime;
    revealScale.current = THREE.MathUtils.damp(revealScale.current, revealed ? 1 : 0.001, 2.4, delta);
    if (baubleGroupRef.current) {
      baubleGroupRef.current.scale.setScalar(Math.max(revealScale.current, 0.001));
      baubleGroupRef.current.visible = revealScale.current > 0.02;
    }
  });

  return (
    <group>
      {/* Frosted pink foliage & fairy lights */}
      <points geometry={geometry} material={material} frustumCulled={false} />

      {/* Subtle warm dark-rose inner silhouette cone to give volumetric depth */}
      <mesh position={[0, TREE_BASE_Y + TREE_HEIGHT * 0.48, 0]}>
        <coneGeometry args={[TREE_RADIUS * 0.62, TREE_HEIGHT * 0.9, 24, 1, true]} />
        <meshStandardMaterial
          color="#240e1d"
          roughness={0.85}
          metalness={0.15}
          transparent
          opacity={revealed ? 0.55 : 0.15}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Real 3D PBR glossy baubles */}
      <group ref={baubleGroupRef}>
        <instancedMesh ref={baublesRef} args={[undefined, undefined, baubles.length]}>
          <sphereGeometry args={[1, 24, 24]} />
          <meshPhysicalMaterial
            clearcoat={1}
            clearcoatRoughness={0.08}
            metalness={0.85}
            roughness={0.18}
            envMapIntensity={1.55}
          />
        </instancedMesh>
        {/* Tiny champagne-gold ornament caps */}
        <instancedMesh ref={capsRef} args={[undefined, undefined, baubles.length]}>
          <cylinderGeometry args={[0.85, 1, 1, 12]} />
          <meshStandardMaterial color="#f2d0a4" metalness={0.95} roughness={0.2} />
        </instancedMesh>
      </group>
    </group>
  );
}
