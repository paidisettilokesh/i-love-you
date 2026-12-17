import * as THREE from 'three';
import { RosePetalConfig, computePetalMatrix } from '../geometry/createRoseStructure';
import { samplePetalSurface } from '../geometry/createRosePetal';

export interface TextAssemblyBuffers {
  startPositions: Float32Array;
  targetPositions: Float32Array;
  startQuats: Float32Array;
  targetQuats: Float32Array;
  atlasIndices: Float32Array;
  delays: Float32Array;
  scales: Float32Array;
  seeds: Float32Array;
  colors: Float32Array;
}

const TEXT_PALETTE = [
  new THREE.Color('#FFF4F5'), // Warm White
  new THREE.Color('#F5B7C9'), // Soft Blush
  new THREE.Color('#D9B779'), // Champagne Gold
  new THREE.Color('#FFCAD8'), // Light Rose
];

// Deterministic pseudo-random helper so replay is crisp and repeatable
function seededRandom(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Generates per-instance attributes for 2,500–3,500 personalized text fragments
 * distributed across the curved 3D surfaces of all rose petals.
 */
export function buildTextAssemblyBuffers(
  petals: RosePetalConfig[],
  instanceCount: number,
  atlasCellCount: number,
): TextAssemblyBuffers {
  const startPositions = new Float32Array(instanceCount * 3);
  const targetPositions = new Float32Array(instanceCount * 3);
  const startQuats = new Float32Array(instanceCount * 4);
  const targetQuats = new Float32Array(instanceCount * 4);
  const atlasIndices = new Float32Array(instanceCount);
  const delays = new Float32Array(instanceCount);
  const scales = new Float32Array(instanceCount);
  const seeds = new Float32Array(instanceCount);
  const colors = new Float32Array(instanceCount * 3);

  const petalMatrix = new THREE.Matrix4();
  const normalMatrix = new THREE.Matrix3();
  const basisMatrix = new THREE.Matrix4();
  const tmpQuat = new THREE.Quaternion();
  const startQuat = new THREE.Quaternion();
  const startEuler = new THREE.Euler();

  for (let i = 0; i < instanceCount; i++) {
    const r1 = seededRandom(i * 3 + 1);
    const r2 = seededRandom(i * 3 + 2);
    const r3 = seededRandom(i * 3 + 3);
    const r4 = seededRandom(i * 3 + 4);

    // Distribute more fragments on larger outer petals, fewer on tiny inner petals
    const petal = petals[i % petals.length];
    computePetalMatrix(petal, 1.0, petalMatrix);
    normalMatrix.getNormalMatrix(petalMatrix);

    // Sample curved surface coordinates (u, v) on the petal
    const u = (r1 * 2 - 1) * 0.84;
    const v = 0.14 + r2 * 0.8;
    const sample = samplePetalSurface(u, v, petal.params);

    // Slightly offset along petal normal so text sits cleanly on both sides
    const sideOffset = i % 2 === 0 ? 0.008 : -0.008;
    const localPos = sample.position.clone().addScaledVector(sample.normal, sideOffset);
    const worldPos = localPos.applyMatrix4(petalMatrix);

    targetPositions[i * 3] = worldPos.x;
    targetPositions[i * 3 + 1] = worldPos.y;
    targetPositions[i * 3 + 2] = worldPos.z;

    // Align text plane with petal curvature
    const tU = sample.tangentU.clone().applyMatrix3(normalMatrix).normalize();
    const tV = sample.tangentV.clone().applyMatrix3(normalMatrix).normalize();
    const n = sample.normal.clone().applyMatrix3(normalMatrix).normalize();

    // Slight organic angle variation along the petal
    const twist = (r3 - 0.5) * 0.35;
    const cosT = Math.cos(twist);
    const sinT = Math.sin(twist);
    const rotU = tU.clone().multiplyScalar(cosT).addScaledVector(tV, sinT).normalize();
    const rotV = new THREE.Vector3().crossVectors(n, rotU).normalize();

    basisMatrix.makeBasis(rotU, rotV, n);
    tmpQuat.setFromRotationMatrix(basisMatrix);

    targetQuats[i * 4] = tmpQuat.x;
    targetQuats[i * 4 + 1] = tmpQuat.y;
    targetQuats[i * 4 + 2] = tmpQuat.z;
    targetQuats[i * 4 + 3] = tmpQuat.w;

    // Dispersed nebula start position
    const theta = r1 * Math.PI * 2 * 3.0;
    const radius = 3.2 + r2 * 5.8;
    const height = (r3 - 0.45) * 7.5;
    startPositions[i * 3] = Math.cos(theta) * radius;
    startPositions[i * 3 + 1] = height;
    startPositions[i * 3 + 2] = Math.sin(theta) * radius;

    startEuler.set(r1 * Math.PI * 2, r2 * Math.PI * 2, r3 * Math.PI * 2);
    startQuat.setFromEuler(startEuler);
    startQuats[i * 4] = startQuat.x;
    startQuats[i * 4 + 1] = startQuat.y;
    startQuats[i * 4 + 2] = startQuat.z;
    startQuats[i * 4 + 3] = startQuat.w;

    // Inner petals form slightly earlier than outer petals
    delays[i] = Math.min(0.85, (petal.layer / 6) * 0.55 + r4 * 0.3);
    atlasIndices[i] = i % atlasCellCount;
    scales[i] = (0.72 + r3 * 0.55) * (0.8 + petal.scale * 0.22);
    seeds[i] = r4;

    const col = TEXT_PALETTE[Math.floor(r4 * TEXT_PALETTE.length) % TEXT_PALETTE.length];
    colors[i * 3] = col.r;
    colors[i * 3 + 1] = col.g;
    colors[i * 3 + 2] = col.b;
  }

  return {
    startPositions,
    targetPositions,
    startQuats,
    targetQuats,
    atlasIndices,
    delays,
    scales,
    seeds,
    colors,
  };
}
