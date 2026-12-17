import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface ParticleSystemProps {
  enabled: boolean;
  isPaused: boolean;
  ambientCount: number;
  fallingPetalCount: number;
  reducedMotion?: boolean;
}

function createSoftGlowTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255, 244, 245, 1)');
    grad.addColorStop(0.35, 'rgba(245, 183, 201, 0.75)');
    grad.addColorStop(0.7, 'rgba(217, 183, 121, 0.22)');
    grad.addColorStop(1, 'rgba(9, 5, 9, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createMiniPetalGeometry(): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(0.16, 0.22, 4, 5);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    // Taper base and cup the mini petal
    const v = (y + 0.11) / 0.22;
    const widthScale = Math.sin(v * Math.PI * 0.85) * 0.85 + 0.15;
    pos.setX(i, x * widthScale);
    pos.setZ(i, (1 - (x / 0.08) * (x / 0.08)) * 0.03 * Math.sin(v * Math.PI));
  }
  geo.computeVertexNormals();
  return geo;
}

export const ParticleSystem: React.FC<ParticleSystemProps> = ({
  enabled,
  isPaused,
  ambientCount,
  fallingPetalCount,
  reducedMotion = false,
}) => {
  const pointsRef = useRef<THREE.Points>(null);
  const petalsRef = useRef<THREE.InstancedMesh>(null);
  const timeRef = useRef(0);

  const glowTexture = useMemo(() => createSoftGlowTexture(), []);
  const miniPetalGeo = useMemo(() => createMiniPetalGeometry(), []);

  useEffect(() => {
    return () => {
      glowTexture.dispose();
      miniPetalGeo.dispose();
    };
  }, [glowTexture, miniPetalGeo]);

  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(ambientCount * 3);
    const col = new Float32Array(ambientCount * 3);
    const palette = [
      new THREE.Color('#FFF4F5'),
      new THREE.Color('#F5B7C9'),
      new THREE.Color('#D9B779'),
      new THREE.Color('#E65C83'),
    ];

    for (let i = 0; i < ambientCount; i++) {
      const angle = (i * 2.39996) % (Math.PI * 2);
      const radius = 1.8 + ((i * 37) % 100) / 22;
      pos[i * 3] = Math.cos(angle) * radius;
      pos[i * 3 + 1] = (((i * 53) % 100) / 100 - 0.45) * 6.5;
      pos[i * 3 + 2] = Math.sin(angle) * radius;

      const c = palette[i % palette.length];
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    return { positions: pos, colors: col };
  }, [ambientCount]);

  // Falling 3D rose petals kept in an outer ring so they never block the centerpiece
  const petalData = useMemo(() => {
    return Array.from({ length: fallingPetalCount }, (_, i) => {
      const angle = (i / fallingPetalCount) * Math.PI * 2;
      const radius = 2.1 + (i % 4) * 0.65;
      return {
        x: Math.cos(angle) * radius,
        y: ((i * 1.37) % 7) - 2.5,
        z: Math.sin(angle) * radius - 0.5,
        speed: 0.28 + (i % 5) * 0.07,
        swayFreq: 0.8 + (i % 3) * 0.3,
        rotSpeedX: 0.4 + (i % 4) * 0.2,
        rotSpeedY: 0.5 + (i % 3) * 0.25,
        phase: i * 1.1,
      };
    });
  }, [fallingPetalCount]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state, delta) => {
    if (!enabled) return;
    if (!isPaused && !reducedMotion) {
      timeRef.current += Math.min(delta, 0.05);
    }
    const t = timeRef.current;

    if (pointsRef.current) {
      pointsRef.current.rotation.y = t * 0.04;
      pointsRef.current.position.y = Math.sin(t * 0.45) * 0.12;
    }

    if (petalsRef.current) {
      const pointerInfluenceX = state.pointer.x * 0.35;
      const pointerInfluenceY = state.pointer.y * 0.2;

      for (let i = 0; i < petalData.length; i++) {
        const p = petalData[i];
        const yRange = 7.2;
        const y = (((p.y - t * p.speed + 3.6) % yRange) + yRange) % yRange - 3.6;
        const x = p.x + Math.sin(t * p.swayFreq + p.phase) * 0.35 + pointerInfluenceX;
        const z = p.z + Math.cos(t * p.swayFreq * 0.8 + p.phase) * 0.28 + pointerInfluenceY;

        dummy.position.set(x, y, z);
        dummy.rotation.set(
          t * p.rotSpeedX + p.phase,
          t * p.rotSpeedY + p.phase,
          Math.sin(t + p.phase) * 0.4,
        );
        // Gently fade scale at top and bottom of fall cycle
        const edgeFade = Math.sin(((y + 3.6) / yRange) * Math.PI);
        const s = Math.max(0.01, edgeFade * 0.95);
        dummy.scale.set(s, s, s);
        dummy.updateMatrix();
        petalsRef.current.setMatrixAt(i, dummy.matrix);
      }
      petalsRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  if (!enabled) return null;

  return (
    <group>
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={ambientCount}
            array={positions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={ambientCount}
            array={colors}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.14}
          map={glowTexture}
          vertexColors
          transparent
          opacity={0.75}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      <instancedMesh ref={petalsRef} args={[miniPetalGeo, undefined, fallingPetalCount]}>
        <meshStandardMaterial
          color="#C72452"
          emissive="#420B20"
          emissiveIntensity={0.25}
          roughness={0.55}
          side={THREE.DoubleSide}
          transparent
          opacity={0.82}
        />
      </instancedMesh>
    </group>
  );
};
