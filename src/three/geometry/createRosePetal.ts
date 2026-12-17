import * as THREE from 'three';

export interface PetalShapeParams {
  width: number;
  height: number;
  cupDepth: number;
  curlBack: number;
  ruffle: number;
  asymmetry: number;
  seed: number;
}

export interface PetalSample {
  position: THREE.Vector3;
  normal: THREE.Vector3;
  tangentU: THREE.Vector3;
  tangentV: THREE.Vector3;
}

/**
 * Evaluates a point on a realistic botanical rose petal surface.
 * u in [-1, 1] (left to right), v in [0, 1] (base claw to upper lip).
 */
export function evaluatePetalRaw(
  u: number,
  v: number,
  params: PetalShapeParams,
): THREE.Vector3 {
  // Natural obovate rose petal silhouette: narrow claw base, broad rounded upper blade
  const vPow = Math.pow(v, 0.62);
  const blade = Math.sin(vPow * Math.PI * 0.94);
  const baseTaper = 0.08 + 0.92 * blade;
  const asymScale = 1 + params.asymmetry * u * 0.14 * Math.sin(v * Math.PI);
  const x = u * params.width * baseTaper * asymScale;

  // Subtle organic apex cleft & asymmetric rim contour
  const rimCurve =
    Math.pow(v, 3.6) *
    ((1 - Math.exp(-u * u * 4.5)) * 0.045 - u * params.asymmetry * 0.03) *
    params.height;
  const y = v * params.height - rimCurve;

  // Deep concave belly cradling inner layers, tapering smoothly near the rim
  const cupEnvelope = Math.sin(Math.pow(v, 0.78) * Math.PI);
  const cup = (1 - u * u) * cupEnvelope * params.cupDepth;

  // Natural S-curve: leans inward around the flower heart, then gracefully rolls outward at the upper lip
  const inwardHug = Math.sin(Math.min(1, v * 1.25) * Math.PI * 0.58) * 0.2 * params.height;
  const lipT = Math.max(0, v - 0.56) / 0.44;
  const outwardRoll = Math.pow(lipT, 1.85) * params.curlBack;

  // Subtle organic edge undulation unique to each petal
  const edgeWave =
    Math.sin(u * Math.PI * 2.1 + params.seed * 6.28) *
    Math.pow(v, 2.2) *
    (0.25 + 0.75 * Math.abs(u)) *
    params.ruffle;

  const z = cup + inwardHug - outwardRoll + edgeWave;

  return new THREE.Vector3(x, y, z);
}

/**
 * Samples position, normal, and surface tangents at (u, v) on a petal.
 */
export function samplePetalSurface(
  u: number,
  v: number,
  params: PetalShapeParams,
): PetalSample {
  const eps = 0.012;
  const p = evaluatePetalRaw(u, v, params);
  const pu = evaluatePetalRaw(Math.min(1, u + eps), v, params);
  const pv = evaluatePetalRaw(u, Math.min(1, v + eps), params);

  const tangentU = pu.sub(p).normalize();
  const tangentV = pv.sub(p).normalize();
  const normal = new THREE.Vector3().crossVectors(tangentU, tangentV).normalize();

  return { position: p, normal, tangentU, tangentV };
}

/**
 * Builds a smooth curved BufferGeometry for an individual botanical rose petal.
 */
export function createRosePetalGeometry(
  params: PetalShapeParams,
  uSegments = 22,
  vSegments = 26,
): THREE.BufferGeometry {
  const geometry = new THREE.BufferGeometry();
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= vSegments; iv++) {
    const v = iv / vSegments;
    for (let iu = 0; iu <= uSegments; iu++) {
      const uNorm = iu / uSegments;
      const u = uNorm * 2 - 1;
      const pt = evaluatePetalRaw(u, v, params);
      positions.push(pt.x, pt.y, pt.z);
      uvs.push(uNorm, v);
    }
  }

  const stride = uSegments + 1;
  for (let iv = 0; iv < vSegments; iv++) {
    for (let iu = 0; iu < uSegments; iu++) {
      const a = iv * stride + iu;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  geometry.setIndex(indices);
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.computeVertexNormals();

  return geometry;
}
