import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import gsap from 'gsap';
import { RosePetalConfig, createRoseStructure } from '../three/geometry/createRoseStructure';
import { createRosePetalGeometry } from '../three/geometry/createRosePetal';
import {
  createPetalTypographicTexture,
  createTextFragmentAtlas,
} from '../three/systems/textGenerator';
import { buildTextAssemblyBuffers } from '../three/animations/textAssembly';
import { createTextAssemblyMaterial } from '../three/materials/textMaterials';
import { RosePetal } from './RosePetal';
import { RoseStem } from './RoseStem';
import { ParticleSystem } from './ParticleSystem';
import { DeviceCapabilities } from '../hooks/useDeviceCapabilities';
import { ExperienceStage } from '../config/siteConfig';

interface RoseSceneProps {
  visitorName: string;
  stage: ExperienceStage;
  isPaused: boolean;
  particlesEnabled: boolean;
  replayNonce: number;
  cameraResetNonce: number;
  macroZoomNonce: number;
  selectedPetalId: number | null;
  onSelectPetal: (petal: RosePetalConfig) => void;
  onAssemblyComplete: () => void;
  capabilities: DeviceCapabilities;
}

interface InnerRoseWorldProps extends RoseSceneProps {}

const InnerRoseWorld: React.FC<InnerRoseWorldProps> = ({
  visitorName,
  stage,
  isPaused,
  particlesEnabled,
  replayNonce,
  cameraResetNonce,
  macroZoomNonce,
  selectedPetalId,
  onSelectPetal,
  onAssemblyComplete,
  capabilities,
}) => {
  const roseGroupRef = useRef<THREE.Group>(null);
  const instancedRef = useRef<THREE.InstancedMesh>(null);
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const rimLightRef = useRef<THREE.SpotLight>(null);

  const bloomRef = useRef(0.18);
  const petalOpacityRef = useRef(0);
  const stemOpacityRef = useRef(0);
  const timeRef = useRef(0);

  const { camera } = useThree();

  // Build rose structure & textures personalized for visitorName
  const petals = useMemo(() => createRoseStructure(visitorName), [visitorName]);

  const petalTextures = useMemo(
    () => [
      createPetalTypographicTexture(visitorName, 0),
      createPetalTypographicTexture(visitorName, 1),
      createPetalTypographicTexture(visitorName, 2),
    ],
    [visitorName],
  );

  // Build shared layer geometries (7 total instead of 42) & 3 shared materials
  const layerGeometries = useMemo(() => {
    const map = new Map<number, THREE.BufferGeometry>();
    petals.forEach((p) => {
      if (!map.has(p.layer)) {
        map.set(p.layer, createRosePetalGeometry(p.params, 14, 16));
      }
    });
    return map;
  }, [petals]);

  const petalMaterials = useMemo(
    () =>
      petalTextures.map(
        (tex) =>
          new THREE.MeshStandardMaterial({
            map: tex,
            color: '#FFFFFF',
            emissive: '#3E0D1F',
            emissiveIntensity: 0.08,
            roughness: 0.58,
            metalness: 0.04,
            transparent: true,
            opacity: 0,
            side: THREE.DoubleSide,
          }),
      ),
    [petalTextures],
  );

  const highlightMaterials = useMemo(
    () =>
      petalTextures.map(
        (tex) =>
          new THREE.MeshStandardMaterial({
            map: tex,
            color: '#FFEBF0',
            emissive: '#D9C39A',
            emissiveIntensity: 0.28,
            roughness: 0.52,
            metalness: 0.05,
            transparent: true,
            opacity: 0.98,
            side: THREE.DoubleSide,
          }),
      ),
    [petalTextures],
  );

  const atlas = useMemo(() => createTextFragmentAtlas(visitorName), [visitorName]);

  const assemblyBuffers = useMemo(
    () =>
      buildTextAssemblyBuffers(
        petals,
        capabilities.textInstanceCount,
        atlas.cellCount,
      ),
    [petals, capabilities.textInstanceCount, atlas.cellCount],
  );

  const textMaterial = useMemo(
    () => createTextAssemblyMaterial(atlas.texture, atlas.cols, atlas.rows),
    [atlas],
  );

  const fragmentGeometry = useMemo(() => new THREE.PlaneGeometry(0.22, 0.056), []);

  // Dispose GPU resources cleanly when visitorName changes or component unmounts
  useEffect(() => {
    return () => {
      layerGeometries.forEach((g) => g.dispose());
      petalMaterials.forEach((m) => m.dispose());
      highlightMaterials.forEach((m) => m.dispose());
      petalTextures.forEach((t) => t.dispose());
      atlas.texture.dispose();
      textMaterial.dispose();
      fragmentGeometry.dispose();
    };
  }, [
    layerGeometries,
    petalMaterials,
    highlightMaterials,
    petalTextures,
    atlas,
    textMaterial,
    fragmentGeometry,
  ]);

  // Populate identity matrices for instanced text fragments (shader handles transforms)
  useEffect(() => {
    const mesh = instancedRef.current;
    if (!mesh) return;
    const identity = new THREE.Matrix4();
    for (let i = 0; i < capabilities.textInstanceCount; i++) {
      mesh.setMatrixAt(i, identity);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [capabilities.textInstanceCount, assemblyBuffers]);

  // Cinematic GSAP timeline for Stage 3 -> Stage 4 bloom
  useEffect(() => {
    if (stage !== 'transition' && stage !== 'rose' && stage !== 'final') return;

    if (stage === 'transition') {
      // Reset initial state
      textMaterial.uniforms.uProgress.value = capabilities.prefersReducedMotion ? 1 : 0;
      textMaterial.uniforms.uOpacity.value = capabilities.prefersReducedMotion ? 0 : 1;
      bloomRef.current = capabilities.prefersReducedMotion ? 1 : 0.12;
      petalOpacityRef.current = capabilities.prefersReducedMotion ? 1 : 0;
      stemOpacityRef.current = capabilities.prefersReducedMotion ? 1 : 0;

      camera.position.set(1.1, 1.5, capabilities.isMobile ? 7.8 : 6.8);
      controlsRef.current?.target.set(0, -0.05, 0);
      controlsRef.current?.update();

      if (capabilities.prefersReducedMotion) {
        onAssemblyComplete();
        return;
      }

      const tl = gsap.timeline({
        onComplete: () => {
          onAssemblyComplete();
        },
      });

      // Staged sequence:
      // 1. Text fragments assemble in 0 -> 4.3s
      // 2. Inner -> middle -> outer petals materialize 2.3 -> 4.8s
      // 3. Petals gently bloom open 2.5 -> 5.2s
      // 4. Calyx & stem appear 3.2 -> 5.0s
      // 5. Floating fragments dissolve seamlessly into the petal surfaces 3.4 -> 4.9s
      tl.to(
        textMaterial.uniforms.uProgress,
        {
          value: 1,
          duration: 4.3,
          ease: 'power2.inOut',
        },
        0,
      )
        .to(
          camera.position,
          {
            x: capabilities.isMobile ? 1.45 : 1.25,
            y: capabilities.isMobile ? 1.28 : 1.15,
            z: capabilities.isMobile ? 5.0 : 4.2,
            duration: 5.2,
            ease: 'power2.inOut',
          },
          0.15,
        )
        .to(
          petalOpacityRef,
          {
            current: 1,
            duration: 2.5,
            ease: 'power2.out',
          },
          2.3,
        )
        .to(
          bloomRef,
          {
            current: 1,
            duration: 2.7,
            ease: 'power2.out',
          },
          2.5,
        )
        .to(
          stemOpacityRef,
          {
            current: 1,
            duration: 1.8,
            ease: 'power2.out',
          },
          3.2,
        )
        .to(
          textMaterial.uniforms.uOpacity,
          {
            value: 0,
            duration: 1.5,
            ease: 'power2.inOut',
          },
          3.4,
        );

      return () => {
        tl.kill();
      };
    } else {
      textMaterial.uniforms.uProgress.value = 1;
      textMaterial.uniforms.uOpacity.value = 0;
      bloomRef.current = 1;
      petalOpacityRef.current = 1;
      stemOpacityRef.current = 1;
    }
  }, [stage, replayNonce, capabilities.prefersReducedMotion, capabilities.isMobile, camera, textMaterial, onAssemblyComplete]);

  // Camera reset handler
  useEffect(() => {
    if (cameraResetNonce === 0) return;
    gsap.to(camera.position, {
      x: capabilities.isMobile ? 1.45 : 1.25,
      y: capabilities.isMobile ? 1.28 : 1.15,
      z: capabilities.isMobile ? 5.0 : 4.2,
      duration: 1.1,
      ease: 'power2.inOut',
    });
    if (controlsRef.current) {
      gsap.to(controlsRef.current.target, {
        x: 0,
        y: -0.05,
        z: 0,
        duration: 1.1,
        ease: 'power2.inOut',
        onUpdate: () => controlsRef.current?.update(),
      });
    }
  }, [cameraResetNonce, camera, capabilities.isMobile]);

  // One-tap macro close-up glide to read the typography on the petals
  useEffect(() => {
    if (macroZoomNonce === 0) return;
    gsap.to(camera.position, {
      x: 0.45,
      y: 0.85,
      z: capabilities.isMobile ? 2.25 : 1.98,
      duration: 1.35,
      ease: 'power2.inOut',
    });
    if (controlsRef.current) {
      gsap.to(controlsRef.current.target, {
        x: 0.08,
        y: 0.34,
        z: 0.12,
        duration: 1.35,
        ease: 'power2.inOut',
        onUpdate: () => controlsRef.current?.update(),
      });
    }
  }, [macroZoomNonce, camera, capabilities.isMobile]);

  useFrame((_, delta) => {
    if (!isPaused && !capabilities.prefersReducedMotion) {
      timeRef.current += Math.min(delta, 0.05);
    }
    const t = timeRef.current;
    textMaterial.uniforms.uTime.value = t;

    // Update shared petal material opacity & hide instanced fragments once dissolved
    const pOp = petalOpacityRef.current;
    for (let i = 0; i < petalMaterials.length; i++) {
      petalMaterials[i].opacity = pOp * 0.98;
    }
    if (instancedRef.current) {
      instancedRef.current.visible = textMaterial.uniforms.uOpacity.value > 0.01;
    }

    if (roseGroupRef.current && !isPaused && !capabilities.prefersReducedMotion) {
      roseGroupRef.current.rotation.y = t * 0.08;
      roseGroupRef.current.position.y = 0.12 + Math.sin(t * 0.7) * 0.04;
    }

    // Subtle dewdrop rim shimmer synchronized with the rose's breathing
    if (rimLightRef.current && !capabilities.prefersReducedMotion) {
      rimLightRef.current.intensity = 1.75 + Math.sin(t * 0.7 + 0.5) * 0.32;
    }
  });

  return (
    <>
      <color attach="background" args={['#100B0E']} />
      <fog attach="fog" args={['#100B0E', 8, 18]} />

      {/* Soft botanical studio lighting */}
      <ambientLight intensity={0.44} color="#E8B9C5" />
      <directionalLight position={[3.2, 5.0, 4.2]} intensity={1.75} color="#FFF6F3" />
      <pointLight position={[-3.0, 1.8, 2.5]} intensity={0.85} color="#E8B9C5" distance={12} />
      <pointLight position={[2.2, -1.5, 2.5]} intensity={0.75} color="#D9C39A" distance={10} />
      <spotLight
        ref={rimLightRef}
        position={[0, 5.5, -3.5]}
        angle={0.55}
        penumbra={0.85}
        intensity={1.8}
        color="#C8758B"
      />

      <group ref={roseGroupRef} position={[0, 0.12, 0]}>
        {/* Central Velvet Bud Core (hidden deep inside the furled spiral) */}
        <mesh position={[0, 0.48, 0]}>
          <coneGeometry args={[0.14, 0.42, 14]} />
          <meshStandardMaterial
            color="#3B091A"
            emissive="#4A1428"
            emissiveIntensity={0.2}
            roughness={0.65}
          />
        </mesh>

        {/* Overlapping Typographic Petals (sharing 7 geometries & 3 materials) */}
        {petals.map((petal) => {
          const matIdx = petal.layer % petalMaterials.length;
          const geo = layerGeometries.get(petal.layer)!;
          return (
            <RosePetal
              key={petal.id}
              config={petal}
              geometry={geo}
              material={petalMaterials[matIdx]}
              highlightMaterial={highlightMaterials[matIdx]}
              bloomRef={bloomRef}
              petalOpacityRef={petalOpacityRef}
              isSelected={selectedPetalId === petal.id}
              onSelect={onSelectPetal}
            />
          );
        })}

        {/* 3,000 Personalized 3D Text Fragments */}
        <instancedMesh
          ref={instancedRef}
          args={[fragmentGeometry, textMaterial, capabilities.textInstanceCount]}
          frustumCulled={false}
        >
          <bufferGeometry attach="geometry" {...fragmentGeometry}>
            <instancedBufferAttribute
              attach="attributes-aStartPos"
              args={[assemblyBuffers.startPositions, 3]}
            />
            <instancedBufferAttribute
              attach="attributes-aTargetPos"
              args={[assemblyBuffers.targetPositions, 3]}
            />
            <instancedBufferAttribute
              attach="attributes-aStartQuat"
              args={[assemblyBuffers.startQuats, 4]}
            />
            <instancedBufferAttribute
              attach="attributes-aTargetQuat"
              args={[assemblyBuffers.targetQuats, 4]}
            />
            <instancedBufferAttribute
              attach="attributes-aAtlasIndex"
              args={[assemblyBuffers.atlasIndices, 1]}
            />
            <instancedBufferAttribute
              attach="attributes-aDelay"
              args={[assemblyBuffers.delays, 1]}
            />
            <instancedBufferAttribute
              attach="attributes-aScale"
              args={[assemblyBuffers.scales, 1]}
            />
            <instancedBufferAttribute
              attach="attributes-aSeed"
              args={[assemblyBuffers.seeds, 1]}
            />
            <instancedBufferAttribute
              attach="attributes-aColor"
              args={[assemblyBuffers.colors, 3]}
            />
          </bufferGeometry>
        </instancedMesh>

        {/* Natural Green Stem, Calyx Sepals, and Leaves */}
        <RoseStem opacityRef={stemOpacityRef} />
      </group>

      {/* Ambient Stardust & Falling Rose Petals */}
      <ParticleSystem
        enabled={particlesEnabled}
        isPaused={isPaused}
        ambientCount={capabilities.ambientParticleCount}
        fallingPetalCount={capabilities.fallingPetalCount}
        reducedMotion={capabilities.prefersReducedMotion}
      />

      <OrbitControls
        ref={controlsRef}
        enablePan={false}
        enableDamping
        dampingFactor={0.06}
        minDistance={1.9}
        maxDistance={8.5}
        minPolarAngle={0.35}
        maxPolarAngle={Math.PI * 0.72}
        enabled={stage !== 'transition'}
      />
    </>
  );
};

export const RoseScene: React.FC<RoseSceneProps> = (props) => {
  if (!props.capabilities.webglSupported) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center px-6 text-center">
        <div className="glass-surface max-w-md rounded-3xl p-8">
          <p className="font-serif text-2xl text-[#FFF4F5]">
            A Rose Woven for {props.visitorName}
          </p>
          <p className="mt-3 text-sm text-[#F5B7C9]/85">
            Your browser does not support WebGL 3D rendering, so the interactive 3D rose could not
            be displayed—but every word of this surprise is still yours.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full">
      <Canvas
        dpr={props.capabilities.dpr}
        camera={{ position: [0, 1.45, 7.2], fov: 42, near: 0.1, far: 45 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          alpha: false,
          preserveDrawingBuffer: true,
        }}
      >
        <InnerRoseWorld {...props} />
      </Canvas>
    </div>
  );
};
