import * as THREE from 'three';

export function createTextAssemblyMaterial(
  atlasTexture: THREE.Texture,
  cols: number,
  rows: number,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uAtlas: { value: atlasTexture },
      uCols: { value: cols },
      uRows: { value: rows },
      uProgress: { value: 0 },
      uTime: { value: 0 },
      uOpacity: { value: 1 },
    },
    vertexShader: /* glsl */ `
      attribute vec3 aStartPos;
      attribute vec3 aTargetPos;
      attribute vec4 aStartQuat;
      attribute vec4 aTargetQuat;
      attribute float aAtlasIndex;
      attribute float aDelay;
      attribute float aScale;
      attribute float aSeed;
      attribute vec3 aColor;

      uniform float uProgress;
      uniform float uTime;
      uniform float uCols;
      uniform float uRows;

      varying vec2 vUv;
      varying vec3 vColor;
      varying float vFlightGlow;
      varying float vLocalProg;

      vec3 rotateByQuat(vec3 v, vec4 q) {
        return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v);
      }

      vec4 nlerpQuat(vec4 q1, vec4 q2, float t) {
        float d = dot(q1, q2);
        vec4 q2Adj = d < 0.0 ? -q2 : q2;
        return normalize(mix(q1, q2Adj, t));
      }

      void main() {
        float span = max(0.28, 1.0 - aDelay * 0.65);
        float p = clamp((uProgress - aDelay * 0.65) / span, 0.0, 1.0);
        float ease = 1.0 - pow(1.0 - p, 3.2);

        // Swirling orbital trajectory during assembly
        float arc = sin(p * 3.14159265);
        float swirlAngle = (1.0 - ease) * (1.8 + aSeed * 2.4);
        vec3 basePos = mix(aStartPos, aTargetPos, ease);

        float cosA = cos(swirlAngle * arc * 0.45);
        float sinA = sin(swirlAngle * arc * 0.45);
        vec2 rotatedXZ = vec2(
          basePos.x * cosA - basePos.z * sinA,
          basePos.x * sinA + basePos.z * cosA
        );
        vec3 pos = vec3(rotatedXZ.x, basePos.y + arc * (0.35 + aSeed * 0.45), rotatedXZ.y);

        // Gentle organic float when assembled
        float breathe = sin(uTime * 1.3 + aSeed * 6.2831) * 0.006 * ease;
        pos.y += breathe;

        vec4 q = nlerpQuat(aStartQuat, aTargetQuat, ease);

        // Slight scale swell during flight
        float dynamicScale = aScale * (0.85 + 0.35 * arc + 0.15 * ease);
        vec3 localVert = rotateByQuat(position * dynamicScale, q);
        vec3 finalPos = pos + localVert;

        // Compute UV inside 4x16 atlas
        float col = mod(aAtlasIndex, uCols);
        float row = floor(aAtlasIndex / uCols);
        // Canvas Y is top-down while WebGL UV Y is bottom-up
        float uvX = (col + uv.x) / uCols;
        float uvY = 1.0 - (row + (1.0 - uv.y)) / uRows;
        vUv = vec2(uvX, uvY);

        vColor = aColor;
        vFlightGlow = arc;
        vLocalProg = p;

        gl_Position = projectionMatrix * modelViewMatrix * vec4(finalPos, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uAtlas;
      uniform float uOpacity;

      varying vec2 vUv;
      varying vec3 vColor;
      varying float vFlightGlow;
      varying float vLocalProg;

      void main() {
        vec4 tex = texture2D(uAtlas, vUv);
        float alpha = tex.a * uOpacity * smoothstep(0.0, 0.18, vLocalProg);
        if (alpha < 0.04) discard;

        vec3 glowTint = mix(vColor, vec3(1.0, 0.92, 0.94), vFlightGlow * 0.65);
        vec3 finalColor = tex.rgb * glowTint * (1.05 + vFlightGlow * 0.6);

        gl_FragColor = vec4(finalColor, alpha * 0.94);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}
