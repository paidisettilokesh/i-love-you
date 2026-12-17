import * as THREE from 'three';
import { PetalShapeParams } from './createRosePetal';
import { getCuratedPetalMessages } from '../../config/messages';
import { getNameBloomProfile } from '../systems/nameBloom';

export interface RosePetalConfig {
  id: number;
  layer: number;
  angle: number;
  radius: number;
  yOffset: number;
  baseTilt: number;
  bloomOpenTilt: number;
  rollAngle: number;
  scale: number;
  params: PetalShapeParams;
  emissive: string;
  message: string;
}

const GOLDEN_ANGLE = 2.399963229728653; // ~137.5 deg botanical phyllotaxis

interface LayerSpec {
  count: number;
  radiusBase: number;
  yOffset: number;
  baseTilt: number;
  bloomOpenTilt: number;
  scale: number;
  width: number;
  height: number;
  cupDepth: number;
  curlBack: number;
  ruffle: number;
}

const LAYER_SPECS: LayerSpec[] = [
  // Layer 0: Tightly furled central rosebud spiral
  {
    count: 4,
    radiusBase: 0.08,
    yOffset: 0.22,
    baseTilt: 0.04,
    bloomOpenTilt: 0.1,
    scale: 0.54,
    width: 0.48,
    height: 1.02,
    cupDepth: 0.26,
    curlBack: 0.04,
    ruffle: 0.01,
  },
  // Layer 1: Inner heart whorl
  {
    count: 5,
    radiusBase: 0.16,
    yOffset: 0.15,
    baseTilt: 0.09,
    bloomOpenTilt: 0.22,
    scale: 0.68,
    width: 0.58,
    height: 1.12,
    cupDepth: 0.29,
    curlBack: 0.1,
    ruffle: 0.016,
  },
  // Layer 2: Inner cupped petals
  {
    count: 6,
    radiusBase: 0.25,
    yOffset: 0.08,
    baseTilt: 0.15,
    bloomOpenTilt: 0.36,
    scale: 0.82,
    width: 0.68,
    height: 1.2,
    cupDepth: 0.3,
    curlBack: 0.18,
    ruffle: 0.022,
  },
  // Layer 3: Middle unfolding petals
  {
    count: 7,
    radiusBase: 0.34,
    yOffset: 0.01,
    baseTilt: 0.22,
    bloomOpenTilt: 0.52,
    scale: 0.96,
    width: 0.78,
    height: 1.28,
    cupDepth: 0.28,
    curlBack: 0.28,
    ruffle: 0.028,
  },
  // Layer 4: Lush mid-outer petals
  {
    count: 8,
    radiusBase: 0.44,
    yOffset: -0.06,
    baseTilt: 0.3,
    bloomOpenTilt: 0.72,
    scale: 1.08,
    width: 0.88,
    height: 1.34,
    cupDepth: 0.25,
    curlBack: 0.38,
    ruffle: 0.036,
  },
  // Layer 5: Outer open petals
  {
    count: 7,
    radiusBase: 0.53,
    yOffset: -0.13,
    baseTilt: 0.38,
    bloomOpenTilt: 0.92,
    scale: 1.18,
    width: 0.96,
    height: 1.36,
    cupDepth: 0.2,
    curlBack: 0.46,
    ruffle: 0.042,
  },
  // Layer 6: Broad outer guard petals
  {
    count: 5,
    radiusBase: 0.6,
    yOffset: -0.19,
    baseTilt: 0.46,
    bloomOpenTilt: 1.12,
    scale: 1.24,
    width: 1.04,
    height: 1.36,
    cupDepth: 0.16,
    curlBack: 0.54,
    ruffle: 0.048,
  },
];

function pseudoRand(n: number): number {
  const x = Math.sin(n * 91.345 + 17.13) * 43758.5453;
  return x - Math.floor(x);
}

export function createRoseStructure(visitorName: string): RosePetalConfig[] {
  const curated = getCuratedPetalMessages(visitorName);
  const profile = getNameBloomProfile(visitorName);
  const petals: RosePetalConfig[] = [];
  let id = 0;

  LAYER_SPECS.forEach((spec, layerIdx) => {
    for (let i = 0; i < spec.count; i++) {
      const rA = pseudoRand(id * 5 + 1);
      const rB = pseudoRand(id * 5 + 2);
      const rC = pseudoRand(id * 5 + 3);

      const angle = id * GOLDEN_ANGLE + layerIdx * 0.38 + profile.angleOffset + (rA - 0.5) * 0.12;
      const tiltJitter = (rB - 0.5) * 0.09;
      const scaleJitter = 0.94 + rC * 0.12;

      petals.push({
        id,
        layer: layerIdx,
        angle,
        radius: spec.radiusBase + i * 0.01,
        yOffset: spec.yOffset - i * 0.007,
        baseTilt: spec.baseTilt,
        bloomOpenTilt: spec.bloomOpenTilt + tiltJitter,
        rollAngle: (rA - 0.5) * 0.14,
        scale: spec.scale * scaleJitter,
        params: {
          width: spec.width * (0.94 + rB * 0.12),
          height: spec.height * (0.95 + rC * 0.1),
          cupDepth: spec.cupDepth,
          curlBack: spec.curlBack * profile.curlMultiplier * (0.9 + rA * 0.2),
          ruffle: spec.ruffle,
          asymmetry: (rB - 0.5) * 1.4,
          seed: rC,
        },
        emissive: layerIdx <= 1 ? '#2B0714' : '#3E0D1F',
        message: curated[id % curated.length],
      });
      id++;
    }
  });

  return petals;
}

/**
 * Computes the local 4x4 matrix of a petal inside the rose head group for a given bloom openness [0..1].
 */
export function computePetalMatrix(
  petal: RosePetalConfig,
  bloomFactor: number,
  targetMatrix: THREE.Matrix4,
): THREE.Matrix4 {
  const tilt = THREE.MathUtils.lerp(petal.baseTilt, petal.bloomOpenTilt, bloomFactor);
  const radius = petal.radius * THREE.MathUtils.lerp(0.55, 1.0, bloomFactor);

  const pos = new THREE.Vector3(
    Math.sin(petal.angle) * radius,
    petal.yOffset,
    Math.cos(petal.angle) * radius,
  );

  const rotY = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), petal.angle);
  const rotX = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), tilt);
  const rotZ = new THREE.Quaternion().setFromAxisAngle(
    new THREE.Vector3(0, 0, 1),
    petal.rollAngle * bloomFactor,
  );
  const quat = rotY.multiply(rotX).multiply(rotZ);

  const scaleVec = new THREE.Vector3(petal.scale, petal.scale, petal.scale);
  return targetMatrix.compose(pos, quat, scaleVec);
}
