import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

const vert = /* glsl */ `
  uniform float uTime;
  uniform float uStart;
  uniform float uPixelRatio;
  attribute vec3 aVelocity;
  attribute vec3 aColor;
  attribute float aDelay;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float age = uTime - uStart - aDelay;
    float life = 2.8;
    float k = clamp(age / life, 0.0, 1.0);
    float travel = (1.0 - exp(-age * 1.5)) / 1.5;
    vec3 p = position + aVelocity * max(travel, 0.0);
    p.y -= 0.38 * max(age, 0.0) * max(age, 0.0);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float flicker = 0.72 + 0.28 * sin(age * 28.0 + aDelay * 90.0);
    vAlpha = (age > 0.0 ? 1.0 : 0.0) * (1.0 - k) * flicker;
    gl_PointSize = uPixelRatio * (1.0 - k * 0.55) * 62.0 / max(-mv.z, 1.0);
    vColor = aColor;
  }
`;

const frag = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float g = pow(1.0 - d * 2.0, 2.1);
    gl_FragColor = vec4(vColor * g * vAlpha * 1.35, g * vAlpha);
  }
`;

const lin = (v: number) => Math.pow(v / 255, 2.2);
const hex = (h: string): [number, number, number] => {
  const n = parseInt(h.replace('#', ''), 16);
  return [lin((n >> 16) & 255), lin((n >> 8) & 255), lin(n & 255)];
};

/** Champagne-pink celebratory spark shower triggered by Vía Giàu 2026. */
export default function GoldenBurst({ trigger, count = 1600 }: { trigger: number; count?: number }) {
  const gl = useThree((s) => s.gl);
  const clock = useThree((s) => s.clock);
  const ref = useRef<THREE.Points>(null);

  const { geometry, material } = useMemo(() => {
    const palette = [hex('#f2d0a4'), hex('#f5a7c0'), hex('#fff5f8'), hex('#ffdfad')];
    const origins = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const delays = new Float32Array(count);
    const bursts = 6;
    const centers = Array.from({ length: bursts }, (_, b) => ({
      x: b === 0 ? 0 : (Math.random() - 0.5) * 7,
      y: b === 0 ? 1.4 : 0.6 + Math.random() * 3.8,
      z: b === 0 ? 0.5 : (Math.random() - 0.5) * 4,
      delay: b === 0 ? 0 : b * 0.32 + Math.random() * 0.2,
      col: palette[b % palette.length],
    }));

    for (let i = 0; i < count; i++) {
      const c = centers[i % bursts];
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      const speed = (2.0 + Math.random() * 2.4) * (i % bursts === 0 ? 1.25 : 0.95);
      origins.set([c.x, c.y, c.z], i * 3);
      velocities.set(
        [speed * Math.sin(ph) * Math.cos(th), speed * Math.cos(ph), speed * Math.sin(ph) * Math.sin(th)],
        i * 3,
      );
      colors.set(c.col, i * 3);
      delays[i] = c.delay + Math.random() * 0.08;
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(origins, 3));
    g.setAttribute('aVelocity', new THREE.BufferAttribute(velocities, 3));
    g.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    g.setAttribute('aDelay', new THREE.BufferAttribute(delays, 1));

    const m = new THREE.ShaderMaterial({
      vertexShader: vert,
      fragmentShader: frag,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uStart: { value: -100 },
        uPixelRatio: { value: Math.min(gl.getPixelRatio(), 1.5) },
      },
    });
    return { geometry: g, material: m };
  }, [count, gl]);

  useEffect(() => () => {
    geometry.dispose();
    material.dispose();
  }, [geometry, material]);

  useEffect(() => {
    if (trigger > 0) material.uniforms.uStart.value = clock.elapsedTime;
  }, [trigger, material, clock]);

  useFrame((s) => {
    const t = s.clock.elapsedTime;
    material.uniforms.uTime.value = t;
    if (ref.current) ref.current.visible = t - material.uniforms.uStart.value < 6.5;
  });

  return <points ref={ref} geometry={geometry} material={material} frustumCulled={false} />;
}
