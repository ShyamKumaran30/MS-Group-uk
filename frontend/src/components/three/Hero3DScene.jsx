import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sparkles, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { Play, Pause, RotateCcw } from 'lucide-react';

const FOCUS_PRESETS = {
  auto: { label: '3D Motion Loop', targetX: 0, targetY: 0, zoomZ: 4.95 },
  british: { label: 'British', targetX: -1.15, targetY: -0.25, zoomZ: 3.15 },
  indian: { label: 'Indian Dosa', targetX: -0.45, targetY: -0.35, zoomZ: 3.05 },
  african: { label: 'African', targetX: 0.35, targetY: -0.35, zoomZ: 3.15 },
  chinese: { label: 'Chinese', targetX: 0.95, targetY: -0.25, zoomZ: 3.15 },
  turkish: { label: 'Turkish', targetX: 1.25, targetY: -0.35, zoomZ: 3.15 },
};

/**
 * Converts the uploaded MS Group 5-cuisine banquet image into a curved,
 * depth-displaced 3D motion video stage with cinematic camera dolly/pan and 3D steam particles.
 */
function DepthMotionStage({ isPlaying, activePreset }) {
  const meshRef = useRef();
  const groupRef = useRef();
  const texture = useTexture('/images/ms-group-hero-feast.jpg');
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  // Build curved depth-displaced 3D geometry so the foreground banquet table pops forward in 3D
  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(6.4, 3.6, 64, 36);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i += 1) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const normX = x / 3.2; // -1..1
      const normY = (y + 1.8) / 3.6; // 0 (bottom table) .. 1 (top hall)

      // Foreground table curves forward; upper hall wraps smoothly into a 3D cyclorama
      const tableForward = Math.pow(1 - normY, 1.8) * 0.58;
      const cycloramaCurve = Math.pow(normX, 2) * 0.32;
      pos.setZ(i, tableForward + cycloramaCurve);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const preset = FOCUS_PRESETS[activePreset] || FOCUS_PRESETS.auto;

    if (groupRef.current) {
      // Interactive mouse 3D parallax + smooth auto motion sway
      const autoYaw = isPlaying && activePreset === 'auto' ? Math.sin(t * 0.42) * 0.14 : 0;
      const autoPitch = isPlaying && activePreset === 'auto' ? Math.cos(t * 0.31) * 0.045 : 0;

      const targetRotY = autoYaw + state.pointer.x * 0.12;
      const targetRotX = autoPitch - state.pointer.y * 0.07;

      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRotY, delta * 3.2);
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetRotX, delta * 3.2);
    }

    // Cinematic 3D motion-video camera dolly & lateral glide
    const dollyWave = isPlaying && activePreset === 'auto' ? Math.sin(t * 0.55) * 0.38 : 0;
    const panWave = isPlaying && activePreset === 'auto' ? Math.sin(t * 0.36) * 0.52 : 0;

    const desiredX = preset.targetX + panWave;
    const desiredY = preset.targetY + (isPlaying && activePreset === 'auto' ? Math.sin(t * 0.48) * 0.08 : 0);
    const desiredZ = preset.zoomZ - dollyWave;

    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, desiredX, delta * 2.4);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, desiredY, delta * 2.4);
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, desiredZ, delta * 2.4);
    state.camera.lookAt(desiredX * 0.55, desiredY * 0.5, 0.15);
  });

  return (
    <group ref={groupRef}>
      {/* Curved 3D Depth Stage */}
      <mesh ref={meshRef} geometry={geometry}>
        <meshStandardMaterial
          map={texture}
          roughness={0.42}
          metalness={0.05}
        />
      </mesh>

      {/* Rising 3D Steam & Warm Spice Sparkles hovering in front of the dishes */}
      <Sparkles
        position={[0, -0.35, 0.78]}
        scale={[5.2, 1.7, 0.6]}
        count={48}
        size={2.8}
        speed={isPlaying ? 0.55 : 0}
        opacity={0.75}
        color="#FFF7ED"
      />
      <Sparkles
        position={[0, 0.1, 0.65]}
        scale={[5.6, 2.4, 0.7]}
        count={32}
        size={2.2}
        speed={isPlaying ? 0.4 : 0}
        opacity={0.65}
        color="#FB923C"
      />
      <Sparkles
        position={[0, 0.4, 0.55]}
        scale={[5.0, 2.0, 0.5]}
        count={24}
        size={2.0}
        speed={isPlaying ? 0.35 : 0}
        opacity={0.55}
        color="#F472B6"
      />
    </group>
  );
}

export default function Hero3DScene({ heightClass = 'h-[360px] sm:h-[440px] lg:h-[480px]' }) {
  const [isPlaying, setIsPlaying] = useState(true);
  const [activePreset, setActivePreset] = useState('auto');

  return (
    <div className={`relative ${heightClass} w-full rounded-3xl overflow-hidden border-2 border-blush-200 bg-gradient-to-br from-white via-blush-50 to-flame-50 shadow-xl`}>
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 4.95], fov: 42 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#FFF6F9']} />
        <ambientLight intensity={1.45} />
        <directionalLight position={[2, 4, 5]} intensity={0.85} color="#FFFFFF" />
        <pointLight position={[-3, 1, 3]} intensity={0.55} color="#FB923C" />

        <DepthMotionStage isPlaying={isPlaying} activePreset={activePreset} />
      </Canvas>

      {/* Motion Video Controls Bar */}
      <div className="absolute top-3.5 left-3.5 right-3.5 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full bg-rose-100/95 border border-rose-300 px-3 py-1.5 shadow-sm">
          <span className={`h-2 w-2 rounded-full ${isPlaying ? 'bg-rose-600 animate-pulse' : 'bg-pink-400'}`} />
          <span className="text-[11px] font-bold uppercase tracking-wider text-rose-900">
            {isPlaying ? '3D Motion Live' : 'Paused'}
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIsPlaying((prev) => !prev)}
            className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-pink-100 to-rose-200 border border-rose-300 px-3 py-1.5 text-[11px] font-bold text-rose-800 shadow-sm hover:from-pink-200 hover:to-rose-300 transition"
          >
            {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            {isPlaying ? 'Pause' : 'Play'}
          </button>
          {activePreset !== 'auto' && (
            <button
              type="button"
              onClick={() => {
                setActivePreset('auto');
                setIsPlaying(true);
              }}
              className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-rose-600 to-pink-500 px-3 py-1.5 text-[11px] font-bold text-white shadow-sm hover:brightness-105 transition"
            >
              <RotateCcw className="w-3 h-3" />
              Auto Motion
            </button>
          )}
        </div>
      </div>

      {/* Cuisine 3D Camera Focus Pills */}
      <div className="absolute bottom-3.5 left-3.5 right-3.5 flex flex-wrap items-center justify-center gap-1.5">
        {Object.entries(FOCUS_PRESETS).map(([key, item]) => (
          <button
            key={key}
            type="button"
            onClick={() => {
              setActivePreset(key);
              if (key === 'auto') setIsPlaying(true);
            }}
            className={`rounded-full px-3 py-1 text-[11px] font-semibold transition shadow-sm ${
              activePreset === key
                ? 'bg-gradient-to-r from-rose-600 via-pink-500 to-flame-500 text-white'
                : 'bg-gradient-to-r from-pink-100/95 to-rose-100/95 border border-rose-300 text-rose-900 hover:from-pink-200 hover:to-rose-200'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
