'use client';

import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Float, Text, MeshDistortMaterial, Sphere, Torus, Cylinder, RoundedBox, Environment } from '@react-three/drei';
import * as THREE from 'three';
import { useStore, type EngineComponent } from '@/store/useStore';

function getHealthColor(health: number): string {
  if (health > 80) return '#10b981';
  if (health > 60) return '#f97316';
  return '#ef4444';
}

function getDegradationColor(degradation: number): THREE.Color {
  const g = new THREE.Color('#10b981');
  const y = new THREE.Color('#eab308');
  const r = new THREE.Color('#ef4444');
  if (degradation < 0.5) return g.clone().lerp(y, degradation * 2);
  return y.clone().lerp(r, (degradation - 0.5) * 2);
}

/* ── Fan Assembly ── */
function FanBlades({ health, degradation, exploded, isHeatmap, isSelected, onClick }: {
  health: number; degradation: number; exploded: boolean; isHeatmap: boolean; isSelected: boolean; onClick: () => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (groupRef.current) groupRef.current.rotation.z += delta * 2.5;
  });

  const offset = exploded ? -3 : 0;
  const bladeColor = isHeatmap ? getDegradationColor(degradation) : new THREE.Color(isSelected ? '#06b6d4' : '#a8b4c0');

  return (
    <group position={[offset - 2.5, 0, 0]} onClick={(e) => { e.stopPropagation(); onClick(); }}>
      {/* Hub */}
      <Cylinder args={[0.25, 0.25, 0.3, 32]} rotation={[0, 0, Math.PI / 2]}>
        <meshStandardMaterial color={bladeColor} metalness={0.9} roughness={0.2} />
      </Cylinder>
      {/* Spinner cone */}
      <Cylinder args={[0, 0.2, 0.5, 16]} position={[-0.3, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <meshStandardMaterial color="#64748b" metalness={0.95} roughness={0.1} />
      </Cylinder>
      {/* Blades */}
      <group ref={groupRef}>
        {Array.from({ length: 12 }).map((_, i) => {
          const angle = (i / 12) * Math.PI * 2;
          return (
            <mesh key={i} position={[0, Math.cos(angle) * 0.7, Math.sin(angle) * 0.7]} rotation={[angle, 0.3, 0]}>
              <boxGeometry args={[0.04, 0.8, 0.15]} />
              <meshStandardMaterial color={bladeColor} metalness={0.8} roughness={0.3}
                emissive={isSelected ? '#06b6d4' : '#000000'} emissiveIntensity={isSelected ? 0.3 : 0} />
            </mesh>
          );
        })}
      </group>
      {/* Fan casing */}
      <Torus args={[1.15, 0.06, 8, 48]} rotation={[0, Math.PI / 2, 0]}>
        <meshStandardMaterial color="#334155" metalness={0.9} roughness={0.2} transparent opacity={0.6} />
      </Torus>
    </group>
  );
}

/* ── Compressor Section ── */
function Compressor({ health, degradation, exploded, isHeatmap, isSelected, onClick }: {
  health: number; degradation: number; exploded: boolean; isHeatmap: boolean; isSelected: boolean; onClick: () => void;
}) {
  const offset = exploded ? -1.5 : 0;
  const col = isHeatmap ? getDegradationColor(degradation) : new THREE.Color(isSelected ? '#3b82f6' : '#4b6a8a');

  return (
    <group position={[offset - 1.5, 0, 0]} onClick={(e) => { e.stopPropagation(); onClick(); }}>
      {/* Multi-stage compressor body */}
      {[0, 0.3, 0.6, 0.9].map((x, i) => (
        <Cylinder key={i} args={[0.85 - i * 0.08, 0.85 - (i + 1) * 0.08, 0.28, 32]} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <meshStandardMaterial color={col} metalness={0.85} roughness={0.25}
            emissive={isSelected ? '#3b82f6' : '#000'} emissiveIntensity={isSelected ? 0.2 : 0} />
        </Cylinder>
      ))}
      {/* Stator vanes (rings) */}
      {[0.15, 0.45, 0.75].map((x, i) => (
        <Torus key={i} args={[0.82 - i * 0.07, 0.015, 6, 32]} position={[x, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.15} />
        </Torus>
      ))}
    </group>
  );
}

/* ── Combustion Chamber ── */
function CombustionChamber({ health, degradation, exploded, isHeatmap, isSelected, onClick }: {
  health: number; degradation: number; exploded: boolean; isHeatmap: boolean; isSelected: boolean; onClick: () => void;
}) {
  const offset = exploded ? 0 : 0;
  const col = isHeatmap ? getDegradationColor(degradation) : new THREE.Color(isSelected ? '#f97316' : '#7c5a2e');
  const glowRef = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (glowRef.current) {
      const s = 1 + Math.sin(state.clock.elapsedTime * 3) * 0.08;
      glowRef.current.scale.set(s, s, s);
    }
  });

  return (
    <group position={[offset - 0.2, 0, 0]} onClick={(e) => { e.stopPropagation(); onClick(); }}>
      <Cylinder args={[0.6, 0.6, 0.7, 32]} rotation={[0, 0, Math.PI / 2]}>
        <meshStandardMaterial color={col} metalness={0.7} roughness={0.4}
          emissive={isSelected ? '#f97316' : '#ff6600'} emissiveIntensity={isSelected ? 0.4 : 0.15} />
      </Cylinder>
      {/* Inner fire glow */}
      <Sphere ref={glowRef} args={[0.35, 16, 16]} position={[0, 0, 0]}>
        <meshStandardMaterial color="#ff4400" emissive="#ff4400" emissiveIntensity={0.6} transparent opacity={0.3} />
      </Sphere>
      {/* Fuel injector nubs */}
      {[0, 1, 2, 3, 4, 5].map(i => {
        const a = (i / 6) * Math.PI * 2;
        return (
          <Cylinder key={i} args={[0.03, 0.03, 0.15, 6]} position={[0, Math.cos(a) * 0.65, Math.sin(a) * 0.65]} rotation={[a, 0, 0]}>
            <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.2} />
          </Cylinder>
        );
      })}
    </group>
  );
}

/* ── High Pressure Turbine ── */
function HPTurbine({ health, degradation, exploded, isHeatmap, isSelected, onClick }: {
  health: number; degradation: number; exploded: boolean; isHeatmap: boolean; isSelected: boolean; onClick: () => void;
}) {
  const offset = exploded ? 1.5 : 0;
  const col = isHeatmap ? getDegradationColor(degradation) : new THREE.Color(isSelected ? '#ef4444' : '#8b4050');
  const bladeRef = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (bladeRef.current) bladeRef.current.rotation.z += delta * 4;
  });

  return (
    <group position={[offset + 0.7, 0, 0]} onClick={(e) => { e.stopPropagation(); onClick(); }}>
      <Cylinder args={[0.55, 0.65, 0.4, 32]} rotation={[0, 0, Math.PI / 2]}>
        <meshStandardMaterial color={col} metalness={0.85} roughness={0.3}
          emissive={isSelected ? '#ef4444' : (health < 70 ? '#ef4444' : '#000')} emissiveIntensity={isSelected ? 0.3 : (health < 70 ? 0.15 : 0)} />
      </Cylinder>
      <group ref={bladeRef}>
        {Array.from({ length: 16 }).map((_, i) => {
          const a = (i / 16) * Math.PI * 2;
          return (
            <mesh key={i} position={[0, Math.cos(a) * 0.45, Math.sin(a) * 0.45]} rotation={[a, 0.2, 0]}>
              <boxGeometry args={[0.03, 0.2, 0.08]} />
              <meshStandardMaterial color={col} metalness={0.9} roughness={0.2} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

/* ── Low Pressure Turbine ── */
function LPTurbine({ health, degradation, exploded, isHeatmap, isSelected, onClick }: {
  health: number; degradation: number; exploded: boolean; isHeatmap: boolean; isSelected: boolean; onClick: () => void;
}) {
  const offset = exploded ? 3 : 0;
  const col = isHeatmap ? getDegradationColor(degradation) : new THREE.Color(isSelected ? '#8b5cf6' : '#6a5a8a');
  const bladeRef = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (bladeRef.current) bladeRef.current.rotation.z += delta * 3;
  });

  return (
    <group position={[offset + 1.5, 0, 0]} onClick={(e) => { e.stopPropagation(); onClick(); }}>
      <Cylinder args={[0.7, 0.8, 0.6, 32]} rotation={[0, 0, Math.PI / 2]}>
        <meshStandardMaterial color={col} metalness={0.8} roughness={0.35}
          emissive={isSelected ? '#8b5cf6' : '#000'} emissiveIntensity={isSelected ? 0.2 : 0} />
      </Cylinder>
      <group ref={bladeRef}>
        {Array.from({ length: 20 }).map((_, i) => {
          const a = (i / 20) * Math.PI * 2;
          return (
            <mesh key={i} position={[0, Math.cos(a) * 0.6, Math.sin(a) * 0.6]} rotation={[a, 0.15, 0]}>
              <boxGeometry args={[0.03, 0.25, 0.1]} />
              <meshStandardMaterial color={col} metalness={0.85} roughness={0.25} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

/* ── Exhaust Nozzle ── */
function ExhaustNozzle({ health, degradation, exploded, isHeatmap, isSelected, onClick }: {
  health: number; degradation: number; exploded: boolean; isHeatmap: boolean; isSelected: boolean; onClick: () => void;
}) {
  const offset = exploded ? 4.5 : 0;
  const col = isHeatmap ? getDegradationColor(degradation) : new THREE.Color(isSelected ? '#10b981' : '#5a7a6a');

  return (
    <group position={[offset + 2.3, 0, 0]} onClick={(e) => { e.stopPropagation(); onClick(); }}>
      <Cylinder args={[0.8, 0.5, 0.8, 32]} rotation={[0, 0, Math.PI / 2]}>
        <meshStandardMaterial color={col} metalness={0.8} roughness={0.3} transparent opacity={0.85}
          emissive={isSelected ? '#10b981' : '#000'} emissiveIntensity={isSelected ? 0.2 : 0} />
      </Cylinder>
      {/* Exhaust glow */}
      <Cylinder args={[0.45, 0.3, 0.4, 16]} position={[0.5, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <meshStandardMaterial color="#ff6600" emissive="#ff4400" emissiveIntensity={0.4} transparent opacity={0.2} />
      </Cylinder>
    </group>
  );
}

/* ── Main Shaft ── */
function Shaft({ exploded, isSelected, onClick }: { exploded: boolean; isSelected: boolean; onClick: () => void; }) {
  return (
    <group onClick={(e) => { e.stopPropagation(); onClick(); }}>
      <Cylinder args={[0.06, 0.06, exploded ? 4 : 5.5, 16]} rotation={[0, 0, Math.PI / 2]} position={[exploded ? 0.5 : 0, 0, 0]}>
        <meshStandardMaterial color={isSelected ? '#eab308' : '#64748b'} metalness={0.95} roughness={0.1}
          emissive={isSelected ? '#eab308' : '#000'} emissiveIntensity={isSelected ? 0.3 : 0} />
      </Cylinder>
    </group>
  );
}

/* ── Sensor Markers ── */
function SensorMarkers({ sensors }: { sensors: { id: string; position: [number, number, number]; status: string }[] }) {
  return (
    <group>
      {sensors.map(s => {
        const col = s.status === 'healthy' ? '#10b981' : s.status === 'warning' ? '#f97316' : '#ef4444';
        return (
          <group key={s.id} position={s.position}>
            <Sphere args={[0.05, 8, 8]}>
              <meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.8} />
            </Sphere>
            <Sphere args={[0.09, 8, 8]}>
              <meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.3} transparent opacity={0.25} />
            </Sphere>
          </group>
        );
      })}
    </group>
  );
}

/* ── Particle Exhaust ── */
function ExhaustParticles() {
  const count = 60;
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = 3 + Math.random() * 2;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 0.6;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 0.6;
    }
    return pos;
  }, []);

  useFrame((_, delta) => {
    if (!ref.current) return;
    const pos = ref.current.geometry.attributes.position.array as Float32Array;
    for (let i = 0; i < count; i++) {
      pos[i * 3] += delta * 3;
      if (pos[i * 3] > 6) {
        pos[i * 3] = 3;
        pos[i * 3 + 1] = (Math.random() - 0.5) * 0.5;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 0.5;
      }
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.03} color="#ff6600" transparent opacity={0.4} blending={THREE.AdditiveBlending} />
    </points>
  );
}

/* ── Complete Engine Scene ── */
function EngineScene() {
  const { engines, selectedEngine, selectedComponent, setSelectedComponent, viewMode } = useStore();
  const engine = engines.find(e => e.id === selectedEngine) || engines[0];
  const exploded = viewMode === 'exploded';
  const isHeatmap = viewMode === 'heatmap';
  const compMap: Record<string, EngineComponent> = {};
  engine.components.forEach(c => { compMap[c.id] = c; });

  return (
    <>
      <ambientLight intensity={0.15} />
      <directionalLight position={[5, 8, 5]} intensity={0.8} color="#c9d1d9" />
      <directionalLight position={[-5, -3, -5]} intensity={0.3} color="#3b82f6" />
      <pointLight position={[0, 0, 0]} intensity={0.5} color="#ff6600" distance={4} />

      <Shaft exploded={exploded} isSelected={selectedComponent === 'shaft'} onClick={() => setSelectedComponent('shaft')} />

      <FanBlades health={compMap.fan?.health || 100} degradation={compMap.fan?.degradation || 0}
        exploded={exploded} isHeatmap={isHeatmap} isSelected={selectedComponent === 'fan'}
        onClick={() => setSelectedComponent('fan')} />

      <Compressor health={compMap.compressor?.health || 100} degradation={compMap.compressor?.degradation || 0}
        exploded={exploded} isHeatmap={isHeatmap} isSelected={selectedComponent === 'compressor'}
        onClick={() => setSelectedComponent('compressor')} />

      <CombustionChamber health={compMap.combustor?.health || 100} degradation={compMap.combustor?.degradation || 0}
        exploded={exploded} isHeatmap={isHeatmap} isSelected={selectedComponent === 'combustor'}
        onClick={() => setSelectedComponent('combustor')} />

      <HPTurbine health={compMap.hpt?.health || 100} degradation={compMap.hpt?.degradation || 0}
        exploded={exploded} isHeatmap={isHeatmap} isSelected={selectedComponent === 'hpt'}
        onClick={() => setSelectedComponent('hpt')} />

      <LPTurbine health={compMap.lpt?.health || 100} degradation={compMap.lpt?.degradation || 0}
        exploded={exploded} isHeatmap={isHeatmap} isSelected={selectedComponent === 'lpt'}
        onClick={() => setSelectedComponent('lpt')} />

      <ExhaustNozzle health={compMap.nozzle?.health || 100} degradation={compMap.nozzle?.degradation || 0}
        exploded={exploded} isHeatmap={isHeatmap} isSelected={selectedComponent === 'nozzle'}
        onClick={() => setSelectedComponent('nozzle')} />

      <SensorMarkers sensors={engine.sensors} />
      <ExhaustParticles />

      {/* Ground grid */}
      <gridHelper args={[20, 40, '#1a1a2e', '#1a1a2e']} position={[0, -2, 0]} />

      <OrbitControls makeDefault enableDamping dampingFactor={0.05} minDistance={2} maxDistance={15} />
    </>
  );
}

/* ── Exported Canvas Component ── */
export default function EngineViewer3D() {
  return (
    <div className="canvas-container w-full h-full rounded-2xl overflow-hidden" style={{ minHeight: '500px' }}>
      <Canvas camera={{ position: [4, 2.5, 4], fov: 50 }} dpr={[1, 2]} gl={{ antialias: true, alpha: true }}>
        <color attach="background" args={['#06060a']} />
        <fog attach="fog" args={['#06060a', 10, 25]} />
        <EngineScene />
      </Canvas>
    </div>
  );
}
