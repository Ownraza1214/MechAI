'use client';

import React, { useMemo } from 'react';
import dynamic from 'next/dynamic';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '@/store/useStore';
import { StatusBadge, ProgressRing } from '@/components/ui/Cards';
import {
  Eye, Layers, Thermometer, Scan, Gauge, Waves, ThermometerSun, Activity, X,
  Power, Fuel, Wind, Timer, Cog, AlertTriangle, Shield, Wrench, Weight, Clock,
  ChevronRight, Flame, RotateCcw, Zap
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts';

const EngineViewer3D = dynamic(() => import('@/components/3d/EngineViewer3D'), { ssr: false });

const viewModes = [
  { id: 'normal' as const, label: 'Normal', icon: Eye },
  { id: 'exploded' as const, label: 'Exploded', icon: Layers },
  { id: 'heatmap' as const, label: 'Heatmap', icon: Thermometer },
  { id: 'xray' as const, label: 'X-Ray', icon: Scan },
];

const opModes = [
  { id: 'off' as const, label: 'OFF', color: '#71717a' },
  { id: 'idle' as const, label: 'IDLE', color: '#fbbf24' },
  { id: 'cruise' as const, label: 'CRUISE', color: '#22d3ee' },
  { id: 'takeoff' as const, label: 'TAKEOFF', color: '#34d399' },
  { id: 'military' as const, label: 'MIL', color: '#fb923c' },
  { id: 'emergency' as const, label: 'EMRG', color: '#fb7185' },
];

function SimSlider({ label, value, min, max, step, unit, color, onChange, icon }: {
  label: string; value: number; min: number; max: number; step: number; unit: string; color: string; onChange: (v: number) => void; icon: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span style={{ color }} className="opacity-70">{icon}</span>
          <span className="text-[11px] text-slate-400 font-medium">{label}</span>
        </div>
        <span className="text-xs font-mono font-semibold" style={{ color }}>{value.toLocaleString()}<span className="text-[10px] text-slate-500 ml-0.5">{unit}</span></span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={e => onChange(parseFloat(e.target.value))}
        className="w-full" />
    </div>
  );
}

export default function EnginePage() {
  const {
    engines, selectedEngine, selectedComponent, setSelectedComponent,
    viewMode, setViewMode, setSelectedEngine, simulation, setSimulation, toggleEngine
  } = useStore();
  const engine = engines.find(e => e.id === selectedEngine) || engines[0];
  const component = engine.components.find(c => c.id === selectedComponent);

  const radarData = useMemo(() => {
    if (!component) return [];
    return [
      { metric: 'Health', value: component.health, max: 100 },
      { metric: 'Temp', value: Math.min(100, (component.temperature / component.maxTemp) * 100), max: 100 },
      { metric: 'Stress', value: component.stress, max: 100 },
      { metric: 'Vibration', value: component.vibration * 100, max: 100 },
      { metric: 'Fatigue', value: component.degradation * 100, max: 100 },
      { metric: 'RUL', value: Math.min(100, (component.rul / 250) * 100), max: 100 },
    ];
  }, [component]);

  const sensorHistory = useMemo(() => {
    const s = engine.sensors[2]; // HPC outlet temp
    if (!s) return [];
    return s.history.slice(-40).map((v, i) => ({ t: i, value: parseFloat(v.toFixed(1)) }));
  }, [engine]);

  const handleModeChange = (mode: typeof opModes[number]) => {
    const modeSettings: Record<string, Partial<typeof simulation>> = {
      off: { engineRunning: false, rpm: 0, fuelFlow: 0, thrust: 0, machNumber: 0 },
      idle: { engineRunning: true, rpm: 2200, fuelFlow: 120, thrust: 5, machNumber: 0.05 },
      cruise: { engineRunning: true, rpm: 8200, fuelFlow: 480, thrust: 24, machNumber: 0.82 },
      takeoff: { engineRunning: true, rpm: 12800, fuelFlow: 850, thrust: 42, machNumber: 0.3 },
      military: { engineRunning: true, rpm: 14500, fuelFlow: 1100, thrust: 55, machNumber: 1.2 },
      emergency: { engineRunning: true, rpm: 15800, fuelFlow: 1400, thrust: 65, machNumber: 1.5 },
    };
    setSimulation({ ...modeSettings[mode.id], operatingMode: mode.id });
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold gradient-text">3D Engine Lab</h1>
          <p className="text-slate-500 text-sm mt-0.5">Interactive turbofan simulation — click components to inspect</p>
        </div>
        <div className="flex items-center gap-2">
          {engines.map(e => (
            <button key={e.id} onClick={() => setSelectedEngine(e.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                selectedEngine === e.id
                  ? 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/30'
                  : 'bg-white/[0.02] text-slate-500 border border-white/5 hover:border-white/10'
              }`}>
              {e.name.split('-')[1]}
            </button>
          ))}
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* 3D Viewer - 8 cols */}
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
          className="lg:col-span-8 glass-card p-1 relative overflow-hidden" style={{ minHeight: '520px' }}>
          {/* View Mode Toolbar */}
          <div className="absolute top-3 left-3 z-10 flex gap-1 p-1 rounded-xl bg-black/50 backdrop-blur-xl border border-white/5">
            {viewModes.map(mode => {
              const Icon = mode.icon;
              return (
                <button key={mode.id} onClick={() => setViewMode(mode.id)}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-all ${
                    viewMode === mode.id
                      ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/25'
                      : 'text-slate-500 hover:text-slate-300'
                  }`}>
                  <Icon size={12} /> {mode.label}
                </button>
              );
            })}
          </div>

          {/* Engine Status Overlay */}
          <div className="absolute top-3 right-3 z-10 flex items-center gap-2 p-2 px-3 rounded-xl bg-black/50 backdrop-blur-xl border border-white/5">
            <div className={`w-2 h-2 rounded-full ${simulation.engineRunning ? 'bg-emerald-400 animate-pulse' : 'bg-slate-600'}`} />
            <span className="text-[11px] text-slate-300 font-medium">{engine.name}</span>
            <span className="text-[10px] text-slate-600">•</span>
            <span className="text-[11px] font-mono" style={{ color: simulation.engineRunning ? '#34d399' : '#71717a' }}>
              {simulation.rpm.toLocaleString()} RPM
            </span>
          </div>

          {/* Live Gauges Overlay */}
          <div className="absolute bottom-3 left-3 z-10 flex gap-2">
            {[
              { label: 'Thrust', value: `${simulation.thrust.toFixed(0)}kN`, color: '#22d3ee' },
              { label: 'Fuel', value: `${simulation.fuelFlow.toFixed(0)}`, color: '#fbbf24' },
              { label: 'Mach', value: simulation.machNumber.toFixed(2), color: '#a78bfa' },
              { label: 'Alt', value: `${(simulation.altitude / 1000).toFixed(0)}k`, color: '#34d399' },
            ].map((g, i) => (
              <div key={i} className="px-2.5 py-1.5 rounded-lg bg-black/50 backdrop-blur-xl border border-white/5 text-center min-w-[56px]">
                <p className="text-[9px] text-slate-500">{g.label}</p>
                <p className="text-[11px] font-mono font-bold" style={{ color: g.color }}>{g.value}</p>
              </div>
            ))}
          </div>

          <div className="h-full min-h-[500px]">
            <EngineViewer3D />
          </div>
        </motion.div>

        {/* Right Panel - 4 cols */}
        <div className="lg:col-span-4 space-y-3">
          {/* Engine Control Panel */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
            className="glass-card p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
                <Cog size={14} className="text-indigo-400" /> Engine Controls
              </h3>
              <button onClick={toggleEngine}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  simulation.engineRunning
                    ? 'bg-red-500/15 text-red-400 border border-red-500/25 hover:bg-red-500/25'
                    : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 hover:bg-emerald-500/25'
                }`}>
                <Power size={12} />
                {simulation.engineRunning ? 'STOP' : 'START'}
              </button>
            </div>

            {/* Operating Mode */}
            <p className="text-[10px] text-slate-500 mb-1.5 uppercase tracking-wider">Operating Mode</p>
            <div className="grid grid-cols-3 gap-1 mb-3">
              {opModes.map(mode => (
                <button key={mode.id} onClick={() => handleModeChange(mode)}
                  className={`py-1.5 rounded-lg text-[10px] font-bold tracking-wide transition-all border ${
                    simulation.operatingMode === mode.id
                      ? 'border-opacity-40'
                      : 'border-transparent bg-white/[0.02] text-slate-500 hover:bg-white/[0.05]'
                  }`}
                  style={simulation.operatingMode === mode.id ? {
                    background: `${mode.color}15`,
                    color: mode.color,
                    borderColor: `${mode.color}40`,
                  } : {}}>
                  {mode.label}
                </button>
              ))}
            </div>

            {/* Sliders */}
            <div className="space-y-3">
              <SimSlider label="Engine RPM" value={simulation.rpm} min={0} max={16000} step={100}
                unit=" rpm" color="#22d3ee" icon={<RotateCcw size={11} />}
                onChange={v => setSimulation({ rpm: v })} />
              <SimSlider label="Fuel Flow" value={simulation.fuelFlow} min={0} max={1500} step={10}
                unit=" kg/h" color="#fbbf24" icon={<Flame size={11} />}
                onChange={v => setSimulation({ fuelFlow: v })} />
              <SimSlider label="Altitude" value={simulation.altitude} min={0} max={50000} step={1000}
                unit=" ft" color="#34d399" icon={<Wind size={11} />}
                onChange={v => setSimulation({ altitude: v })} />
              <SimSlider label="Sim Speed" value={simulation.simSpeed} min={0.25} max={4} step={0.25}
                unit="x" color="#a78bfa" icon={<Timer size={11} />}
                onChange={v => setSimulation({ simSpeed: v })} />
            </div>
          </motion.div>

          {/* Components List */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}
            className="glass-card p-4">
            <h3 className="text-sm font-semibold text-slate-200 mb-2 flex items-center gap-2">
              <Layers size={14} className="text-cyan-400" /> Components
            </h3>
            <div className="space-y-1 max-h-[260px] overflow-y-auto pr-1">
              {engine.components.map((comp, i) => (
                <motion.button
                  key={comp.id}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.15 + i * 0.03 }}
                  onClick={() => setSelectedComponent(comp.id === selectedComponent ? null : comp.id)}
                  className={`w-full flex items-center gap-2.5 p-2 rounded-lg text-left transition-all ${
                    selectedComponent === comp.id
                      ? 'bg-indigo-500/10 border border-indigo-500/20'
                      : 'bg-white/[0.01] border border-transparent hover:border-white/5 hover:bg-white/[0.02]'
                  }`}
                >
                  <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                    comp.status === 'healthy' ? 'bg-emerald-400' :
                    comp.status === 'warning' ? 'bg-amber-400' : 'bg-red-400'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] font-medium text-slate-300 truncate">{comp.name}</p>
                    <p className="text-[9px] text-slate-600">{comp.material}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className={`text-[11px] font-mono font-bold ${
                      comp.health > 80 ? 'text-emerald-400' : comp.health > 60 ? 'text-amber-400' : 'text-red-400'
                    }`}>{comp.health}%</p>
                  </div>
                  <ChevronRight size={10} className="text-slate-600 flex-shrink-0" />
                </motion.button>
              ))}
            </div>
          </motion.div>

          {/* Sensor Readout */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}
            className="glass-card p-4">
            <h3 className="text-sm font-semibold text-slate-200 mb-2 flex items-center gap-2">
              <Activity size={14} className="text-amber-400" /> Live Sensors
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: 'HPC Temp', value: `${engine.sensors[2]?.value.toFixed(0) || 0}°R`, icon: <ThermometerSun size={11} />, color: '#fb923c' },
                { label: 'Core RPM', value: `${engine.sensors[6]?.value.toFixed(0) || 0}`, icon: <Gauge size={11} />, color: '#22d3ee' },
                { label: 'Vibration', value: `${engine.components[3]?.vibration || 0}g`, icon: <Waves size={11} />, color: '#a78bfa' },
                { label: 'Pressure', value: `${engine.sensors[4]?.value.toFixed(0) || 0}psi`, icon: <Zap size={11} />, color: '#34d399' },
              ].map((s, i) => (
                <div key={i} className="p-2 rounded-lg bg-white/[0.02] border border-white/[0.03]">
                  <div className="flex items-center gap-1 mb-0.5">
                    <span style={{ color: s.color }}>{s.icon}</span>
                    <span className="text-[9px] text-slate-500">{s.label}</span>
                  </div>
                  <p className="text-sm font-bold font-mono" style={{ color: s.color }}>{s.value}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Component Detail Panel - FULL DETAIL */}
      <AnimatePresence>
        {component && (
          <motion.div
            initial={{ opacity: 0, y: 20, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: 20, height: 0 }}
            className="glass-card overflow-hidden"
          >
            {/* Detail Header */}
            <div className="p-5 pb-0 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: component.health > 80 ? 'rgba(16,185,129,0.12)' : component.health > 60 ? 'rgba(251,191,36,0.12)' : 'rgba(251,113,133,0.12)' }}>
                  <Cog size={18} style={{ color: component.health > 80 ? '#10b981' : component.health > 60 ? '#fbbf24' : '#fb7185' }} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">{component.name}</h3>
                  <p className="text-[11px] text-slate-500">{component.material} • {component.operatingHours.toLocaleString()} hrs • {component.weight} kg</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={component.status} />
                <button onClick={() => setSelectedComponent(null)} className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
                  <X size={14} className="text-slate-400" />
                </button>
              </div>
            </div>

            <div className="p-5 grid grid-cols-1 lg:grid-cols-3 gap-5">
              {/* Col 1: Key Metrics */}
              <div className="space-y-3">
                <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Performance Metrics</p>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { label: 'Health', value: `${component.health}%`, color: component.health > 80 ? '#34d399' : component.health > 60 ? '#fbbf24' : '#fb7185' },
                    { label: 'Temperature', value: `${component.temperature}°C`, color: '#fb923c' },
                    { label: 'Von Mises Stress', value: `${component.stress} MPa`, color: '#6366f1' },
                    { label: 'Vibration', value: `${component.vibration}g RMS`, color: '#a78bfa' },
                    { label: 'RUL', value: `${component.rul} cycles`, color: '#22d3ee' },
                    { label: 'Degradation', value: `${(component.degradation * 100).toFixed(1)}%`, color: '#fb7185' },
                  ].map((m, i) => (
                    <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                      className="metric-card text-center">
                      <p className="text-[9px] text-slate-500 mb-0.5">{m.label}</p>
                      <p className="text-base font-bold font-mono" style={{ color: m.color }}>{m.value}</p>
                    </motion.div>
                  ))}
                </div>

                {/* Material Properties */}
                <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold pt-1">Material Properties</p>
                <div className="space-y-1.5">
                  {[
                    { label: 'Material', value: component.material },
                    { label: 'Max Temp Rating', value: `${component.maxTemp}°C` },
                    { label: 'Yield Strength', value: `${component.yieldStrength} MPa` },
                    { label: 'Fatigue Limit', value: `${component.fatigueLimit} MPa` },
                    { label: 'Weight', value: `${component.weight} kg` },
                    { label: 'Operating Hours', value: component.operatingHours.toLocaleString() },
                    { label: 'Last Inspection', value: component.lastInspection },
                  ].map((p, i) => (
                    <div key={i} className="flex items-center justify-between py-1 border-b border-white/[0.03]">
                      <span className="text-[11px] text-slate-500">{p.label}</span>
                      <span className="text-[11px] text-slate-200 font-mono">{p.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Col 2: Radar + Degradation */}
              <div className="space-y-3">
                <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Health Radar</p>
                <div className="h-[200px]">
                  <ResponsiveContainer>
                    <RadarChart data={radarData} outerRadius={70}>
                      <PolarGrid stroke="rgba(255,255,255,0.05)" />
                      <PolarAngleAxis dataKey="metric" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                      <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                      <Radar name="Component" dataKey="value" stroke="#6366f1" fill="#6366f1" fillOpacity={0.15} strokeWidth={2} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>

                {/* Degradation Progress */}
                <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Degradation Timeline</p>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-slate-400">Overall Degradation</span>
                    <span className="text-xs font-mono font-bold" style={{
                      color: component.degradation > 0.5 ? '#fb7185' : component.degradation > 0.25 ? '#fbbf24' : '#34d399'
                    }}>{(component.degradation * 100).toFixed(1)}%</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-white/[0.03] overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${component.degradation * 100}%` }}
                      transition={{ duration: 1.2, ease: 'easeOut' }}
                      className="h-full rounded-full"
                      style={{ background: 'linear-gradient(90deg, #34d399, #fbbf24 50%, #fb7185)' }}
                    />
                  </div>
                  <div className="flex justify-between text-[9px] text-slate-600">
                    <span>New</span><span>25%</span><span>50%</span><span>75%</span><span>EOL</span>
                  </div>
                </div>

                {/* Stress vs Yield */}
                <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold pt-1">Stress Margin</p>
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-400">Current / Yield</span>
                    <span className="font-mono text-slate-200">{component.stress} / {component.yieldStrength} MPa</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/[0.03] overflow-hidden relative">
                    <div className="h-full rounded-full bg-indigo-500/40"
                      style={{ width: `${(component.stress / component.yieldStrength) * 100}%` }} />
                    <div className="absolute top-0 h-full w-0.5 bg-red-500"
                      style={{ left: `${(component.fatigueLimit / component.yieldStrength) * 100}%` }} />
                  </div>
                  <div className="flex justify-between text-[9px] text-slate-600">
                    <span>0</span>
                    <span className="text-red-400">Fatigue Limit ({component.fatigueLimit})</span>
                    <span>Yield ({component.yieldStrength})</span>
                  </div>
                  <p className="text-[10px] text-emerald-400 mt-1">
                    Safety Factor: {(component.yieldStrength / Math.max(1, component.stress)).toFixed(2)}x
                  </p>
                </div>
              </div>

              {/* Col 3: Failure Modes + Sensor History */}
              <div className="space-y-3">
                <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Failure Modes & Risks</p>
                <div className="space-y-1.5">
                  {component.failureModes.map((mode, i) => (
                    <motion.div key={i} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 + i * 0.06 }}
                      className="flex items-center gap-2 p-2 rounded-lg bg-white/[0.02] border border-white/[0.04]">
                      <AlertTriangle size={11} className={i === 0 ? 'text-red-400' : i === 1 ? 'text-amber-400' : 'text-slate-500'} />
                      <span className="text-[11px] text-slate-300">{mode}</span>
                      {i === 0 && <span className="text-[9px] bg-red-500/10 text-red-400 px-1.5 py-0.5 rounded ml-auto">Primary</span>}
                    </motion.div>
                  ))}
                </div>

                {/* Sensor Trend */}
                <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold pt-1">HPC Outlet Temperature Trend</p>
                <div className="h-[120px]">
                  <ResponsiveContainer>
                    <AreaChart data={sensorHistory}>
                      <defs>
                        <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#fb923c" stopOpacity={0.25} />
                          <stop offset="100%" stopColor="#fb923c" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="t" tick={false} axisLine={false} />
                      <YAxis tick={{ fill: '#475569', fontSize: 9 }} axisLine={false} domain={['auto', 'auto']} width={40} />
                      <Tooltip contentStyle={{ background: 'rgba(10,10,20,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', color: '#e2e8f0', fontSize: 11 }} />
                      <Area type="monotone" dataKey="value" stroke="#fb923c" fill="url(#tempGrad)" strokeWidth={1.5} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                {/* Recommendations */}
                <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold pt-1">Maintenance Recommendations</p>
                <div className="space-y-1.5">
                  {[
                    { text: `Schedule inspection before cycle ${engine.currentCycle + component.rul}`, icon: <Wrench size={11} />, urgent: component.rul < 100 },
                    { text: `Monitor ${component.failureModes[0]?.toLowerCase()}`, icon: <Shield size={11} />, urgent: false },
                    { text: `Temp margin: ${component.maxTemp - component.temperature}°C remaining`, icon: <ThermometerSun size={11} />, urgent: component.temperature / component.maxTemp > 0.85 },
                  ].map((rec, i) => (
                    <div key={i} className={`flex items-start gap-2 p-2 rounded-lg border text-[11px] ${
                      rec.urgent ? 'bg-amber-500/[0.05] border-amber-500/15 text-amber-300' : 'bg-white/[0.01] border-white/[0.04] text-slate-400'
                    }`}>
                      <span className="mt-0.5 flex-shrink-0">{rec.icon}</span>
                      <span>{rec.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
