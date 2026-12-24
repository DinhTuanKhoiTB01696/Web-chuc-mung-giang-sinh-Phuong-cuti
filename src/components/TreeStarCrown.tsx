import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TREE_TOP_Y } from './RealisticPinkTree';

/** Sculpted champagne-gold 3D atelier star crowning the pink tree. */
export default function TreeStarCrown({ revealed }: { revealed: boolean }) {
  const group = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const scaleRef = useRef(0.01);

  const starGeo = useMemo(() => {
    const shape = new THREE.Shape();
    const spikes = 8;
    const outer = 0.44;
    const inner = 0.14;
    for (let i = 0; i < spikes * 2; i++) {
      const isMajor = i % 4 === 0;
      const r = i % 2 === 0 ? (isMajor ? outer : outer * 0.72) : inner;
      const a = (i / (spikes * 2)) * Math.PI * 2 + Math.PI / 2;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    const g = new THREE.ExtrudeGeometry(shape, {
      depth: 0.05,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.035,
      bevelSegments: 3,
    });
    g.center();
    return g;
  }, []);

  const haloTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const ctx = c.getContext('2d')!;
    const grd = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, 'rgba(255,245,235,0.95)');
    grd.addColorStop(0.28, 'rgba(242,208,164,0.45)');
    grd.addColorStop(0.6, 'rgba(245,167,192,0.14)');
    grd.addColorStop(1, 'rgba(245,167,192,0)');
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    scaleRef.current = THREE.MathUtils.damp(scaleRef.current, revealed ? 1 : 0.01, 2.5, delta);
    const t = state.clock.elapsedTime;
    const s = scaleRef.current * (1 + Math.sin(t * 2.0) * 0.035);
    g.scale.setScalar(Math.max(s, 0.001));
    g.visible = scaleRef.current > 0.02;
    g.rotation.y += delta * 0.55;
    g.position.y = TREE_TOP_Y + 0.34 + Math.sin(t * 1.2) * 0.04;
    if (ringRef.current) {
      ringRef.current.rotation.z = -t * 0.25;
      ringRef.current.rotation.x = Math.sin(t * 0.6) * 0.3;
    }
  });

  return (
    <group ref={group} position={[0, TREE_TOP_Y + 0.34, 0]}>
      <mesh geometry={starGeo}>
        <meshPhysicalMaterial
          color="#f2d0a4"
          emissive="#f2d0a4"
          emissiveIntensity={1.15}
          metalness={0.9}
          roughness={0.14}
          clearcoat={1}
          clearcoatRoughness={0.1}
          toneMapped={false}
        />
      </mesh>
      <mesh>
        <octahedronGeometry args={[0.11, 0]} />
        <meshBasicMaterial color="#fff5f8" toneMapped={false} />
      </mesh>
      <mesh ref={ringRef}>
        <torusGeometry args={[0.56, 0.009, 12, 64]} />
        <meshStandardMaterial
          color="#f2d0a4"
          emissive="#f2d0a4"
          emissiveIntensity={0.65}
          metalness={0.95}
          roughness={0.18}
        />
      </mesh>
      <sprite scale={[2.2, 2.2, 1]}>
        <spriteMaterial
          map={haloTex}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          opacity={0.75}
        />
      </sprite>
      {/* Warm key light illuminating the upper pink foliage & clearcoat baubles */}
      <pointLight color="#ffd7c2" intensity={8} distance={9} decay={2} />
    </group>
  );
}
