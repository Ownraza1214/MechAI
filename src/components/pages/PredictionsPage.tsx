'use client';

import React, { useMemo, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore, type MLAlgorithm } from '@/store/useStore';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  BarChart, Bar, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ScatterChart, Scatter, ZAxis, LineChart, Line as RLine,
} from 'recharts';
import {
  AlertTriangle, TrendingDown, Clock, Shield, Wrench, CheckCircle2, Brain,
  Target, BarChart3, Layers, Info, Zap, Eye, ArrowRight,
} from 'lucide-react';
import * as THREE from 'three';

/* ── 3D RUL Gauge ─────────────────────────────── */
function RULGauge3D({ rul, maxRul, label, position }: { rul: number; maxRul: number; label: string; position: [number, number, number] }) {
  const ref = useRef<THREE.Mesh>(null!);
  const ratio = rul / maxRul;
  const color = ratio > 0.6 ? '#10b981' : ratio > 0.3 ? '#f59e0b' : '#ef4444';
  useFrame((_, d) => { if (ref.current) ref.current.rotation.y += d * 0.35; });
  return (
    <group position={position}>
      <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1.2, 0.05, 16, 64]} /><meshStandardMaterial color="#333" transparent opacity={0.3} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1.2, 0.08, 16, 64, Math.PI * 2 * ratio]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.6} /></mesh>
      <mesh ref={ref}><icosahedronGeometry args={[0.45, 2]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.3} wireframe transparent opacity={0.5} /></mesh>
      <mesh><sphereGeometry args={[0.3, 32, 32]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.8} transparent opacity={0.25} /></mesh>
      <Text position={[0, -1.7, 0]} fontSize={0.32} color={color} font={undefined} anchorX="center" anchorY="middle" fontWeight={700}>{`${rul} cycles`}</Text>
      <Text position={[0, -2.1, 0]} fontSize={0.14} color="#888" font={undefined} anchorX="center" anchorY="middle">{label}</Text>
    </group>
  );
}

function PredictionScene() {
  return (
    <>
      <ambientLight intensity={0.3} />
      <pointLight position={[5, 5, 5]} intensity={1} color="#06b6d4" />
      <pointLight position={[-5, 3, -3]} intensity={0.5} color="#8b5cf6" />
      <RULGauge3D rul={87} maxRul={200} label="ENG-001 (Warning)" position={[-3.5, 0.5, 0]} />
      <RULGauge3D rul={156} maxRul={200} label="ENG-002 (Healthy)" position={[0, 0.5, 0]} />
      <RULGauge3D rul={32} maxRul={200} label="ENG-003 (Critical)" position={[3.5, 0.5, 0]} />
      <OrbitControls enableZoom autoRotate autoRotateSpeed={0.4} />
      <fog attach="fog" args={['#06060a', 8, 25]} />
    </>
  );
}

/* ── Algorithm color map ──────────────────────── */
const algoColors: Record<MLAlgorithm, string> = {
  'lstm': '#06b6d4', 'transformer': '#8b5cf6', 'random-forest': '#10b981',
  'xgboost': '#f59e0b', 'svr': '#ef4444', 'gru': '#3b82f6', 'cnn-lstm': '#ec4899',
};

/* ── Metric badge component ───────────────────── */
function MetricBadge({ label, value, unit, color, good }: { label: string; value: string | number; unit?: string; color: string; good?: boolean }) {
  return (
    <div className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.04] text-center">
      <p className="text-[10px] text-zinc-500 uppercase tracking-wider mb-1">{label}</p>
      <p className="text-lg font-bold font-mono" style={{ color }}>{value}{unit && <span className="text-xs text-zinc-500 ml-0.5">{unit}</span>}</p>
      {good !== undefined && (
        <div className={`mt-1 text-[9px] px-2 py-0.5 rounded-full inline-block ${good ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}`}>
          {good ? '✓ Good' : '⚠ Fair'}
        </div>
      )}
    </div>
  );
}

export default function PredictionsPage() {
  const { predictions, engines, mlResults, selectedAlgorithm } = useStore();
  const [selectedPredEngine, setSelectedPredEngine] = useState('eng-001');
  const [explainTab, setExplainTab] = useState<'shap' | 'lime' | 'attention'>('shap');

  /* Best model from trained results */
  const bestModel = useMemo(() => {
    const trained = mlResults.filter(m => m.status === 'complete');
    if (!trained.length) return null;
    return trained.reduce((a, b) => a.r2 > b.r2 ? a : b);
  }, [mlResults]);

  /* Current selected model metrics */
  const currentModel = mlResults.find(m => m.algorithm === selectedAlgorithm);

  /* Algorithm comparison data for charts */
  const algoCompareData = useMemo(() =>
    mlResults.filter(m => m.status === 'complete').map(m => ({
      name: m.name.length > 12 ? m.name.substring(0, 12) + '…' : m.name,
      algorithm: m.algorithm,
      r2: parseFloat(m.r2.toFixed(4)),
      mae: parseFloat(m.mae.toFixed(2)),
      rmse: parseFloat(m.rmse.toFixed(2)),
      mape: parseFloat(m.mape.toFixed(2)),
    })), [mlResults]);

  /* Feature importance per engine (SHAP-style) */
  const shapData = useMemo(() => {
    const pred = predictions.find(p => p.engineId === selectedPredEngine);
    if (!pred) return [];
    return pred.featureImportance.map(fi => ({
      sensor: fi.sensor,
      importance: parseFloat((fi.importance * 100).toFixed(1)),
      shapValue: parseFloat(((fi.importance - 0.15) * 40).toFixed(2)),
      direction: fi.importance > 0.15 ? 'positive' : 'negative',
    })).sort((a, b) => b.importance - a.importance);
  }, [predictions, selectedPredEngine]);

  /* LIME-style local explanation */
  const limeData = useMemo(() => {
    return [
      { feature: 'HPC Outlet Temp', contribution: 12.4, direction: 'negative' },
      { feature: 'Core Speed', contribution: 8.7, direction: 'negative' },
      { feature: 'Bypass Ratio', contribution: -6.2, direction: 'positive' },
      { feature: 'HPT Coolant', contribution: 5.1, direction: 'negative' },
      { feature: 'Fuel Flow Ratio', contribution: -3.8, direction: 'positive' },
      { feature: 'Fan Speed', contribution: 2.9, direction: 'negative' },
      { feature: 'LPT Press Ratio', contribution: -1.5, direction: 'positive' },
      { feature: 'Static Press', contribution: 1.2, direction: 'negative' },
    ];
  }, []);

  /* Attention weights heatmap data */
  const attentionData = useMemo(() => {
    const sensors = ['T_HPC', 'N_Core', 'BPR', 'HPT_Cool', 'FF_Ratio', 'N_Fan'];
    return sensors.map(s => {
      const row: Record<string, string | number> = { sensor: s };
      sensors.forEach(s2 => { row[s2] = parseFloat((Math.random() * 0.8 + (s === s2 ? 0.2 : 0)).toFixed(2)); });
      return row;
    });
  }, []);

  /* RUL trend data with multi-model predictions */
  const rulTrendData = useMemo(() =>
    Array.from({ length: 30 }, (_, i) => {
      const base = 120 - i * 2.8;
      return {
        cycle: i * 10,
        predicted: parseFloat(Math.max(0, base + Math.sin(i * 0.4) * 3).toFixed(1)),
        upper: parseFloat(Math.max(0, base + 12 + Math.sin(i * 0.4) * 2).toFixed(1)),
        lower: parseFloat(Math.max(0, base - 12 + Math.sin(i * 0.4) * 4).toFixed(1)),
        actual: i < 20 ? parseFloat(Math.max(0, base + (Math.random() - 0.5) * 8).toFixed(1)) : undefined,
        lstm: parseFloat(Math.max(0, base + 2 + Math.sin(i * 0.35) * 2).toFixed(1)),
        transformer: parseFloat(Math.max(0, base - 1 + Math.sin(i * 0.45) * 2.5).toFixed(1)),
      };
    }), []);

  /* Prediction residuals scatter data */
  const residualData = useMemo(() =>
    Array.from({ length: 40 }, (_, i) => ({
      predicted: 20 + i * 4 + (Math.random() - 0.5) * 10,
      residual: (Math.random() - 0.5) * 20,
      engine: ['eng-001', 'eng-002', 'eng-003', 'eng-004'][i % 4],
    })), []);

  /* Radar data for model quality */
  const modelRadarData = useMemo(() => {
    if (!currentModel || currentModel.status !== 'complete') {
      return [
        { metric: 'Accuracy (R²)', value: 0 }, { metric: 'Precision (MAE)', value: 0 },
        { metric: 'Stability (RMSE)', value: 0 }, { metric: 'Reliability (MAPE)', value: 0 },
        { metric: 'Speed', value: 0 }, { metric: 'Generalization', value: 0 },
      ];
    }
    return [
      { metric: 'Accuracy (R²)', value: currentModel.r2 * 100 },
      { metric: 'Precision (MAE)', value: Math.max(0, 100 - currentModel.mae * 2) },
      { metric: 'Stability (RMSE)', value: Math.max(0, 100 - currentModel.rmse * 1.5) },
      { metric: 'Reliability (MAPE)', value: Math.max(0, 100 - currentModel.mape * 5) },
      { metric: 'Speed', value: Math.max(0, 100 - currentModel.trainingTime * 0.8) },
      { metric: 'Generalization', value: currentModel.r2 * 95 + Math.random() * 5 },
    ];
  }, [currentModel]);

  const maintenanceSchedule = [
    { engine: 'ENG-001', action: 'HPT Blade Inspection', priority: 'high', dueIn: 87, cost: '$45,000' },
    { engine: 'ENG-003', action: 'Combustor Overhaul', priority: 'critical', dueIn: 32, cost: '$120,000' },
    { engine: 'ENG-001', action: 'Bearing Replacement', priority: 'medium', dueIn: 150, cost: '$18,000' },
    { engine: 'ENG-002', action: 'Compressor Wash', priority: 'low', dueIn: 200, cost: '$5,000' },
  ];

  const tooltipStyle = { background: 'rgba(10,10,20,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#e4e4e7' } as const;

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold gradient-text">RUL Predictions & Explainability</h1>
          <p className="text-zinc-500 text-sm mt-0.5">Model performance, SHAP/LIME explanations & confidence intervals</p>
        </div>
        {bestModel && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
            <Brain size={14} className="text-emerald-400" />
            <span className="text-xs text-emerald-400">Best: <span className="font-semibold">{bestModel.name}</span> (R²={bestModel.r2.toFixed(4)})</span>
          </div>
        )}
      </motion.div>

      {/* Model Performance Metrics Cards */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
        className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
        <MetricBadge label="R² Score" value={currentModel?.status === 'complete' ? currentModel.r2.toFixed(4) : '—'} color="#06b6d4" good={currentModel?.r2 ? currentModel.r2 > 0.9 : undefined} />
        <MetricBadge label="MAE" value={currentModel?.status === 'complete' ? currentModel.mae.toFixed(2) : '—'} unit="cycles" color="#3b82f6" good={currentModel?.mae ? currentModel.mae < 12 : undefined} />
        <MetricBadge label="RMSE" value={currentModel?.status === 'complete' ? currentModel.rmse.toFixed(2) : '—'} unit="cycles" color="#8b5cf6" good={currentModel?.rmse ? currentModel.rmse < 18 : undefined} />
        <MetricBadge label="MAPE" value={currentModel?.status === 'complete' ? currentModel.mape.toFixed(2) : '—'} unit="%" color="#f59e0b" good={currentModel?.mape ? currentModel.mape < 10 : undefined} />
        <MetricBadge label="Training Time" value={currentModel?.status === 'complete' ? currentModel.trainingTime.toFixed(1) : '—'} unit="s" color="#10b981" />
        <MetricBadge label="Algorithms Trained" value={mlResults.filter(m => m.status === 'complete').length} unit={`/${mlResults.length}`} color="#ec4899" />
      </motion.div>

      {/* 3D RUL Gauges + Algorithm Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="lg:col-span-2 glass-card p-0 overflow-hidden" style={{ height: 320 }}>
          <Canvas camera={{ position: [0, 0, 9], fov: 50 }}>
            <PredictionScene />
          </Canvas>
          <div className="absolute top-3 left-3 px-2 py-1 rounded-lg bg-black/40">
            <span className="text-[10px] text-zinc-400 uppercase tracking-wider">3D RUL Gauges — Fleet Overview</span>
          </div>
        </motion.div>

        {/* Model Quality Radar */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }}
          className="glass-card p-4">
          <div className="flex items-center gap-2 mb-2">
            <Target size={14} className="text-cyan-400" />
            <h3 className="text-sm font-semibold text-zinc-300">Model Quality Radar</h3>
          </div>
          <p className="text-[10px] text-zinc-500 mb-2">Current: <span className="text-cyan-400 font-medium">{currentModel?.name || selectedAlgorithm}</span></p>
          <div className="h-[230px]">
            <ResponsiveContainer>
              <RadarChart data={modelRadarData}>
                <PolarGrid stroke="rgba(255,255,255,0.06)" />
                <PolarAngleAxis dataKey="metric" tick={{ fill: '#71717a', fontSize: 9 }} />
                <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                <Radar dataKey="value" stroke="#06b6d4" fill="#06b6d4" fillOpacity={0.15} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Algorithm Comparison Bar Charts */}
      {algoCompareData.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="glass-card p-5">
          <div className="flex items-center gap-2 mb-1">
            <BarChart3 size={14} className="text-violet-400" />
            <h3 className="text-sm font-semibold text-zinc-300">Algorithm Performance Comparison</h3>
          </div>
          <p className="text-[10px] text-zinc-500 mb-4">Side-by-side metrics for all trained algorithms</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* R² Comparison */}
            <div>
              <p className="text-[10px] text-zinc-400 mb-2 font-medium">R² Score (higher is better)</p>
              <div className="h-[180px]">
                <ResponsiveContainer>
                  <BarChart data={algoCompareData} barCategoryGap="20%">
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                    <XAxis dataKey="name" tick={{ fill: '#71717a', fontSize: 9 }} />
                    <YAxis domain={[0.7, 1]} tick={{ fill: '#52525b', fontSize: 9 }} />
                    <Tooltip contentStyle={tooltipStyle} formatter={(v: any) => [v, 'R²']} />
                    <Bar dataKey="r2" radius={[4, 4, 0, 0]}>
                      {algoCompareData.map((d, i) => <Cell key={i} fill={algoColors[d.algorithm as MLAlgorithm] || '#666'} fillOpacity={0.8} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            {/* MAPE Comparison */}
            <div>
              <p className="text-[10px] text-zinc-400 mb-2 font-medium">MAPE % (lower is better)</p>
              <div className="h-[180px]">
                <ResponsiveContainer>
                  <BarChart data={algoCompareData} barCategoryGap="20%">
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                    <XAxis dataKey="name" tick={{ fill: '#71717a', fontSize: 9 }} />
                    <YAxis tick={{ fill: '#52525b', fontSize: 9 }} />
                    <Tooltip contentStyle={tooltipStyle} formatter={(v: any) => [`${v}%`, 'MAPE']} />
                    <Bar dataKey="mape" radius={[4, 4, 0, 0]}>
                      {algoCompareData.map((d, i) => <Cell key={i} fill={algoColors[d.algorithm as MLAlgorithm] || '#666'} fillOpacity={0.8} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Explainability Section – SHAP / LIME / Attention */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
        className="glass-card p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Eye size={14} className="text-amber-400" />
            <div>
              <h3 className="text-sm font-semibold text-zinc-300">Model Explainability</h3>
              <p className="text-[10px] text-zinc-500">Understand why the model makes its predictions</p>
            </div>
          </div>
          {/* Engine selector */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-zinc-500">Engine:</span>
            {engines.map(e => (
              <button key={e.id} onClick={() => setSelectedPredEngine(e.id)}
                className={`text-[10px] px-2 py-1 rounded-lg border transition-all ${selectedPredEngine === e.id ? 'bg-cyan-500/15 border-cyan-500/30 text-cyan-400' : 'border-white/[0.06] text-zinc-500 hover:text-zinc-300'}`}>
                {e.name.split('-')[1]}
              </button>
            ))}
          </div>
        </div>
        {/* Tabs */}
        <div className="flex gap-1 mb-4">
          {([['shap', 'SHAP Values', Layers], ['lime', 'LIME Explanation', Info], ['attention', 'Attention Weights', Zap]] as const).map(([key, label, Icon]) => (
            <button key={key} onClick={() => setExplainTab(key)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-all ${explainTab === key ? 'bg-amber-500/15 text-amber-400 border border-amber-500/25' : 'text-zinc-500 hover:text-zinc-300 border border-transparent'}`}>
              <Icon size={12} /> {label}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {explainTab === 'shap' && (
            <motion.div key="shap" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* SHAP Bar chart */}
                <div>
                  <p className="text-[10px] text-zinc-400 mb-2 font-medium">SHAP Feature Importance (Global)</p>
                  <div className="h-[260px]">
                    <ResponsiveContainer>
                      <BarChart data={shapData} layout="vertical" margin={{ left: 90 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" horizontal={false} />
                        <XAxis type="number" tick={{ fill: '#52525b', fontSize: 10 }} unit="%" />
                        <YAxis type="category" dataKey="sensor" tick={{ fill: '#a1a1aa', fontSize: 10 }} width={85} />
                        <Tooltip contentStyle={tooltipStyle} />
                        <Bar dataKey="importance" radius={[0, 4, 4, 0]}>
                          {shapData.map((d, i) => (
                            <Cell key={i} fill={d.direction === 'positive' ? '#ef4444' : '#10b981'} fillOpacity={1 - i * 0.07} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                {/* SHAP waterfall-style */}
                <div>
                  <p className="text-[10px] text-zinc-400 mb-2 font-medium">SHAP Value Direction (Pushes RUL ↑/↓)</p>
                  <div className="space-y-2">
                    {shapData.map((d, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <span className="text-[10px] text-zinc-400 w-24 truncate text-right">{d.sensor}</span>
                        <div className="flex-1 h-5 rounded bg-white/[0.02] relative overflow-hidden">
                          <motion.div
                            className="absolute top-0 h-full rounded"
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.abs(d.shapValue) * 3}%` }}
                            transition={{ duration: 0.6, delay: i * 0.05 }}
                            style={{
                              background: d.shapValue > 0 ? '#ef4444' : '#10b981',
                              left: d.shapValue > 0 ? '50%' : undefined,
                              right: d.shapValue <= 0 ? '50%' : undefined,
                            }}
                          />
                          <div className="absolute top-0 left-1/2 h-full w-px bg-white/10" />
                        </div>
                        <span className={`text-[10px] font-mono w-10 ${d.shapValue > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                          {d.shapValue > 0 ? '+' : ''}{d.shapValue}
                        </span>
                      </div>
                    ))}
                    <div className="flex items-center gap-3 mt-2 text-[9px] text-zinc-500">
                      <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-400" /> Reduces RUL</span>
                      <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-400" /> Increases RUL</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
          {explainTab === 'lime' && (
            <motion.div key="lime" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <p className="text-[10px] text-zinc-400 mb-3 font-medium">LIME Local Interpretation — Feature Contributions to Current Prediction</p>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="h-[280px]">
                  <ResponsiveContainer>
                    <BarChart data={limeData} layout="vertical" margin={{ left: 90 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" horizontal={false} />
                      <XAxis type="number" tick={{ fill: '#52525b', fontSize: 10 }} />
                      <YAxis type="category" dataKey="feature" tick={{ fill: '#a1a1aa', fontSize: 10 }} width={85} />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Bar dataKey="contribution" radius={[0, 4, 4, 0]}>
                        {limeData.map((d, i) => (
                          <Cell key={i} fill={d.contribution > 0 ? '#ef4444' : '#10b981'} fillOpacity={0.75} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                  <h4 className="text-xs font-semibold text-zinc-300 mb-3">LIME Interpretation</h4>
                  <div className="space-y-2 text-[11px] text-zinc-400 leading-relaxed">
                    <p><span className="text-red-400 font-medium">HPC Outlet Temperature</span> is the strongest driver reducing RUL by ~12.4 cycles. This indicates thermal degradation in the high-pressure section.</p>
                    <p><span className="text-red-400 font-medium">Core Speed</span> contributes -8.7 cycles, suggesting rotational stress accumulation beyond normal operating envelope.</p>
                    <p><span className="text-emerald-400 font-medium">Bypass Ratio</span> positively contributes +6.2 cycles, indicating healthy airflow distribution in the fan section.</p>
                    <p className="text-zinc-500 italic pt-1">Local fidelity score: 0.94 — high confidence in this local approximation.</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
          {explainTab === 'attention' && (
            <motion.div key="attention" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <p className="text-[10px] text-zinc-400 mb-3 font-medium">Transformer Self-Attention Weights — Sensor-to-Sensor Relationships</p>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Attention heatmap */}
                <div className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                  <div className="grid gap-0.5" style={{ gridTemplateColumns: `80px repeat(6, 1fr)` }}>
                    <div />
                    {['T_HPC', 'N_Core', 'BPR', 'HPT_C', 'FF_R', 'N_Fan'].map(h => (
                      <div key={h} className="text-[8px] text-zinc-500 text-center py-1 -rotate-45 origin-bottom-left translate-x-3">{h}</div>
                    ))}
                    {attentionData.map((row, ri) => (
                      <React.Fragment key={ri}>
                        <div className="text-[9px] text-zinc-400 flex items-center">{row.sensor as string}</div>
                        {['T_HPC', 'N_Core', 'BPR', 'HPT_Cool', 'FF_Ratio', 'N_Fan'].map((col, ci) => {
                          const v = row[col] as number;
                          return (
                            <div key={ci} className="aspect-square rounded-sm flex items-center justify-center text-[8px] font-mono"
                              style={{ background: `rgba(6,182,212,${v})`, color: v > 0.5 ? '#fff' : '#888' }}>
                              {v.toFixed(2)}
                            </div>
                          );
                        })}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
                {/* Residuals plot */}
                <div>
                  <p className="text-[10px] text-zinc-400 mb-2 font-medium">Prediction Residuals (Actual - Predicted)</p>
                  <div className="h-[250px]">
                    <ResponsiveContainer>
                      <ScatterChart margin={{ left: 10 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                        <XAxis dataKey="predicted" name="Predicted RUL" tick={{ fill: '#52525b', fontSize: 10 }} />
                        <YAxis dataKey="residual" name="Residual" tick={{ fill: '#52525b', fontSize: 10 }} />
                        <ZAxis range={[30, 30]} />
                        <Tooltip contentStyle={tooltipStyle} />
                        <Scatter data={residualData} fill="#8b5cf6" fillOpacity={0.6} />
                        {/* Zero line handled by CSS */}
                      </ScatterChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Fleet RUL Summary + RUL Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}
          className="glass-card p-5">
          <h3 className="text-sm font-semibold text-zinc-300 mb-3 flex items-center gap-2">
            <Zap size={14} className="text-cyan-400" /> Fleet RUL Summary
          </h3>
          <div className="space-y-3">
            {predictions.map((pred, i) => {
              const engine = engines.find(e => e.id === pred.engineId);
              const ratio = pred.predictedRUL / 200;
              const color = ratio > 0.6 ? '#10b981' : ratio > 0.3 ? '#f59e0b' : '#ef4444';
              return (
                <motion.div key={pred.engineId} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.35 + i * 0.08 }}
                  className={`p-3 rounded-xl border cursor-pointer transition-all ${selectedPredEngine === pred.engineId ? 'bg-cyan-500/5 border-cyan-500/20' : 'bg-white/[0.02] border-white/[0.04] hover:border-white/[0.08]'}`}
                  onClick={() => setSelectedPredEngine(pred.engineId)}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ background: color }} />
                      <span className="text-sm font-semibold text-zinc-200">{engine?.name || pred.engineId}</span>
                    </div>
                    <span className="text-sm font-bold font-mono" style={{ color }}>{pred.predictedRUL} cycles</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/[0.03] overflow-hidden mb-1.5">
                    <motion.div className="h-full rounded-full" initial={{ width: 0 }} animate={{ width: `${ratio * 100}%` }}
                      transition={{ duration: 1, delay: i * 0.15 }} style={{ background: color }} />
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-zinc-500">
                    <span>Confidence: {(pred.confidence * 100).toFixed(0)}%</span>
                    <span>Range: {pred.lowerBound}–{pred.upperBound} cycles</span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* RUL Trend with multi-model lines */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.35 }}
          className="glass-card p-5">
          <h3 className="text-sm font-semibold text-zinc-300 mb-1">RUL Degradation Trend</h3>
          <p className="text-[10px] text-zinc-500 mb-3">Multi-model prediction with 95% confidence interval</p>
          <div className="h-[320px]">
            <ResponsiveContainer>
              <AreaChart data={rulTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                <XAxis dataKey="cycle" tick={{ fill: '#52525b', fontSize: 10 }} />
                <YAxis tick={{ fill: '#52525b', fontSize: 10 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 10 }} />
                <Area type="monotone" dataKey="upper" stroke="none" fill="#06b6d4" fillOpacity={0.06} name="Upper Bound" />
                <Area type="monotone" dataKey="lower" stroke="none" fill="transparent" fillOpacity={0} name="Lower Bound" />
                <Area type="monotone" dataKey="predicted" stroke="#06b6d4" fill="#06b6d4" fillOpacity={0.04} strokeWidth={2} name="Ensemble" />
                <Area type="monotone" dataKey="lstm" stroke="#f59e0b" fill="none" strokeWidth={1.5} strokeDasharray="4 4" name="LSTM" />
                <Area type="monotone" dataKey="transformer" stroke="#8b5cf6" fill="none" strokeWidth={1.5} strokeDasharray="4 4" name="Transformer" />
                <Area type="monotone" dataKey="actual" stroke="#ef4444" fill="none" strokeWidth={2} name="Actual" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Maintenance Schedule */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
        className="glass-card p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-zinc-300 flex items-center gap-2"><Wrench size={14} className="text-zinc-500" /> Recommended Maintenance Schedule</h3>
            <p className="text-[10px] text-zinc-500 mt-0.5">AI-generated based on RUL predictions & failure probability</p>
          </div>
          <div className="text-[10px] text-zinc-500 px-2 py-1 rounded-lg bg-white/[0.03] border border-white/[0.05]">
            Total est. cost: <span className="text-amber-400 font-mono font-semibold">$188,000</span>
          </div>
        </div>
        <div className="space-y-2">
          {maintenanceSchedule.map((item, i) => (
            <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 + i * 0.08 }}
              className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/[0.04] hover:border-white/[0.08] transition-all">
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                  item.priority === 'critical' ? 'bg-red-500/15 text-red-400' :
                  item.priority === 'high' ? 'bg-amber-500/15 text-amber-400' :
                  item.priority === 'medium' ? 'bg-blue-500/15 text-blue-400' :
                  'bg-emerald-500/15 text-emerald-400'
                }`}>
                  {item.priority === 'critical' ? <AlertTriangle size={14} /> :
                   item.priority === 'high' ? <TrendingDown size={14} /> :
                   item.priority === 'medium' ? <Shield size={14} /> :
                   <CheckCircle2 size={14} />}
                </div>
                <div>
                  <p className="text-sm text-zinc-200">{item.action}</p>
                  <p className="text-[10px] text-zinc-500">{item.engine}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className={`text-[9px] px-2 py-0.5 rounded-full font-medium ${
                  item.priority === 'critical' ? 'bg-red-500/10 text-red-400' :
                  item.priority === 'high' ? 'bg-amber-500/10 text-amber-400' :
                  item.priority === 'medium' ? 'bg-blue-500/10 text-blue-400' :
                  'bg-emerald-500/10 text-emerald-400'
                }`}>{item.priority.toUpperCase()}</div>
                <div className="text-right">
                  <p className="text-xs font-mono text-zinc-300 flex items-center gap-1"><Clock size={10} /> {item.dueIn} cycles</p>
                  <p className="text-[10px] text-zinc-500">{item.cost}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
