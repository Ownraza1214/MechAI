'use client';

import React, { useMemo } from 'react';
import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';
import { useStore } from '@/store/useStore';
import { StatCard, SectionHeader, StatusBadge, ProgressRing } from '@/components/ui/Cards';
import {
  Activity, AlertTriangle, CheckCircle2, Clock, Cpu, Gauge, ThermometerSun, Waves,
  TrendingUp, TrendingDown, Zap, Shield, Brain, BarChart3, ArrowRight,
} from 'lucide-react';
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  BarChart, Bar, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Cell,
  PieChart, Pie,
} from 'recharts';

const EngineViewer3D = dynamic(() => import('@/components/3d/EngineViewer3D'), { ssr: false });

const tooltipStyle = { background: 'rgba(10,10,20,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#e4e4e7' } as const;

export default function DashboardPage() {
  const { engines, predictions, setCurrentPage, setSelectedEngine, simulation, mlResults } = useStore();

  const healthData = useMemo(() =>
    Array.from({ length: 50 }, (_, i) => ({
      cycle: i * 6,
      eng1: parseFloat((100 - (i * 0.6) + Math.sin(i / 3) * 2).toFixed(1)),
      eng2: parseFloat((100 - (i * 0.3) + Math.cos(i / 4) * 1.5).toFixed(1)),
      eng3: parseFloat((100 - (i * 1.1) + Math.sin(i / 2) * 3).toFixed(1)),
      eng4: parseFloat((100 - (i * 0.2) + Math.cos(i / 5) * 1).toFixed(1)),
    })), []);

  const rulData = useMemo(() =>
    engines.map(e => {
      const pred = predictions.find(p => p.engineId === e.id);
      return {
        name: e.name.replace('Engine CFM-', ''),
        rul: pred?.predictedRUL || 0,
        confidence: parseFloat(((pred?.confidence || 0) * 100).toFixed(0)),
        status: e.status,
      };
    }), [engines, predictions]);

  const radarData = useMemo(() => [
    { metric: 'Temperature', value: 75, fullMark: 100 },
    { metric: 'Vibration', value: 62, fullMark: 100 },
    { metric: 'Pressure', value: 88, fullMark: 100 },
    { metric: 'Speed', value: 80, fullMark: 100 },
    { metric: 'Efficiency', value: 71, fullMark: 100 },
    { metric: 'Fuel Flow', value: 85, fullMark: 100 },
  ], []);

  const componentHealthPie = useMemo(() => {
    const comps = engines[0]?.components || [];
    return comps.map(c => ({
      name: c.name,
      health: c.health,
      fill: c.health > 85 ? '#10b981' : c.health > 65 ? '#f59e0b' : '#ef4444',
    }));
  }, [engines]);

  const criticalCount = engines.filter(e => e.status === 'critical').length;
  const warningCount = engines.filter(e => e.status === 'warning').length;
  const healthyCount = engines.filter(e => e.status === 'healthy').length;
  const avgRUL = Math.round(predictions.reduce((a, p) => a + p.predictedRUL, 0) / predictions.length);
  const trainedModels = mlResults.filter(m => m.status === 'complete').length;
  const bestR2 = mlResults.reduce((best, m) => m.r2 > best ? m.r2 : best, 0);

  const statusColors: Record<string, string> = { healthy: '#10b981', warning: '#f59e0b', critical: '#ef4444' };

  return (
    <div className="space-y-5">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">
            <span className="gradient-text">Fleet Dashboard</span>
          </h1>
          <p className="text-zinc-500 text-sm mt-1">Real-time predictive maintenance monitoring & fleet analytics</p>
        </div>
        <div className="flex items-center gap-3">
          {simulation.engineRunning && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
              <Zap size={12} className="text-emerald-400" />
              <span className="text-[10px] text-emerald-400 font-medium">{simulation.operatingMode.toUpperCase()} • {simulation.rpm} RPM</span>
            </div>
          )}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs text-zinc-500">Live monitoring</span>
          </div>
        </div>
      </motion.div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard title="Fleet Health" value={`${Math.round((healthyCount / engines.length) * 100)}%`}
          subtitle={`${healthyCount}/${engines.length} engines healthy`}
          icon={<CheckCircle2 size={18} className="text-emerald-400" />}
          color="#10b981" glowColor="rgba(16,185,129,0.1)" delay={0} />
        <StatCard title="Avg RUL" value={`${avgRUL}`}
          subtitle="cycles remaining"
          icon={<Clock size={18} className="text-cyan-400" />}
          trend={{ value: 3.2, positive: false }}
          color="#06b6d4" glowColor="rgba(6,182,212,0.1)" delay={0.05} />
        <StatCard title="Warnings" value={warningCount}
          subtitle="need attention"
          icon={<AlertTriangle size={18} className="text-amber-400" />}
          color="#f59e0b" glowColor="rgba(249,115,22,0.1)" delay={0.1} />
        <StatCard title="Critical" value={criticalCount}
          subtitle="immediate action"
          icon={<Activity size={18} className="text-red-400" />}
          color="#ef4444" glowColor="rgba(239,68,68,0.1)" delay={0.15} />
        <StatCard title="Models Trained" value={trainedModels}
          subtitle={`of ${mlResults.length} algorithms`}
          icon={<Brain size={18} className="text-violet-400" />}
          color="#8b5cf6" glowColor="rgba(139,92,246,0.1)" delay={0.2} />
        <StatCard title="Best R²" value={bestR2 > 0 ? bestR2.toFixed(3) : '—'}
          subtitle="model accuracy"
          icon={<BarChart3 size={18} className="text-pink-400" />}
          color="#ec4899" glowColor="rgba(236,72,153,0.1)" delay={0.25} />
      </div>

      {/* Main Content: 3D + Fleet Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* 3D Engine Preview */}
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}
          className="lg:col-span-2 glass-card p-1 overflow-hidden" style={{ minHeight: '420px' }}>
          <div className="flex items-center justify-between px-4 pt-3 pb-1">
            <SectionHeader title="Primary Engine View" subtitle="Interactive 3D — Click & drag to rotate" />
            <button onClick={() => setCurrentPage('engine')}
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 hover:bg-cyan-500/20 transition-colors">
              Full View <ArrowRight size={12} />
            </button>
          </div>
          <div className="h-[360px]">
            <EngineViewer3D />
          </div>
        </motion.div>

        {/* Fleet Status */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}
          className="glass-card p-5 space-y-4">
          <SectionHeader title="Fleet Status" subtitle="Click any engine for details" />
          <div className="space-y-3">
            {engines.map((engine, i) => {
              const pred = predictions.find(p => p.engineId === engine.id);
              const healthPct = engine.status === 'critical' ? 25 : engine.status === 'warning' ? 60 : 90;
              return (
                <motion.button key={engine.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.35 + i * 0.08 }}
                  onClick={() => { setSelectedEngine(engine.id); setCurrentPage('engine'); }}
                  className="w-full flex items-center gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/[0.04] hover:border-cyan-500/20 hover:bg-white/[0.04] transition-all group">
                  <ProgressRing value={healthPct} size={48} strokeWidth={4}
                    color={statusColors[engine.status] || '#10b981'} />
                  <div className="flex-1 text-left">
                    <p className="text-sm font-medium text-zinc-200 group-hover:text-white transition-colors">{engine.name}</p>
                    <p className="text-[10px] text-zinc-500">RUL: <span className="font-mono text-zinc-400">{pred?.predictedRUL || '—'}</span> cycles • Conf: <span className="font-mono text-zinc-400">{pred ? `${(pred.confidence * 100).toFixed(0)}%` : '—'}</span></p>
                  </div>
                  <StatusBadge status={engine.status} />
                </motion.button>
              );
            })}
          </div>
          {/* Quick action buttons */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button onClick={() => setCurrentPage('predictions')}
              className="text-[10px] py-2 rounded-lg bg-violet-500/10 text-violet-400 border border-violet-500/15 hover:bg-violet-500/20 transition-colors">
              View Predictions
            </button>
            <button onClick={() => setCurrentPage('model')}
              className="text-[10px] py-2 rounded-lg bg-pink-500/10 text-pink-400 border border-pink-500/15 hover:bg-pink-500/20 transition-colors">
              Train Models
            </button>
          </div>
        </motion.div>
      </div>

      {/* Charts Row 1: Health + RUL + Radar */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Health Trend */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
          className="glass-card p-5">
          <SectionHeader title="Health Degradation" subtitle="Fleet over time" />
          <div className="h-[220px] mt-2">
            <ResponsiveContainer>
              <AreaChart data={healthData}>
                <defs>
                  <linearGradient id="dg1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#06b6d4" stopOpacity={0.25} /><stop offset="100%" stopColor="#06b6d4" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="dg3" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ef4444" stopOpacity={0.25} /><stop offset="100%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                <XAxis dataKey="cycle" tick={{ fill: '#52525b', fontSize: 9 }} axisLine={{ stroke: 'rgba(255,255,255,0.05)' }} />
                <YAxis domain={[0, 105]} tick={{ fill: '#52525b', fontSize: 9 }} axisLine={{ stroke: 'rgba(255,255,255,0.05)' }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area type="monotone" dataKey="eng1" stroke="#06b6d4" fill="url(#dg1)" strokeWidth={2} name="CFM-001" />
                <Area type="monotone" dataKey="eng2" stroke="#10b981" fill="transparent" strokeWidth={1.5} strokeDasharray="4 4" name="CFM-002" />
                <Area type="monotone" dataKey="eng3" stroke="#ef4444" fill="url(#dg3)" strokeWidth={2} name="CFM-003" />
                <Area type="monotone" dataKey="eng4" stroke="#8b5cf6" fill="transparent" strokeWidth={1.5} strokeDasharray="4 4" name="CFM-004" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* RUL Bar Chart */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="glass-card p-5">
          <SectionHeader title="Remaining Useful Life" subtitle="Predicted cycles" />
          <div className="h-[220px] mt-2">
            <ResponsiveContainer>
              <BarChart data={rulData} barCategoryGap="25%">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                <XAxis dataKey="name" tick={{ fill: '#52525b', fontSize: 9 }} axisLine={{ stroke: 'rgba(255,255,255,0.05)' }} />
                <YAxis tick={{ fill: '#52525b', fontSize: 9 }} axisLine={{ stroke: 'rgba(255,255,255,0.05)' }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="rul" radius={[6, 6, 0, 0]} name="RUL">
                  {rulData.map((d, i) => (
                    <Cell key={i} fill={statusColors[d.status] || '#3b82f6'} fillOpacity={0.75} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* System Radar */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
          className="glass-card p-5">
          <SectionHeader title="System Performance" subtitle="Primary engine metrics" />
          <div className="h-[220px] mt-2">
            <ResponsiveContainer>
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.06)" />
                <PolarAngleAxis dataKey="metric" tick={{ fill: '#71717a', fontSize: 9 }} />
                <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                <Radar dataKey="value" stroke="#06b6d4" fill="#06b6d4" fillOpacity={0.12} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Component Health Overview */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
        className="glass-card p-5">
        <SectionHeader title="Component Health Overview" subtitle="Primary engine (CFM-001) component breakdown" />
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 mt-3">
          {(engines[0]?.components || []).map((comp, i) => {
            const color = comp.health > 85 ? '#10b981' : comp.health > 65 ? '#f59e0b' : '#ef4444';
            return (
              <motion.div key={comp.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.55 + i * 0.04 }}
                className="text-center p-3 rounded-xl bg-white/[0.02] border border-white/[0.04] hover:border-white/[0.08] transition-all cursor-pointer"
                onClick={() => { setSelectedEngine('eng-001'); setCurrentPage('engine'); }}>
                <ProgressRing value={comp.health} size={44} strokeWidth={3} color={color} />
                <p className="text-[10px] text-zinc-400 mt-2 truncate">{comp.name}</p>
                <p className="text-xs font-mono font-semibold mt-0.5" style={{ color }}>{comp.health}%</p>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Quick Insights Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Top Alert */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}
          className="glass-card p-5 border-l-2 border-l-red-500/50">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle size={14} className="text-red-400" />
            <h3 className="text-xs font-semibold text-red-400">Critical Alert</h3>
          </div>
          <p className="text-sm text-zinc-300">Engine <span className="font-mono font-semibold text-red-400">CFM-003</span> HPT blade predicted to reach end-of-life in <span className="font-mono font-bold text-red-400">32 cycles</span>.</p>
          <p className="text-[10px] text-zinc-500 mt-2">Recommendation: Schedule immediate inspection within 5 cycles</p>
          <button onClick={() => { setSelectedEngine('eng-003'); setCurrentPage('engine'); }}
            className="mt-3 text-[10px] px-3 py-1.5 rounded-lg bg-red-500/10 text-red-400 border border-red-500/15 hover:bg-red-500/20 transition-colors">
            View Engine Details →
          </button>
        </motion.div>

        {/* Model Status */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
          className="glass-card p-5 border-l-2 border-l-violet-500/50">
          <div className="flex items-center gap-2 mb-2">
            <Brain size={14} className="text-violet-400" />
            <h3 className="text-xs font-semibold text-violet-400">ML Model Status</h3>
          </div>
          {trainedModels > 0 ? (
            <>
              <p className="text-sm text-zinc-300"><span className="font-mono font-semibold text-violet-400">{trainedModels}</span> models trained. Best R² = <span className="font-mono font-bold text-cyan-400">{bestR2.toFixed(4)}</span></p>
              <div className="flex flex-wrap gap-1 mt-2">
                {mlResults.filter(m => m.status === 'complete').map(m => (
                  <span key={m.algorithm} className="text-[9px] px-1.5 py-0.5 rounded bg-violet-500/10 text-violet-400">{m.name}</span>
                ))}
              </div>
            </>
          ) : (
            <p className="text-sm text-zinc-400">No models trained yet. Visit Model Builder to train ML algorithms.</p>
          )}
          <button onClick={() => setCurrentPage('model')}
            className="mt-3 text-[10px] px-3 py-1.5 rounded-lg bg-violet-500/10 text-violet-400 border border-violet-500/15 hover:bg-violet-500/20 transition-colors">
            Open Model Builder →
          </button>
        </motion.div>

        {/* Simulation Status */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65 }}
          className="glass-card p-5 border-l-2 border-l-cyan-500/50">
          <div className="flex items-center gap-2 mb-2">
            <Gauge size={14} className="text-cyan-400" />
            <h3 className="text-xs font-semibold text-cyan-400">Simulation Status</h3>
          </div>
          {simulation.engineRunning ? (
            <div className="space-y-1.5">
              <p className="text-sm text-zinc-300">Engine running in <span className="font-mono font-semibold text-emerald-400">{simulation.operatingMode.toUpperCase()}</span> mode</p>
              <div className="grid grid-cols-2 gap-2 text-[10px]">
                <span className="text-zinc-500">RPM: <span className="text-zinc-300 font-mono">{simulation.rpm}</span></span>
                <span className="text-zinc-500">Thrust: <span className="text-zinc-300 font-mono">{simulation.thrust} kN</span></span>
                <span className="text-zinc-500">Fuel: <span className="text-zinc-300 font-mono">{simulation.fuelFlow} kg/h</span></span>
                <span className="text-zinc-500">Mach: <span className="text-zinc-300 font-mono">{simulation.machNumber}</span></span>
              </div>
            </div>
          ) : (
            <p className="text-sm text-zinc-400">Engine offline. Start simulation from the Engine page.</p>
          )}
          <button onClick={() => setCurrentPage('engine')}
            className="mt-3 text-[10px] px-3 py-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/15 hover:bg-cyan-500/20 transition-colors">
            Open Engine Controls →
          </button>
        </motion.div>
      </div>
    </div>
  );
}
