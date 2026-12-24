import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import {
  Environment,
  Lightformer,
  MeshReflectorMaterial,
  OrbitControls,
  Sparkles,
  Stars,
} from '@react-three/drei';
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import gsap from 'gsap';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import RealisticPinkTree from './RealisticPinkTree';
import TreeStarCrown from './TreeStarCrown';
import TreePolaroids from './TreePolaroids';
import Snowfall3D from './Snowfall3D';
import GoldenBurst from './GoldenBurst';
import { TREE_POLAROIDS, type TreePolaroidItem } from '../data/content';

export type Stage = 'intro' | 'universe';

interface Props {
  stage: Stage;
  isMobile: boolean;
  readIds: Set<number>;
  modalOpen: boolean;
  cleanView: boolean;
  burstKey: number;
  onPolaroidSelect: (item: TreePolaroidItem) => void;
}

const TARGET = new THREE.Vector3(0, 0.25, 0);

/** Deep velvety midnight-plum to obsidian-rose atelier backdrop (#0b0610 -> #040308). */
function AtelierBackdrop() {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        depthTest: false,
        depthWrite: false,
        uniforms: {},
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() { vUv = uv; gl_Position = vec4(position.xy, 0.9999, 1.0); }
        `,
        fragmentShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vec2 p = vUv - 0.5;
            float d = length(p * vec2(1.0, 1.2));
            vec3 center = vec3(0.043, 0.024, 0.063);  // #0b0610 velvety midnight-plum
            vec3 outer  = vec3(0.016, 0.012, 0.031);  // #040308 obsidian-rose void
            vec3 col = mix(center, outer, smoothstep(0.0, 0.78, d));
            // Subtle blush atelier studio halo behind the tree
            col += vec3(0.16, 0.06, 0.11) * 0.22 * exp(-d * d * 4.5);
            gl_FragColor = vec4(pow(col, vec3(2.2)), 1.0);
          }
        `,
      }),
    [],
  );

  useEffect(() => () => material.dispose(), [material]);

  return (
    <mesh renderOrder={-1000} frustumCulled={false} material={material}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  );
}

/** Realistic obsidian-rose reflective mirror floor beneath the tree (y = -3.4). */
function ReflectiveMirrorFloor({ isMobile }: { isMobile: boolean }) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -3.4, 0]}>
      <circleGeometry args={[18, 64]} />
      <MeshReflectorMaterial
        blur={[300, 100]}
        resolution={isMobile ? 256 : 512}
        mixBlur={0.85}
        mixStrength={1.2}
        roughness={0.38}
        metalness={0.6}
        color="#120a14"
        mirror={0.62}
        depthScale={0.4}
        minDepthThreshold={0.4}
        maxDepthThreshold={1.4}
      />
    </mesh>
  );
}

interface RigProps {
  stage: Stage;
  isMobile: boolean;
  modalOpen: boolean;
  focus: { pos: THREE.Vector3; n: number } | null;
}

function CameraRig({ stage, isMobile, modalOpen, focus }: RigProps) {
  const camera = useThree((s) => s.camera);
  const controls = useRef<OrbitControlsImpl>(null);
  const homeDist = isMobile ? 12.8 : 10.6;
  const [ready, setReady] = useState(false);

  const tweenTo = (to: THREE.Vector3, lookAtTarget: THREE.Vector3, duration: number, onComplete?: () => void) => {
    const c = controls.current;
    gsap.killTweensOf(camera.position);
    if (c) c.enabled = false;
    gsap.to(camera.position, {
      x: to.x,
      y: to.y,
      z: to.z,
      duration,
      ease: 'power2.inOut',
      onUpdate: () => {
        camera.lookAt(lookAtTarget);
      },
      onComplete: () => {
        if (c) {
          c.target.copy(TARGET);
          c.enabled = true;
          c.update();
        }
        onComplete?.();
      },
    });
  };

  // Cinematic glide into the snowglobe facing the Hero 13/12 King BBQ Polaroid
  useEffect(() => {
    if (stage !== 'universe') return;
    tweenTo(new THREE.Vector3(0.4, 0.85, homeDist), TARGET, 3.0, () => setReady(true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage]);

  // Smoothly fly closer to the tapped Polaroid
  useEffect(() => {
    if (!focus) return;
    const radial = new THREE.Vector3(focus.pos.x, 0, focus.pos.z);
    if (radial.lengthSq() < 0.001) radial.set(0, 0, 1);
    radial.normalize();
    const dist = isMobile ? 7.6 : 6.4;
    const to = new THREE.Vector3(
      radial.x * dist,
      Math.max(-1.2, Math.min(2.6, focus.pos.y + 0.25)),
      radial.z * dist,
    );
    tweenTo(to, focus.pos, 0.9);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus]);

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      target={TARGET}
      enableDamping
      dampingFactor={0.05}
      enablePan={false}
      minDistance={5.2}
      maxDistance={ready ? 15.5 : 34}
      maxPolarAngle={Math.PI * 0.525}
      minPolarAngle={Math.PI * 0.22}
      enableZoom={stage === 'universe'}
      enableRotate={stage === 'universe'}
      autoRotate={!modalOpen}
      autoRotateSpeed={stage === 'intro' ? 0.22 : 0.35}
      rotateSpeed={0.55}
      zoomSpeed={0.65}
    />
  );
}

export default function Scene3D({
  stage,
  isMobile,
  readIds,
  modalOpen,
  cleanView,
  burstKey,
  onPolaroidSelect,
}: Props) {
  const [focus, setFocus] = useState<{ pos: THREE.Vector3; n: number } | null>(null);
  const timer = useRef<number>();

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const handleSelect = (item: TreePolaroidItem, pos: THREE.Vector3) => {
    if (modalOpen) return;
    setFocus((f) => ({ pos, n: (f?.n ?? 0) + 1 }));
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => onPolaroidSelect(item), 560);
  };

  return (
    <Canvas
      dpr={[1, 1.5]}
      gl={{ antialias: false, powerPreference: 'high-performance', alpha: false }}
      camera={{ position: [0, 1.8, isMobile ? 25 : 22], fov: isMobile ? 54 : 46, near: 0.1, far: 160 }}
      style={{ position: 'fixed', inset: 0, touchAction: 'none' }}
    >
      <AtelierBackdrop />
      <fog attach="fog" args={['#06030a', 10.5, 22]} />

      {/* Procedural night studio environment with soft blush & champagne Lightformers (zero external HDR fetch) */}
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="ring"
          intensity={2.4}
          color="#f2d0a4"
          position={[0, 8, 2]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={10}
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#ffb3cf"
          position={[-7, 3, 5]}
          rotation={[0, Math.PI / 3, 0]}
          scale={[6, 10, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.0}
          color="#ffd7c2"
          position={[7, 4, 4]}
          rotation={[0, -Math.PI / 3, 0]}
          scale={[6, 10, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.4}
          color="#b85b86"
          position={[0, 2, -9]}
          scale={[14, 8, 1]}
        />
      </Environment>

      {/* Studio key & blush rim lighting */}
      <ambientLight intensity={0.28} color="#f5d9e4" />
      <directionalLight position={[-6, 7, -5]} intensity={1.35} color="#ffb3cf" />
      <directionalLight position={[5, 6, 7]} intensity={0.95} color="#ffd7c2" />

      <Suspense fallback={null}>
        <Stars radius={55} depth={35} count={isMobile ? 1100 : 2200} factor={2.8} saturation={0.25} fade speed={0.45} />
        <Sparkles count={isMobile ? 35 : 65} scale={[12, 9, 12]} size={2.0} speed={0.22} color="#f2d0a4" opacity={0.6} />
        <Sparkles count={isMobile ? 25 : 45} scale={[14, 10, 14]} size={1.8} speed={0.18} color="#f5a7c0" opacity={0.5} />
        <Snowfall3D count={isMobile ? 280 : 380} />

        <RealisticPinkTree isMobile={isMobile} revealed={stage === 'universe'} />
        <TreeStarCrown revealed={stage === 'universe'} />
        <TreePolaroids
          items={TREE_POLAROIDS}
          readIds={readIds}
          revealed={stage === 'universe'}
          showLabels={stage === 'universe' && !modalOpen && !cleanView}
          onSelect={handleSelect}
        />

        <ReflectiveMirrorFloor isMobile={isMobile} />
        <GoldenBurst trigger={burstKey} count={isMobile ? 1100 : 1800} />
      </Suspense>

      <CameraRig stage={stage} isMobile={isMobile} modalOpen={modalOpen} focus={focus} />

      <EffectComposer multisampling={0}>
        <Bloom mipmapBlur luminanceThreshold={0.35} intensity={0.9} radius={0.65} />
        <Vignette eskil={false} offset={0.18} darkness={0.72} />
      </EffectComposer>
    </Canvas>
  );
}
