import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, OrbitControls, Sparkles, useTexture } from '@react-three/drei';
import * as THREE from 'three';

const HALL_TEXTURES = {
  banquet: '/images/hall-banquet.jpg',
  mandap: '/images/hall-mandap.jpg',
  theatre: '/images/hall-theatre.jpg',
  cocktail: '/images/hall-cocktail.jpg',
};

function DosaModel() {
  const ref = useRef();
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.35;
  });

  return (
    <group ref={ref} position={[0, -0.2, 0]}>
      <mesh position={[0, -0.45, 0]}>
        <cylinderGeometry args={[1.95, 2.1, 0.14, 48]} />
        <meshStandardMaterial color="#FFE4EE" metalness={0.15} roughness={0.35} />
      </mesh>
      <Float speed={1.5} floatIntensity={0.2}>
        <mesh rotation={[0, 0, Math.PI / 2.2]} position={[0, 0.25, 0]}>
          <coneGeometry args={[0.55, 2.6, 32, 1, true]} />
          <meshStandardMaterial color="#F97316" roughness={0.4} metalness={0.15} side={2} />
        </mesh>
      </Float>
      {[-0.95, 0, 0.95].map((x, idx) => (
        <mesh key={x} position={[x, -0.25, 1.05]}>
          <cylinderGeometry args={[0.26, 0.18, 0.2, 24]} />
          <meshStandardMaterial
            color={idx === 1 ? '#E11D48' : idx === 0 ? '#FB923C' : '#FFE4EE'}
            metalness={0.2}
            roughness={0.3}
          />
        </mesh>
      ))}
    </group>
  );
}

function ChickenGrillModel() {
  const ref = useRef();
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.4;
  });

  return (
    <group ref={ref}>
      <mesh position={[0, -0.5, 0]}>
        <cylinderGeometry args={[1.85, 2.0, 0.22, 6]} />
        <meshStandardMaterial color="#FFE4EE" metalness={0.2} roughness={0.3} />
      </mesh>
      <mesh position={[0, -0.35, 0]}>
        <cylinderGeometry args={[1.35, 1.35, 0.08, 6]} />
        <meshStandardMaterial color="#E11D48" emissive="#F97316" emissiveIntensity={0.65} />
      </mesh>
      <Float speed={2} floatIntensity={0.35}>
        <mesh position={[0, 0.45, 0]}>
          <torusKnotGeometry args={[0.68, 0.18, 96, 16]} />
          <meshStandardMaterial color="#EC4899" metalness={0.35} roughness={0.2} />
        </mesh>
      </Float>
    </group>
  );
}

/**
 * Virtual 3D Venue Depth Stage: renders the real uploaded Banquet, Mandap, Theatre,
 * and Cocktail hall photographs on a curved 3D perspective stage with live camera drift
 * and chandelier sparkle particles.
 */
function Virtual3DVenueStage({ layout = 'banquet' }) {
  const groupRef = useRef();
  const textureUrl = HALL_TEXTURES[layout] || HALL_TEXTURES.banquet;
  const texture = useTexture(textureUrl);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(5.6, 3.15, 56, 32);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i += 1) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const normX = x / 2.8;
      const normY = (y + 1.575) / 3.15;

      // Wrap sides gently toward viewer + project foreground floor/tables forward in 3D
      const sideWrap = Math.pow(normX, 2) * 0.48;
      const floorDepth = Math.pow(1 - normY, 1.7) * 0.42;
      pos.setZ(i, sideWrap + floorDepth);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (groupRef.current) {
      const autoYaw = Math.sin(t * 0.45) * 0.16;
      const autoPitch = Math.cos(t * 0.35) * 0.04;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        autoYaw + state.pointer.x * 0.14,
        delta * 3
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        autoPitch - state.pointer.y * 0.08,
        delta * 3
      );
    }
  });

  return (
    <group ref={groupRef}>
      <mesh geometry={geometry}>
        <meshStandardMaterial map={texture} roughness={0.4} metalness={0.05} />
      </mesh>
      <Sparkles
        position={[0, 0.55, 0.55]}
        scale={[4.8, 1.8, 0.5]}
        count={42}
        size={2.3}
        speed={0.4}
        opacity={0.7}
        color="#F472B6"
      />
      <Sparkles
        position={[0, -0.25, 0.6]}
        scale={[4.8, 1.4, 0.5]}
        count={30}
        size={2.0}
        speed={0.35}
        opacity={0.65}
        color="#FB923C"
      />
    </group>
  );
}

export default function Chapter3DShowcase({ mode = 'dosa', floorplanLayout = 'banquet', heightClass = 'h-72 sm:h-80' }) {
  const isVirtualHall = mode === 'ballroom' || mode === 'heritage' || mode === 'catering';

  return (
    <div className={`w-full ${heightClass} rounded-2xl overflow-hidden border-2 border-rose-200 bg-blush-50 shadow-lg`}>
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: isVirtualHall ? [0, 0, 4.15] : [0, 2.2, 4.4], fov: 42 }}
      >
        <color attach="background" args={['#FFF5F8']} />
        <ambientLight intensity={1.35} />
        <directionalLight position={[4, 6, 4]} intensity={1.2} color="#FFFFFF" />
        <pointLight position={[-3, 2, -2]} intensity={0.75} color="#F43F5E" />

        {mode === 'dosa' && <DosaModel />}
        {mode === 'chicken' && <ChickenGrillModel />}
        {isVirtualHall && (
          <Virtual3DVenueStage layout={mode === 'ballroom' ? floorplanLayout : 'banquet'} />
        )}

        {!isVirtualHall && (
          <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.85} />
        )}
      </Canvas>
    </div>
  );
}
