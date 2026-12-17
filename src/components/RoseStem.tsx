import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface RoseStemProps {
  opacityRef: React.MutableRefObject<number>;
}

function createLeafTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, size, 0, 0);
    grad.addColorStop(0, '#183420');
    grad.addColorStop(0.5, '#22472C');
    grad.addColorStop(1, '#2E5B3A');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Central midrib vein
    ctx.strokeStyle = 'rgba(130, 175, 130, 0.32)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(size * 0.5, size);
    ctx.lineTo(size * 0.5, size * 0.04);
    ctx.stroke();

    // Lateral pinnate veins
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = 'rgba(130, 175, 130, 0.22)';
    for (let i = 1; i <= 7; i++) {
      const y = size * (0.9 - i * 0.11);
      const span = size * (0.36 - Math.abs(i - 3.5) * 0.05);
      ctx.beginPath();
      ctx.moveTo(size * 0.5, y);
      ctx.quadraticCurveTo(size * 0.5 - span * 0.5, y - 14, size * 0.5 - span, y - 34);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(size * 0.5, y);
      ctx.quadraticCurveTo(size * 0.5 + span * 0.5, y - 14, size * 0.5 + span, y - 34);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createSerratedLeafGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);

  // Right serrated margin
  const steps = 10;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const width = Math.sin(Math.pow(t, 0.72) * Math.PI) * 0.34;
    const serration = i < steps ? (i % 2 === 0 ? 0.018 : -0.008) : 0;
    shape.lineTo(width + serration, t);
  }
  // Left serrated margin
  for (let i = steps - 1; i >= 0; i--) {
    const t = i / steps;
    const width = Math.sin(Math.pow(t, 0.72) * Math.PI) * 0.34;
    const serration = i > 0 ? (i % 2 === 0 ? 0.018 : -0.008) : 0;
    shape.lineTo(-(width + serration), t);
  }

  const geo = new THREE.ShapeGeometry(shape, 14);
  const pos = geo.attributes.position;
  const uvs = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const archZ = -Math.pow(y, 1.65) * 0.26 + Math.abs(x) * 0.2;
    pos.setZ(i, archZ);
    uvs.setXY(i, x / 0.72 + 0.5, y);
  }
  geo.computeVertexNormals();
  return geo;
}

export const RoseStem: React.FC<RoseStemProps> = ({ opacityRef }) => {
  const groupRef = useRef<THREE.Group>(null);
  const leafTexture = useMemo(() => createLeafTexture(), []);

  const {
    stemGeo,
    receptacleGeo,
    sepalGeo,
    leafGeo,
    thornGeo,
    sepals,
    thorns,
    stemMat,
    leafMat,
  } = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.15, 0),
      new THREE.Vector3(0.03, -0.85, 0.04),
      new THREE.Vector3(-0.05, -1.75, -0.02),
      new THREE.Vector3(0.02, -2.7, 0.03),
      new THREE.Vector3(0.0, -3.55, 0),
    ]);

    const sGeo = new THREE.TubeGeometry(curve, 36, 0.062, 14, false);

    // Floral receptacle (swollen base beneath calyx)
    const rGeo = new THREE.SphereGeometry(0.24, 18, 14);
    rGeo.scale(1, 0.82, 1);

    // Pointed calyx sepal
    const sepShape = new THREE.Shape();
    sepShape.moveTo(0, 0);
    sepShape.bezierCurveTo(0.12, 0.14, 0.09, 0.44, 0, 0.64);
    sepShape.bezierCurveTo(-0.09, 0.44, -0.12, 0.14, 0, 0);
    const sepGeo = new THREE.ShapeGeometry(sepShape, 12);
    const sepPos = sepGeo.attributes.position;
    for (let i = 0; i < sepPos.count; i++) {
      const y = sepPos.getY(i);
      sepPos.setZ(i, -Math.pow(y / 0.64, 1.8) * 0.14);
    }
    sepGeo.computeVertexNormals();

    const lGeo = createSerratedLeafGeometry();

    // Small, restrained thorn cone
    const tGeo = new THREE.ConeGeometry(0.032, 0.11, 8);
    tGeo.rotateZ(-Math.PI * 0.38);

    const sepalList = Array.from({ length: 5 }, (_, i) => ({
      angle: (i / 5) * Math.PI * 2 + 0.3,
    }));

    const thornList = [
      { pos: [0.06, -0.95, 0.03] as [number, number, number], rotY: 0.4 },
      { pos: [-0.06, -1.65, -0.02] as [number, number, number], rotY: 2.8 },
      { pos: [0.05, -2.35, 0.02] as [number, number, number], rotY: -1.1 },
    ];

    const sMat = new THREE.MeshStandardMaterial({
      color: '#1A3B23',
      roughness: 0.66,
      metalness: 0.04,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
    });

    const lMat = new THREE.MeshStandardMaterial({
      map: leafTexture,
      roughness: 0.5,
      metalness: 0.05,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
    });

    return {
      stemGeo: sGeo,
      receptacleGeo: rGeo,
      sepalGeo: sepGeo,
      leafGeo: lGeo,
      thornGeo: tGeo,
      sepals: sepalList,
      thorns: thornList,
      stemMat: sMat,
      leafMat: lMat,
    };
  }, [leafTexture]);

  useEffect(() => {
    return () => {
      leafTexture.dispose();
      stemGeo.dispose();
      receptacleGeo.dispose();
      sepalGeo.dispose();
      leafGeo.dispose();
      thornGeo.dispose();
      stemMat.dispose();
      leafMat.dispose();
    };
  }, [leafTexture, stemGeo, receptacleGeo, sepalGeo, leafGeo, thornGeo, stemMat, leafMat]);

  useFrame(() => {
    const op = opacityRef.current;
    const vis = op > 0.01;
    stemMat.opacity = op;
    stemMat.visible = vis;
    leafMat.opacity = op;
    leafMat.visible = vis;
  });

  return (
    <group ref={groupRef}>
      <mesh geometry={stemGeo} material={stemMat} castShadow />
      <mesh geometry={receptacleGeo} material={stemMat} position={[0, -0.2, 0]} />

      {/* 5 Calyx sepals cradling the flower */}
      {sepals.map((s, idx) => (
        <group
          key={idx}
          position={[Math.sin(s.angle) * 0.16, -0.22, Math.cos(s.angle) * 0.16]}
          rotation={[1.18, s.angle, 0]}
        >
          <mesh geometry={sepalGeo} material={stemMat} />
        </group>
      ))}

      {/* Small restrained thorns */}
      {thorns.map((t, idx) => (
        <mesh
          key={`thorn-${idx}`}
          geometry={thornGeo}
          material={stemMat}
          position={t.pos}
          rotation={[0, t.rotY, 0]}
        />
      ))}

      {/* Serrated, veined rose leaves */}
      <mesh
        geometry={leafGeo}
        material={leafMat}
        position={[0.04, -1.25, 0.03]}
        rotation={[1.16, 0.45, -0.35]}
        scale={0.96}
      />
      <mesh
        geometry={leafGeo}
        material={leafMat}
        position={[-0.04, -1.85, -0.02]}
        rotation={[1.18, -2.15, 0.3]}
        scale={1.08}
      />
      <mesh
        geometry={leafGeo}
        material={leafMat}
        position={[0.02, -2.45, 0.03]}
        rotation={[1.22, 1.9, -0.2]}
        scale={0.84}
      />
    </group>
  );
};
