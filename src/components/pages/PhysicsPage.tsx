'use client';

import React, { useRef, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ScatterChart, Scatter, ZAxis, BarChart, Bar, Cell, AreaChart, Area
} from 'recharts';
import {
  FlaskConical, Atom, Zap, BarChart3, AlertTriangle, CheckCircle2, Flame, Wind,
  Thermometer, Gauge, Waves, Settings2, Box, ArrowRight
} from 'lucide-react';
import * as THREE from 'three';

/* ─── 3D FEA Stress Heatmap Blade ─── */
function StressBlade({ position, stressLevel }: { position: [number, number, number]; stressLevel: number }) {
  const meshRef = useRef<THREE.Mesh>(null!);
  const color = new THREE.Color().lerpColors(
    new THREE.Color('#10b981'),
    new THREE.Color('#ef4444'),
    stressLevel
  );

  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.2;
    }
  });

  return (
    <group position={position}>
      <mesh ref={meshRef}>
        <boxGeometry args={[0.3, 2, 0.08]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.3} metalness={0.8} roughness={0.2} />
      </mesh>
      {/* Stress concentration point */}
      <mesh position={[0, 0.6, 0]}>
        <sphereGeometry args={[0.06, 16, 16]} />
        <meshStandardMaterial color="#ff0000" emissive="#ff0000" emissiveIntensity={stressLevel * 2} />
      </mesh>
    </group>
  );
}

function StressColorBar() {
  return (
    <group position={[3.5, 0, 0]}>
      {Array.from({ length: 20 }, (_, i) => {
        const t = i / 19;
        const c = new THREE.Color().lerpColors(new THREE.Color('#10b981'), new THREE.Color('#ef4444'), t);
        return (
          <mesh key={i} position={[0, (t - 0.5) * 3, 0]}>
            <boxGeometry args={[0.25, 0.16, 0.02]} />
            <meshStandardMaterial color={c} />
          </mesh>
        );
      })}
      <Text position={[0.5, 1.5, 0]} fontSize={0.12} color="#888" font={undefined} anchorX="left">High Stress</Text>
      <Text position={[0.5, -1.5, 0]} fontSize={0.12} color="#888" font={undefined} anchorX="left">Low Stress</Text>
    </group>
  );
}

function CrackPropagation() {
  const lineRef = useRef<THREE.Group>(null!);
  const [progress, setProgress] = useState(0);

  useFrame((_, delta) => {
    setProgress(prev => {
      const next = prev + delta * 0.05;
      return next > 1 ? 0 : next;
    });
  });

  const crackPoints = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const steps = 30;
    for (let i = 0; i < steps * progress; i++) {
      const t = i / steps;
      pts.push(new THREE.Vector3(
        -1.5 + t * 3,
        Math.sin(t * 8) * 0.15 * t,
        0
      ));
    }
    return pts;
  }, [progress]);

  return (
    <group position={[0, -2.5, 0]} ref={lineRef}>
      {/* Base material */}
      <mesh>
        <boxGeometry args={[3.5, 0.4, 0.1]} />
        <meshStandardMaterial color="#374151" metalness={0.9} roughness={0.1} />
      </mesh>
      {/* Crack line */}
      {crackPoints.length > 1 && (
        <line>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[new Float32Array(crackPoints.flatMap(p => [p.x, p.y, p.z])), 3]}
            />
          </bufferGeometry>
          <lineBasicMaterial color="#ef4444" linewidth={2} />
        </line>
      )}
      {/* Crack tip glow */}
      {crackPoints.length > 0 && (
        <mesh position={[crackPoints[crackPoints.length - 1].x, crackPoints[crackPoints.length - 1].y, 0.05]}>
          <sphereGeometry args={[0.05, 16, 16]} />
          <meshStandardMaterial color="#ff0000" emissive="#ff4444" emissiveIntensity={2} />
        </mesh>
      )}
      <Text position={[0, -0.5, 0]} fontSize={0.12} color="#888" font={undefined} anchorX="center">
        Crack Propagation: {(progress * 100).toFixed(0)}%
      </Text>
    </group>
  );
}

function PhysicsScene() {
  return (
    <>
      <ambientLight intensity={0.2} />
      <pointLight position={[5, 5, 5]} intensity={1} color="#06b6d4" />
      <pointLight position={[-3, 3, 5]} intensity={0.5} color="#ef4444" />
      <directionalLight position={[0, 5, 3]} intensity={0.3} />

      {/* Turbine blades with stress */}
      {[...Array(8)].map((_, i) => {
        const angle = (i / 8) * Math.PI * 2;
        const stress = 0.3 + Math.sin(i * 1.2) * 0.3 + 0.2;
        return (
          <StressBlade
            key={i}
            position={[Math.cos(angle) * 1.5, Math.sin(angle) * 1.5, 0]}
            stressLevel={Math.min(1, stress)}
          />
        );
      })}

      <StressColorBar />
      <CrackPropagation />

      <OrbitControls enableZoom={true} autoRotate autoRotateSpeed={0.3} />
      <fog attach="fog" args={['#06060a', 8, 20]} />
    </>
  );
}

/* ─── Physics Lab Page ─── */
const tabs = [
  { id: 'stress', label: 'FEA Stress', icon: Atom },
  { id: 'fatigue', label: 'S-N Fatigue', icon: Zap },
  { id: 'cfd', label: 'CFD / Thermal', icon: Flame },
  { id: 'design', label: 'Machine Design', icon: Settings2 },
  { id: 'validation', label: 'Physics vs ML', icon: BarChart3 },
];

export default function PhysicsPage() {
  const [activeTab, setActiveTab] = useState('stress');

  const snCurveData = useMemo(() => {
    return Array.from({ length: 30 }, (_, i) => {
      const cycles = Math.pow(10, 2 + i * 0.2);
      const stress = 800 / (1 + Math.log10(cycles) * 0.25) + (Math.random() - 0.5) * 20;
      return {
        cycles: parseFloat(cycles.toFixed(0)),
        logCycles: parseFloat((2 + i * 0.2).toFixed(2)),
        stress: parseFloat(stress.toFixed(1)),
        enduranceLimit: 250,
      };
    });
  }, []);

  const validationData = useMemo(() => {
    return Array.from({ length: 20 }, (_, i) => {
      const physicsRUL = 180 - i * 8 + (Math.random() - 0.5) * 10;
      const mlRUL = physicsRUL + (Math.random() - 0.5) * 20;
      return {
        engine: `E-${(i + 1).toString().padStart(2, '0')}`,
        physicsRUL: parseFloat(physicsRUL.toFixed(0)),
        mlRUL: parseFloat(mlRUL.toFixed(0)),
        deviation: parseFloat(Math.abs(physicsRUL - mlRUL).toFixed(1)),
      };
    });
  }, []);

  const plausibilityScore = useMemo(() => {
    const avgDev = validationData.reduce((s, d) => s + d.deviation, 0) / validationData.length;
    return Math.max(0, Math.min(100, 100 - avgDev * 0.8));
  }, [validationData]);

  const correlationData = useMemo(() => {
    return validationData.map(d => ({ x: d.physicsRUL, y: d.mlRUL, z: d.deviation }));
  }, [validationData]);

  /* CFD Data */
  const cfdTemperatureProfile = useMemo(() => {
    return Array.from({ length: 25 }, (_, i) => {
      const x = i / 24;
      return {
        position: parseFloat((x * 100).toFixed(0)),
        gasTemp: parseFloat((300 + 800 * Math.sin(x * Math.PI * 0.8) + (Math.random() - 0.5) * 30).toFixed(0)),
        metalTemp: parseFloat((280 + 600 * Math.sin(x * Math.PI * 0.75) + (Math.random() - 0.5) * 20).toFixed(0)),
        coolantTemp: parseFloat((200 + 150 * Math.sin(x * Math.PI * 0.6) + (Math.random() - 0.5) * 15).toFixed(0)),
      };
    });
  }, []);

  const pressureProfile = useMemo(() => {
    return Array.from({ length: 20 }, (_, i) => ({
      stage: `S${i + 1}`,
      totalPressure: parseFloat((14.7 * Math.pow(1.35, i * 0.5) + (Math.random() - 0.5) * 5).toFixed(1)),
      staticPressure: parseFloat((14.7 * Math.pow(1.30, i * 0.5) + (Math.random() - 0.5) * 4).toFixed(1)),
    }));
  }, []);

  const velocityField = useMemo(() => {
    return Array.from({ length: 15 }, (_, i) => ({
      radius: parseFloat(((i / 14) * 100).toFixed(0)),
      axial: parseFloat((250 + 80 * Math.sin(i * 0.5) + (Math.random() - 0.5) * 20).toFixed(0)),
      tangential: parseFloat((120 - 60 * (i / 14) + (Math.random() - 0.5) * 15).toFixed(0)),
      mach: parseFloat((0.3 + 0.5 * Math.sin(i * 0.4) + Math.random() * 0.1).toFixed(2)),
    }));
  }, []);

  /* Machine Design Data */
  const gearStressData = useMemo(() => {
    return [
      { component: 'Spur Gear', bending: 420, contact: 1180, allowBending: 520, allowContact: 1400 },
      { component: 'Helical Gear', bending: 380, contact: 1050, allowBending: 480, allowContact: 1300 },
      { component: 'Bevel Gear', bending: 350, contact: 980, allowBending: 450, allowContact: 1250 },
      { component: 'Planetary', bending: 460, contact: 1250, allowBending: 550, allowContact: 1500 },
    ];
  }, []);

  const bearingLifeData = useMemo(() => {
    return Array.from({ length: 20 }, (_, i) => {
      const load = 5000 + i * 1500;
      const l10 = Math.pow(50000 / load, 3.33) * 1000;
      return {
        load,
        l10: parseFloat(l10.toFixed(0)),
        l10a: parseFloat((l10 * 1.5).toFixed(0)),
      };
    });
  }, []);

  const shaftDeflection = useMemo(() => {
    return Array.from({ length: 30 }, (_, i) => {
      const x = i / 29;
      return {
        position: parseFloat((x * 500).toFixed(0)),
        deflection: parseFloat((0.15 * Math.sin(x * Math.PI) * (1 + 0.3 * Math.sin(x * Math.PI * 3)) + (Math.random() - 0.5) * 0.01).toFixed(4)),
        allowable: 0.20,
      };
    });
  }, []);

  return (
    <div className="space-y-4">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold gradient-text flex items-center gap-3">
            <FlaskConical size={24} className="text-purple-400" />
            Physics &amp; Engineering Lab
          </h1>
          <p className="text-slate-500 text-sm mt-0.5">FEA, CFD, fatigue, machine design &amp; physics-ML validation</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl glass-card">
          <div className={`w-2.5 h-2.5 rounded-full ${plausibilityScore > 80 ? 'bg-emerald-500' : plausibilityScore > 60 ? 'bg-amber-500' : 'bg-red-500'}`} />
          <span className="text-sm text-slate-300">Plausibility:</span>
          <span className="text-sm font-bold font-mono text-cyan-400">{plausibilityScore.toFixed(1)}%</span>
        </div>
      </motion.div>

      {/* Tab Bar */}
      <div className="flex gap-1 p-1 rounded-xl bg-white/[0.02] border border-white/[0.04] w-fit">
        {tabs.map(tab => {
          const Icon = tab.icon;
          return (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-medium transition-all ${
                activeTab === tab.id
                  ? 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/20'
                  : 'text-slate-500 hover:text-slate-300 hover:bg-white/[0.03]'
              }`}>
              <Icon size={12} /> {tab.label}
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'stress' && (
          <motion.div key="stress" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
            <div className="glass-card p-0 overflow-hidden" style={{ height: 450 }}>
              <Canvas camera={{ position: [0, 0, 6], fov: 50 }}>
                <PhysicsScene />
              </Canvas>
              <div className="absolute top-4 left-4 space-y-1">
                <span className="text-[10px] text-slate-600 uppercase tracking-wider block">FEA Stress Analysis</span>
                <span className="text-[10px] text-slate-500 block">Turbine blade Von Mises stress + crack propagation</span>
              </div>
            </div>
            <div className="grid grid-cols-4 gap-4 mt-4">
              {[
                { label: 'Max Von Mises', value: '847 MPa', color: '#ef4444', desc: 'Blade root' },
                { label: 'Safety Factor', value: '1.38', color: '#f59e0b', desc: 'Min factor' },
                { label: 'Creep Rate', value: '0.012%/kh', color: '#06b6d4', desc: 'At 1050°C' },
                { label: 'Fatigue Life', value: '12,400 cy', color: '#10b981', desc: 'To initiation' },
              ].map((s, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                  className="glass-card p-4 text-center">
                  <p className="text-[10px] text-slate-500 mb-1">{s.label}</p>
                  <p className="text-xl font-bold font-mono" style={{ color: s.color }}>{s.value}</p>
                  <p className="text-[9px] text-slate-600 mt-0.5">{s.desc}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {activeTab === 'fatigue' && (
          <motion.div key="fatigue" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className="space-y-4">
            <div className="glass-card p-5">
              <h3 className="text-sm font-semibold text-slate-300 mb-1">S-N Fatigue Curve (Wöhler Diagram)</h3>
              <p className="text-[10px] text-slate-600 mb-3">Stress amplitude vs cycles to failure — Inconel 718 at 650°C</p>
              <div className="h-[320px]">
                <ResponsiveContainer>
                  <LineChart data={snCurveData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                    <XAxis dataKey="logCycles" tick={{ fill: '#475569', fontSize: 10 }} label={{ value: 'Log₁₀ Cycles', position: 'bottom', fill: '#475569', fontSize: 10 }} />
                    <YAxis tick={{ fill: '#475569', fontSize: 10 }} label={{ value: 'Stress (MPa)', angle: -90, position: 'left', fill: '#475569', fontSize: 10 }} />
                    <Tooltip contentStyle={{ background: 'rgba(10,10,20,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', color: '#e2e8f0' }} />
                    <Legend wrapperStyle={{ fontSize: 10 }} />
                    <Line type="monotone" dataKey="stress" stroke="#8b5cf6" strokeWidth={2} dot={{ r: 2, fill: '#8b5cf6' }} name="S-N Data" />
                    <Line type="monotone" dataKey="enduranceLimit" stroke="#ef4444" strokeWidth={1} strokeDasharray="8 4" dot={false} name="Endurance Limit" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: 'Endurance Limit', value: '250 MPa', desc: 'At 10⁷ cycles', color: '#ef4444' },
                { label: 'Basquin Exponent', value: '-0.085', desc: 'σ = σ_f · (2N)^b', color: '#8b5cf6' },
                { label: 'Miner Damage', value: '0.73', desc: 'D < 1 → safe', color: '#f59e0b' },
              ].map((s, i) => (
                <div key={i} className="glass-card p-4 text-center">
                  <p className="text-[10px] text-slate-500 mb-1">{s.label}</p>
                  <p className="text-xl font-bold font-mono" style={{ color: s.color }}>{s.value}</p>
                  <p className="text-[9px] text-slate-600 mt-0.5">{s.desc}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* ─── CFD / THERMAL TAB ─── */}
        {activeTab === 'cfd' && (
          <motion.div key="cfd" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className="space-y-4">
            {/* CFD Stats */}
            <div className="grid grid-cols-5 gap-3">
              {[
                { label: 'Max Gas Temp', value: '1,450°C', color: '#ef4444', icon: <Flame size={14} /> },
                { label: 'Mass Flow Rate', value: '68.2 kg/s', color: '#06b6d4', icon: <Wind size={14} /> },
                { label: 'Pressure Ratio', value: '42.3:1', color: '#8b5cf6', icon: <Gauge size={14} /> },
                { label: 'Turbine Efficiency', value: '91.2%', color: '#10b981', icon: <Zap size={14} /> },
                { label: 'Cooling Eff.', value: '0.72', color: '#fbbf24', icon: <Thermometer size={14} /> },
              ].map((s, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                  className="glass-card p-3 text-center">
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <span style={{ color: s.color }}>{s.icon}</span>
                    <p className="text-[9px] text-slate-500">{s.label}</p>
                  </div>
                  <p className="text-lg font-bold font-mono" style={{ color: s.color }}>{s.value}</p>
                </motion.div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Temperature Profile */}
              <div className="glass-card p-5">
                <h3 className="text-sm font-semibold text-slate-300 mb-1 flex items-center gap-2">
                  <Flame size={14} className="text-orange-400" /> Temperature Distribution
                </h3>
                <p className="text-[10px] text-slate-600 mb-3">Gas path, metal, and coolant temperatures along engine axis</p>
                <div className="h-[280px]">
                  <ResponsiveContainer>
                    <AreaChart data={cfdTemperatureProfile}>
                      <defs>
                        <linearGradient id="gasGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#ef4444" stopOpacity={0.25} />
                          <stop offset="100%" stopColor="#ef4444" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="metalGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.2} />
                          <stop offset="100%" stopColor="#f59e0b" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                      <XAxis dataKey="position" tick={{ fill: '#475569', fontSize: 9 }} label={{ value: 'Axial Position %', position: 'bottom', fill: '#475569', fontSize: 9 }} />
                      <YAxis tick={{ fill: '#475569', fontSize: 9 }} label={{ value: '°C', angle: -90, position: 'left', fill: '#475569', fontSize: 9 }} />
                      <Tooltip contentStyle={{ background: 'rgba(10,10,20,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', color: '#e2e8f0', fontSize: 11 }} />
                      <Legend wrapperStyle={{ fontSize: 9 }} />
                      <Area type="monotone" dataKey="gasTemp" stroke="#ef4444" fill="url(#gasGrad)" strokeWidth={2} name="Gas Temp" />
                      <Area type="monotone" dataKey="metalTemp" stroke="#f59e0b" fill="url(#metalGrad)" strokeWidth={2} name="Metal Temp" />
                      <Area type="monotone" dataKey="coolantTemp" stroke="#06b6d4" fill="none" strokeWidth={1.5} strokeDasharray="4 4" name="Coolant" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Pressure Profile */}
              <div className="glass-card p-5">
                <h3 className="text-sm font-semibold text-slate-300 mb-1 flex items-center gap-2">
                  <Gauge size={14} className="text-purple-400" /> Compressor Pressure Rise
                </h3>
                <p className="text-[10px] text-slate-600 mb-3">Total &amp; static pressure through compressor stages</p>
                <div className="h-[280px]">
                  <ResponsiveContainer>
                    <LineChart data={pressureProfile}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                      <XAxis dataKey="stage" tick={{ fill: '#475569', fontSize: 9 }} />
                      <YAxis tick={{ fill: '#475569', fontSize: 9 }} label={{ value: 'psia', angle: -90, position: 'left', fill: '#475569', fontSize: 9 }} />
                      <Tooltip contentStyle={{ background: 'rgba(10,10,20,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', color: '#e2e8f0', fontSize: 11 }} />
                      <Legend wrapperStyle={{ fontSize: 9 }} />
                      <Line type="monotone" dataKey="totalPressure" stroke="#8b5cf6" strokeWidth={2} dot={{ r: 2 }} name="Total P" />
                      <Line type="monotone" dataKey="staticPressure" stroke="#06b6d4" strokeWidth={2} dot={{ r: 2 }} name="Static P" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Velocity Field */}
            <div className="glass-card p-5">
              <h3 className="text-sm font-semibold text-slate-300 mb-1 flex items-center gap-2">
                <Wind size={14} className="text-cyan-400" /> Velocity Field — Radial Distribution
              </h3>
              <p className="text-[10px] text-slate-600 mb-3">Axial, tangential velocity &amp; local Mach number</p>
              <div className="h-[260px]">
                <ResponsiveContainer>
                  <LineChart data={velocityField}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                    <XAxis dataKey="radius" tick={{ fill: '#475569', fontSize: 9 }} label={{ value: 'Radius %', position: 'bottom', fill: '#475569', fontSize: 9 }} />
                    <YAxis tick={{ fill: '#475569', fontSize: 9 }} />
                    <Tooltip contentStyle={{ background: 'rgba(10,10,20,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', color: '#e2e8f0', fontSize: 11 }} />
                    <Legend wrapperStyle={{ fontSize: 9 }} />
                    <Line type="monotone" dataKey="axial" stroke="#06b6d4" strokeWidth={2} dot={false} name="Axial (m/s)" />
                    <Line type="monotone" dataKey="tangential" stroke="#f97316" strokeWidth={2} dot={false} name="Tangential (m/s)" />
                    <Line type="monotone" dataKey="mach" stroke="#a78bfa" strokeWidth={1.5} strokeDasharray="4 4" dot={false} name="Mach Number" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Thermal Boundary Conditions */}
            <div className="glass-card p-5">
              <h3 className="text-sm font-semibold text-slate-200 mb-3">Thermal Boundary Conditions</h3>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: 'Inlet Total Temp', value: '288 K', desc: 'ISA sea level', color: '#06b6d4' },
                  { label: 'Combustor Exit', value: '1,723 K', desc: 'Pattern factor 0.15', color: '#ef4444' },
                  { label: 'HPT Inlet', value: '1,650 K', desc: 'After mixing', color: '#f59e0b' },
                  { label: 'Film Cooling η', value: '0.72', desc: 'Avg effectiveness', color: '#10b981' },
                  { label: 'TBC Thickness', value: '0.3 mm', desc: 'YSZ coating', color: '#8b5cf6' },
                  { label: 'Heat Transfer h', value: '1,250 W/m²K', desc: 'Gas-side HTC', color: '#f472b6' },
                ].map((item, i) => (
                  <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                    className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                    <p className="text-[9px] text-slate-500">{item.label}</p>
                    <p className="text-base font-bold font-mono" style={{ color: item.color }}>{item.value}</p>
                    <p className="text-[8px] text-slate-600">{item.desc}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* ─── MACHINE DESIGN TAB ─── */}
        {activeTab === 'design' && (
          <motion.div key="design" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Gear Stress Analysis */}
              <div className="glass-card p-5">
                <h3 className="text-sm font-semibold text-slate-300 mb-1 flex items-center gap-2">
                  <Settings2 size={14} className="text-amber-400" /> Gear Stress Analysis
                </h3>
                <p className="text-[10px] text-slate-600 mb-3">Bending &amp; contact stress vs allowable (AGMA)</p>
                <div className="space-y-3">
                  {gearStressData.map((g, i) => (
                    <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}
                      className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[11px] font-semibold text-slate-200">{g.component}</span>
                        <span className="text-[9px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400">
                          SF={Math.min(g.allowBending / g.bending, g.allowContact / g.contact).toFixed(2)}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <p className="text-[8px] text-slate-500">Bending: {g.bending}/{g.allowBending} MPa</p>
                          <div className="h-1.5 rounded-full bg-white/[0.03] overflow-hidden mt-0.5">
                            <div className="h-full rounded-full" style={{
                              width: `${(g.bending / g.allowBending) * 100}%`,
                              background: g.bending / g.allowBending > 0.85 ? '#ef4444' : g.bending / g.allowBending > 0.7 ? '#f59e0b' : '#10b981'
                            }} />
                          </div>
                        </div>
                        <div>
                          <p className="text-[8px] text-slate-500">Contact: {g.contact}/{g.allowContact} MPa</p>
                          <div className="h-1.5 rounded-full bg-white/[0.03] overflow-hidden mt-0.5">
                            <div className="h-full rounded-full" style={{
                              width: `${(g.contact / g.allowContact) * 100}%`,
                              background: g.contact / g.allowContact > 0.85 ? '#ef4444' : g.contact / g.allowContact > 0.7 ? '#f59e0b' : '#10b981'
                            }} />
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Bearing Life (L10) */}
              <div className="glass-card p-5">
                <h3 className="text-sm font-semibold text-slate-300 mb-1 flex items-center gap-2">
                  <Box size={14} className="text-cyan-400" /> Bearing Life Analysis (L10)
                </h3>
                <p className="text-[10px] text-slate-600 mb-3">Load vs bearing life — ISO 281 calculation</p>
                <div className="h-[280px]">
                  <ResponsiveContainer>
                    <LineChart data={bearingLifeData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                      <XAxis dataKey="load" tick={{ fill: '#475569', fontSize: 9 }} label={{ value: 'Load (N)', position: 'bottom', fill: '#475569', fontSize: 9 }} />
                      <YAxis tick={{ fill: '#475569', fontSize: 9 }} label={{ value: 'Life (hrs)', angle: -90, position: 'left', fill: '#475569', fontSize: 9 }} />
                      <Tooltip contentStyle={{ background: 'rgba(10,10,20,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', color: '#e2e8f0', fontSize: 11 }} />
                      <Legend wrapperStyle={{ fontSize: 9 }} />
                      <Line type="monotone" dataKey="l10" stroke="#06b6d4" strokeWidth={2} dot={false} name="L10 Life" />
                      <Line type="monotone" dataKey="l10a" stroke="#10b981" strokeWidth={1.5} strokeDasharray="4 4" dot={false} name="L10a (adjusted)" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Shaft Deflection */}
            <div className="glass-card p-5">
              <h3 className="text-sm font-semibold text-slate-300 mb-1 flex items-center gap-2">
                <Waves size={14} className="text-purple-400" /> Shaft Deflection Analysis
              </h3>
              <p className="text-[10px] text-slate-600 mb-3">Lateral deflection along shaft length with allowable limit</p>
              <div className="h-[250px]">
                <ResponsiveContainer>
                  <LineChart data={shaftDeflection}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                    <XAxis dataKey="position" tick={{ fill: '#475569', fontSize: 9 }} label={{ value: 'Position (mm)', position: 'bottom', fill: '#475569', fontSize: 9 }} />
                    <YAxis tick={{ fill: '#475569', fontSize: 9 }} label={{ value: 'Deflection (mm)', angle: -90, position: 'left', fill: '#475569', fontSize: 9 }} />
                    <Tooltip contentStyle={{ background: 'rgba(10,10,20,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', color: '#e2e8f0', fontSize: 11 }} />
                    <Legend wrapperStyle={{ fontSize: 9 }} />
                    <Line type="monotone" dataKey="deflection" stroke="#a78bfa" strokeWidth={2} dot={false} name="Deflection" />
                    <Line type="monotone" dataKey="allowable" stroke="#ef4444" strokeWidth={1} strokeDasharray="6 4" dot={false} name="Allowable" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Design Summary Cards */}
            <div className="grid grid-cols-4 gap-3">
              {[
                { label: 'Critical Speed', value: '18,450 RPM', desc: '1st mode — margin 22%', color: '#8b5cf6' },
                { label: 'Torsional Stress', value: '245 MPa', desc: 'At max torque 12kNm', color: '#f59e0b' },
                { label: 'Spline Wear Rate', value: '0.008 mm/kh', desc: 'Within spec < 0.015', color: '#10b981' },
                { label: 'Coupling Misalign', value: '0.05 mm', desc: 'Angular 0.02° OK', color: '#06b6d4' },
              ].map((s, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                  className="glass-card p-4 text-center">
                  <p className="text-[10px] text-slate-500 mb-1">{s.label}</p>
                  <p className="text-lg font-bold font-mono" style={{ color: s.color }}>{s.value}</p>
                  <p className="text-[9px] text-slate-600 mt-0.5">{s.desc}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {activeTab === 'validation' && (
          <motion.div key="validation" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="glass-card p-5">
                <h3 className="text-sm font-semibold text-slate-300 mb-1">Physics vs ML RUL</h3>
                <p className="text-[10px] text-slate-600 mb-3">Side-by-side comparison per engine</p>
                <div className="h-[300px]">
                  <ResponsiveContainer>
                    <LineChart data={validationData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                      <XAxis dataKey="engine" tick={{ fill: '#475569', fontSize: 9 }} />
                      <YAxis tick={{ fill: '#475569', fontSize: 10 }} />
                      <Tooltip contentStyle={{ background: 'rgba(10,10,20,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', color: '#e2e8f0' }} />
                      <Legend wrapperStyle={{ fontSize: 10 }} />
                      <Line type="monotone" dataKey="physicsRUL" stroke="#8b5cf6" strokeWidth={2} name="Physics" dot={{ r: 3, fill: '#8b5cf6' }} />
                      <Line type="monotone" dataKey="mlRUL" stroke="#06b6d4" strokeWidth={2} name="ML" dot={{ r: 3, fill: '#06b6d4' }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="glass-card p-5">
                <h3 className="text-sm font-semibold text-slate-300 mb-1">Physics–ML Correlation</h3>
                <p className="text-[10px] text-slate-600 mb-3">Perfect prediction = diagonal line</p>
                <div className="h-[300px]">
                  <ResponsiveContainer>
                    <ScatterChart>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                      <XAxis type="number" dataKey="x" name="Physics RUL" tick={{ fill: '#475569', fontSize: 10 }} />
                      <YAxis type="number" dataKey="y" name="ML RUL" tick={{ fill: '#475569', fontSize: 10 }} />
                      <ZAxis type="number" dataKey="z" range={[40, 200]} />
                      <Tooltip contentStyle={{ background: 'rgba(10,10,20,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', color: '#e2e8f0' }}
                        formatter={((val: unknown, name: unknown) => {
                          const v = typeof val === 'number' ? val.toFixed(1) : '0';
                          const label = name === 'x' ? 'Physics' : name === 'y' ? 'ML' : 'Dev';
                          return [v, label];
                        }) as never} />
                      <Scatter data={correlationData} fill="#06b6d4" fillOpacity={0.7} />
                    </ScatterChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="glass-card p-5">
              <h3 className="text-sm font-semibold text-slate-300 mb-3">Physical Plausibility Checks</h3>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { check: 'RUL monotonically decreasing', passed: true, desc: 'No sudden jumps detected' },
                  { check: 'Thermodynamic consistency', passed: true, desc: 'Temperature predictions within bounds' },
                  { check: 'Stress below yield strength', passed: true, desc: 'All predictions < σ_y = 1034 MPa' },
                  { check: 'Fatigue damage D < 1', passed: true, desc: 'Miner sum = 0.73' },
                  { check: 'Creep-fatigue interaction', passed: false, desc: 'Some cycles exceed hold-time limit' },
                  { check: 'Conservation of energy', passed: true, desc: 'Energy balance within 2% tolerance' },
                ].map((item, i) => (
                  <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}
                    className={`flex items-start gap-3 p-3 rounded-xl border ${
                      item.passed ? 'bg-emerald-500/[0.03] border-emerald-500/10' : 'bg-red-500/[0.03] border-red-500/10'
                    }`}>
                    {item.passed ? <CheckCircle2 size={16} className="text-emerald-400 mt-0.5 flex-shrink-0" /> : <AlertTriangle size={16} className="text-red-400 mt-0.5 flex-shrink-0" />}
                    <div>
                      <p className="text-xs font-medium text-slate-200">{item.check}</p>
                      <p className="text-[10px] text-slate-500 mt-0.5">{item.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
