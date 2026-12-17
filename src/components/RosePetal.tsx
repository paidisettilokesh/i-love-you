import React, { useMemo, useRef, useState } from 'react';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { RosePetalConfig, computePetalMatrix } from '../three/geometry/createRoseStructure';
import { siteConfig } from '../config/siteConfig';

interface RosePetalProps {
  config: RosePetalConfig;
  geometry: THREE.BufferGeometry;
  material: THREE.MeshStandardMaterial;
  highlightMaterial: THREE.MeshStandardMaterial;
  bloomRef: React.MutableRefObject<number>;
  petalOpacityRef: React.MutableRefObject<number>;
  isSelected: boolean;
  onSelect: (config: RosePetalConfig) => void;
}

export const RosePetal: React.FC<RosePetalProps> = ({
  config,
  geometry,
  material,
  highlightMaterial,
  bloomRef,
  petalOpacityRef,
  isSelected,
  onSelect,
}) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const tempMatrix = useMemo(() => new THREE.Matrix4(), []);
  const posVec = useMemo(() => new THREE.Vector3(), []);
  const quatVec = useMemo(() => new THREE.Quaternion(), []);
  const scaleVec = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const layerFrac = config.layer / 6;
    const localBloom = THREE.MathUtils.clamp((bloomRef.current - layerFrac * 0.32) / 0.68, 0, 1);
    const localOpacity = THREE.MathUtils.clamp(
      (petalOpacityRef.current - layerFrac * 0.35) / 0.65,
      0,
      1,
    );

    computePetalMatrix(config, localBloom, tempMatrix);
    tempMatrix.decompose(posVec, quatVec, scaleVec);

    mesh.position.copy(posVec);
    mesh.quaternion.copy(quatVec);
    mesh.scale.copy(scaleVec);
    mesh.visible = localOpacity > 0.01;
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (!siteConfig.enableRoseInteraction) return;
    e.stopPropagation();
    onSelect(config);
  };

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    if (!siteConfig.enableRoseInteraction) return;
    e.stopPropagation();
    setHovered(true);
    document.body.style.cursor = 'pointer';
  };

  const handlePointerOut = () => {
    setHovered(false);
    document.body.style.cursor = 'auto';
  };

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      material={isSelected || hovered ? highlightMaterial : material}
      onClick={handleClick}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
    />
  );
};
