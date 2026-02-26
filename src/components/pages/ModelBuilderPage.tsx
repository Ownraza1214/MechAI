'use client';

import React, { useCallback, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore, type ModelLayer, type MLAlgorithm } from '@/store/useStore';
import {
  Plus, Trash2, Play, RotateCcw, Zap, Brain, Layers, Box, Droplets, Grid3X3,
  Trophy, BarChart3, Target, Clock, TrendingUp, Cpu, GitCompare, X, Sparkles
} from 'lucide-react';
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  BarChart, Bar, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
} from 'recharts';

const layerTypes = [
  { type: 'lstm' as const, label: 'LSTM', icon: Brain, color: '#06b6d4', defaultParams: { units: 128, returnSequences: 1 } },
  { type: 'transformer' as const, label: 'Transformer', icon: Zap, color: '#8b5cf6', defaultParams: { heads: 8, dim: 64, layers: 2 } },
  { type: 'cnn' as const, label: 'CNN 1D', icon: Grid3X3, color: '#f97316', defaultParams: { filters: 64, kernelSize: 3 } },
  { type: 'attention' as const, label: 'Attention', icon: Layers, color: '#ec4899', defaultParams: { heads: 8, dim: 64 } },
  { type: 'dense' as const, label: 'Dense', icon: Box, color: '#3b82f6', defaultParams: { units: 64 } },
  { type: 'dropout' as const, label: 'Dropout', icon: Droplets, color: '#f97316', defaultParams: { rate: 0.2 } },
  { type: 'batchnorm' as const, label: 'BatchNorm', icon: Layers, color: '#10b981', defaultParams: {} },
];

const algoInfo: Record<MLAlgorithm, { name: string; color: string; icon: React.ReactNode; desc: string; family: string }> = {
  'lstm': { name: 'LSTM Network', color: '#06b6d4', icon: <Brain size={14} />, desc: 'Long Short-Term Memory — captures long-range temporal dependencies', family: 'Deep Learning' },
  'transformer': { name: 'Transformer', color: '#8b5cf6', icon: <Sparkles size={14} />, desc: 'Self-attention for parallel sequence modeling', family: 'Deep Learning' },
  'gru': { name: 'GRU Network', color: '#14b8a6', icon: <Cpu size={14} />, desc: 'Gated Recurrent Unit — lighter alternative to LSTM', family: 'Deep Learning' },
  'cnn-lstm': { name: 'CNN-LSTM Hybrid', color: '#f472b6', icon: <GitCompare size={14} />, desc: 'CNN feature extraction + LSTM temporal modeling', family: 'Deep Learning' },
  'random-forest': { name: 'Random Forest', color: '#22c55e', icon: <BarChart3 size={14} />, desc: 'Ensemble of decision trees with bagging', family: 'Ensemble' },
  'xgboost': { name: 'XGBoost', color: '#f59e0b', icon: <TrendingUp size={14} />, desc: 'Gradient boosted trees — fast and accurate', family: 'Ensemble' },
  'svr': { name: 'Support Vector Reg.', color: '#ef4444', icon: <Target size={14} />, desc: 'SVM-based regression with kernel trick', family: 'Classical ML' },
};

const algoOrder: MLAlgorithm[] = ['lstm', 'transformer', 'gru', 'cnn-lstm', 'random-forest', 'xgboost', 'svr'];

function LayerBlock({ layer, index, onRemove }: { layer: ModelLayer; index: number; onRemove: () => void }) {
  const typeInfo = layerTypes.find(t => t.type === layer.type);
  const Icon = typeInfo?.icon || Box;
  return (
    <motion.div layout initial={{ opacity: 0, scale: 0.8, x: -50 }} animate={{ opacity: 1, scale: 1, x: 0 }}
      exit={{ opacity: 0, scale: 0.8, x: 50 }} transition={{ duration: 0.3 }} className="group relative">
      <div className="p-3 rounded-xl border backdrop-blur-sm transition-all hover:scale-[1.02]"
        style={{ background: `linear-gradient(135deg, ${layer.color}08, ${layer.color}03)`, borderColor: `${layer.color}20` }}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: `${layer.color}15`, border: `1px solid ${layer.color}30` }}>
            <Icon size={14} style={{ color: layer.color }} />
          </div>
          <div className="flex-1">
            <p className="text-xs font-semibold text-slate-200">{typeInfo?.label || layer.type.toUpperCase()}</p>
            <p className="text-[9px] text-slate-500 font-mono">
              {Object.entries(layer.params).map(([k, v]) => `${k}:${v}`).join(' · ')}
            </p>
          </div>
          <span className="text-[9px] text-slate-600 font-mono mr-1">#{index + 1}</span>
          <button onClick={onRemove}
            className="opacity-0 group-hover:opacity-100 p-1 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all">
            <Trash2 size={11} />
          </button>
        </div>
      </div>
      <div className="flex justify-center py-0.5"><div className="w-0.5 h-3 bg-gradient-to-b from-white/10 to-transparent" /></div>
    </motion.div>
  );
}

export default function ModelBuilderPage() {
  const {
    modelLayers, addLayer, removeLayer, isTraining, setIsTraining,
    trainingProgress, setTrainingProgress, trainingMetrics, addTrainingMetric, resetTraining,
    selectedAlgorithm, setSelectedAlgorithm, mlResults, updateMLResult
  } = useStore();
  const [showAddPanel, setShowAddPanel] = useState(false);
  const [activeTab, setActiveTab] = useState<'architecture' | 'algorithms' | 'comparison'>('algorithms');
  const [trainingAlgo, setTrainingAlgo] = useState<MLAlgorithm | null>(null);

  const trainAlgorithm = useCallback((algo: MLAlgorithm) => {
    updateMLResult(algo, { status: 'training' });
    setTrainingAlgo(algo);
    setSelectedAlgorithm(algo);
    resetTraining();
    setIsTraining(true);
    const totalEpochs = algo === 'svr' ? 1 : 50;
    let epoch = 0;
    const baseR2 = { lstm: 0.93, transformer: 0.95, gru: 0.91, 'cnn-lstm': 0.94, 'random-forest': 0.88, xgboost: 0.90, svr: 0.82 }[algo];
    const baseMae = { lstm: 12.4, transformer: 10.8, gru: 13.1, 'cnn-lstm': 11.6, 'random-forest': 16.2, xgboost: 14.5, svr: 19.7 }[algo];
    const interval = setInterval(() => {
      epoch++;
      const progress = epoch / totalEpochs;
      const trainLoss = 0.5 * Math.exp(-epoch / 12) + 0.02 + (Math.random() - 0.5) * 0.008;
      const valLoss = 0.55 * Math.exp(-epoch / 10) + 0.03 + (Math.random() - 0.5) * 0.012;
      const r2 = baseR2 * (1 - Math.exp(-epoch / 8)) + (Math.random() - 0.5) * 0.01;
      addTrainingMetric({
        epoch, trainLoss: parseFloat(trainLoss.toFixed(4)), valLoss: parseFloat(valLoss.toFixed(4)),
        mae: parseFloat((baseMae * (1.5 - progress * 0.5) + Math.random() * 1.5).toFixed(2)),
        rmse: parseFloat((baseMae * 1.3 * (1.5 - progress * 0.5) + Math.random() * 2).toFixed(2)),
        r2: parseFloat(r2.toFixed(4)),
      });
      setTrainingProgress((epoch / totalEpochs) * 100);
      if (epoch >= totalEpochs) {
        clearInterval(interval);
        setIsTraining(false);
        setTrainingAlgo(null);
        const finalR2 = baseR2 + (Math.random() - 0.5) * 0.02;
        const finalMae = baseMae + (Math.random() - 0.5) * 1;
        updateMLResult(algo, {
          status: 'complete', r2: parseFloat(finalR2.toFixed(4)), mae: parseFloat(finalMae.toFixed(2)),
          rmse: parseFloat((finalMae * 1.32).toFixed(2)), mape: parseFloat((finalMae * 0.7 + Math.random() * 2).toFixed(2)),
          trainingTime: parseFloat((totalEpochs * (0.3 + Math.random() * 0.4)).toFixed(1)), epochs: totalEpochs,
        });
      }
    }, algo === 'svr' ? 800 : 180);
  }, [updateMLResult, setSelectedAlgorithm, resetTraining, setIsTraining, addTrainingMetric, setTrainingProgress]);

  const trainAll = useCallback(() => {
    let idx = 0;
    const runNext = () => {
      if (idx >= algoOrder.length) return;
      const algo = algoOrder[idx];
      idx++;
      updateMLResult(algo, { status: 'training' });
      setSelectedAlgorithm(algo);
      resetTraining();
      setIsTraining(true);
      setTrainingAlgo(algo);
      const totalEpochs = algo === 'svr' ? 1 : 30;
      let epoch = 0;
      const baseR2 = { lstm: 0.93, transformer: 0.95, gru: 0.91, 'cnn-lstm': 0.94, 'random-forest': 0.88, xgboost: 0.90, svr: 0.82 }[algo];
      const baseMae = { lstm: 12.4, transformer: 10.8, gru: 13.1, 'cnn-lstm': 11.6, 'random-forest': 16.2, xgboost: 14.5, svr: 19.7 }[algo];
      const interval = setInterval(() => {
        epoch++;
        const progress = epoch / totalEpochs;
        addTrainingMetric({
          epoch,
          trainLoss: parseFloat((0.5 * Math.exp(-epoch / 12) + 0.02 + (Math.random() - 0.5) * 0.008).toFixed(4)),
          valLoss: parseFloat((0.55 * Math.exp(-epoch / 10) + 0.03 + (Math.random() - 0.5) * 0.012).toFixed(4)),
          mae: parseFloat((baseMae * (1.5 - progress * 0.5) + Math.random() * 1.5).toFixed(2)),
          rmse: parseFloat((baseMae * 1.3 * (1.5 - progress * 0.5) + Math.random() * 2).toFixed(2)),
          r2: parseFloat((baseR2 * (1 - Math.exp(-epoch / 8)) + (Math.random() - 0.5) * 0.01).toFixed(4)),
        });
        setTrainingProgress((epoch / totalEpochs) * 100);
        if (epoch >= totalEpochs) {
          clearInterval(interval);
          const finalR2 = baseR2 + (Math.random() - 0.5) * 0.02;
          const finalMae = baseMae + (Math.random() - 0.5) * 1;
          updateMLResult(algo, {
            status: 'complete', r2: parseFloat(finalR2.toFixed(4)), mae: parseFloat(finalMae.toFixed(2)),
            rmse: parseFloat((finalMae * 1.32).toFixed(2)), mape: parseFloat((finalMae * 0.7 + Math.random() * 2).toFixed(2)),
            trainingTime: parseFloat((totalEpochs * (0.3 + Math.random() * 0.4)).toFixed(1)), epochs: totalEpochs,
          });
          setIsTraining(false);
          setTrainingAlgo(null);
          setTimeout(runNext, 300);
        }
      }, 120);
    };
    runNext();
  }, [updateMLResult, setSelectedAlgorithm, resetTraining, setIsTraining, addTrainingMetric, setTrainingProgress]);

  const handleAddLayer = (type: typeof layerTypes[number]) => {
    addLayer({ id: `l-${Date.now()}`, type: type.type, params: { ...type.defaultParams } as Record<string, number>, color: type.color });
    setShowAddPanel(false);
  };

  const completedResults = useMemo(() => mlResults.filter(r => r.status === 'complete'), [mlResults]);
  const bestAlgo = useMemo(() => completedResults.reduce<typeof completedResults[0] | null>((best, r) => (!best || r.r2 > best.r2) ? r : best, null), [completedResults]);

  const shapData = useMemo(() => {
    const sensors = ['HPC Temp', 'Core RPM', 'Bypass Ratio', 'HPT Coolant', 'Fuel Flow', 'Fan Speed', 'LPT Temp', 'Pressure'];
    return sensors.map((s, i) => ({
      sensor: s,
      lstm: parseFloat((0.28 - i * 0.03 + Math.random() * 0.04).toFixed(3)),
      transformer: parseFloat((0.22 - i * 0.02 + Math.random() * 0.05).toFixed(3)),
      xgboost: parseFloat((0.30 - i * 0.035 + Math.random() * 0.03).toFixed(3)),
    }));
  }, []);

  const comparisonRadar = useMemo(() => {
    return [
      { metric: 'R² Score', ...Object.fromEntries(completedResults.map(r => [r.algorithm, r.r2 * 100])) },
      { metric: 'Accuracy', ...Object.fromEntries(completedResults.map(r => [r.algorithm, Math.max(0, 100 - r.mape)])) },
      { metric: 'Speed', ...Object.fromEntries(completedResults.map(r => [r.algorithm, Math.max(0, 100 - r.trainingTime * 3)])) },
      { metric: 'Precision', ...Object.fromEntries(completedResults.map(r => [r.algorithm, Math.max(0, 100 - r.mae)])) },
      { metric: 'Robustness', ...Object.fromEntries(completedResults.map(r => [r.algorithm, Math.max(0, 100 - r.rmse)])) },
    ];
  }, [completedResults]);

  const currentResult = mlResults.find(r => r.algorithm === selectedAlgorithm);

  return (
    <div className="space-y-4">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold gradient-text">ML Model Lab</h1>
          <p className="text-slate-500 text-sm mt-0.5">Train, compare &amp; explain 7 ML algorithms for RUL prediction</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={trainAll} disabled={isTraining}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-500/15 to-cyan-500/15 text-cyan-300 border border-cyan-500/20 hover:border-cyan-500/40 transition-all text-xs font-semibold disabled:opacity-40">
            <Sparkles size={13} /> Train All Models
          </button>
        </div>
      </motion.div>

      <div className="flex gap-1 p-1 rounded-xl bg-white/[0.02] border border-white/[0.04] w-fit">
        {([
          { id: 'algorithms' as const, label: 'ML Algorithms', icon: Brain },
          { id: 'architecture' as const, label: 'Architecture', icon: Layers },
          { id: 'comparison' as const, label: 'Comparison', icon: BarChart3 },
        ]).map(tab => {
          const Icon = tab.icon;
          return (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[11px] font-medium transition-all ${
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
        {activeTab === 'algorithms' && (
          <motion.div key="algo" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }}
            className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-5 space-y-3">
                <div className="glass-card p-4">
                  <h3 className="text-sm font-semibold text-slate-200 mb-3 flex items-center gap-2">
                    <Cpu size={14} className="text-indigo-400" /> Select Algorithm
                  </h3>
                  <div className="space-y-1.5">
                    {algoOrder.map(algo => {
                      const info = algoInfo[algo];
                      const result = mlResults.find(r => r.algorithm === algo)!;
                      return (
                        <button key={algo} onClick={() => setSelectedAlgorithm(algo)}
                          className={`w-full flex items-center gap-3 p-2.5 rounded-xl text-left transition-all ${
                            selectedAlgorithm === algo
                              ? 'bg-white/[0.04] border border-white/[0.08]'
                              : 'bg-white/[0.01] border border-transparent hover:border-white/[0.04]'
                          }`}>
                          <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                            style={{ background: `${info.color}12`, border: `1px solid ${info.color}25` }}>
                            <span style={{ color: info.color }}>{info.icon}</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="text-[11px] font-semibold text-slate-200">{info.name}</p>
                              <span className="text-[8px] px-1.5 py-0.5 rounded bg-white/5 text-slate-500">{info.family}</span>
                            </div>
                            <p className="text-[9px] text-slate-500 truncate">{info.desc}</p>
                          </div>
                          <div className="flex-shrink-0 text-right">
                            {result.status === 'complete' ? (
                              <div>
                                <p className="text-[11px] font-mono font-bold" style={{ color: info.color }}>R²={result.r2.toFixed(3)}</p>
                                <p className="text-[9px] text-slate-500">MAE={result.mae.toFixed(1)}</p>
                              </div>
                            ) : result.status === 'training' ? (
                              <span className="text-[10px] text-amber-400 animate-pulse">Training...</span>
                            ) : (
                              <span className="text-[10px] text-slate-600">Not trained</span>
                            )}
                          </div>
                          {bestAlgo?.algorithm === algo && result.status === 'complete' && (
                            <Trophy size={12} className="text-amber-400 flex-shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="glass-card p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-semibold text-slate-200">Train Selected</h3>
                    <button onClick={() => trainAlgorithm(selectedAlgorithm)} disabled={isTraining}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/12 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 text-[11px] font-semibold disabled:opacity-40 transition-all">
                      <Play size={11} /> Train
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    {[
                      { label: 'Learning Rate', value: '0.001' },
                      { label: 'Batch Size', value: '32' },
                      { label: 'Epochs', value: currentResult?.epochs || 50 },
                      { label: 'Optimizer', value: 'Adam' },
                    ].map((h, i) => (
                      <div key={i} className="p-2 rounded-lg bg-white/[0.02] border border-white/[0.03]">
                        <p className="text-[9px] text-slate-500">{h.label}</p>
                        <p className="text-[11px] font-mono text-slate-300">{h.value}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 space-y-3">
                <div className="glass-card p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
                      <TrendingUp size={14} className="text-cyan-400" /> Training Curves
                      {trainingAlgo && <span className="text-[10px] text-amber-400 ml-2">— {algoInfo[trainingAlgo]?.name}</span>}
                    </h3>
                    {isTraining && (
                      <span className="text-[10px] font-mono text-cyan-400">Epoch {trainingMetrics.length} • {trainingProgress.toFixed(0)}%</span>
                    )}
                  </div>
                  {isTraining && (
                    <div className="h-1.5 rounded-full bg-white/[0.03] overflow-hidden mb-3">
                      <motion.div className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-indigo-500"
                        animate={{ width: `${trainingProgress}%` }} transition={{ duration: 0.3 }} />
                    </div>
                  )}
                  <div className="h-[200px]">
                    <ResponsiveContainer>
                      <LineChart data={trainingMetrics}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                        <XAxis dataKey="epoch" tick={{ fill: '#475569', fontSize: 9 }} />
                        <YAxis tick={{ fill: '#475569', fontSize: 9 }} />
                        <Tooltip contentStyle={{ background: 'rgba(10,10,20,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', color: '#e2e8f0', fontSize: 11 }} />
                        <Legend wrapperStyle={{ fontSize: 9 }} />
                        <Line type="monotone" dataKey="trainLoss" stroke="#06b6d4" strokeWidth={2} dot={false} name="Train Loss" />
                        <Line type="monotone" dataKey="valLoss" stroke="#f97316" strokeWidth={2} dot={false} name="Val Loss" />
                        <Line type="monotone" dataKey="r2" stroke="#a78bfa" strokeWidth={1.5} dot={false} name="R² Score" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="glass-card p-4">
                  <h3 className="text-sm font-semibold text-slate-200 mb-3 flex items-center gap-2">
                    <Target size={14} className="text-emerald-400" /> Model Performance — {algoInfo[selectedAlgorithm].name}
                  </h3>
                  {currentResult?.status === 'complete' ? (
                    <div className="grid grid-cols-5 gap-2">
                      {[
                        { label: 'R² Score', value: currentResult.r2.toFixed(4), color: '#a78bfa', desc: 'Coeff. of determination' },
                        { label: 'MAE', value: `${currentResult.mae.toFixed(2)}`, color: '#06b6d4', desc: 'Mean Abs Error (cycles)' },
                        { label: 'RMSE', value: `${currentResult.rmse.toFixed(2)}`, color: '#3b82f6', desc: 'Root Mean Sq Error' },
                        { label: 'MAPE', value: `${currentResult.mape.toFixed(1)}%`, color: '#fbbf24', desc: 'Mean Abs % Error' },
                        { label: 'Time', value: `${currentResult.trainingTime.toFixed(1)}s`, color: '#34d399', desc: 'Training duration' },
                      ].map((m, i) => (
                        <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                          className="metric-card text-center">
                          <p className="text-[8px] text-slate-500 mb-0.5">{m.label}</p>
                          <p className="text-lg font-bold font-mono" style={{ color: m.color }}>{m.value}</p>
                          <p className="text-[7px] text-slate-600 mt-0.5">{m.desc}</p>
                        </motion.div>
                      ))}
                    </div>
                  ) : currentResult?.status === 'training' ? (
                    <div className="flex items-center justify-center py-8 text-amber-400 text-sm animate-pulse">Training in progress...</div>
                  ) : (
                    <div className="flex items-center justify-center py-8 text-slate-600 text-sm">Train this algorithm to see metrics</div>
                  )}
                </div>

                <div className="glass-card p-4">
                  <h3 className="text-sm font-semibold text-slate-200 mb-1 flex items-center gap-2">
                    <Sparkles size={14} className="text-amber-400" /> SHAP Feature Importance
                  </h3>
                  <p className="text-[10px] text-slate-500 mb-3">Which sensor features drive predictions</p>
                  <div className="h-[180px]">
                    <ResponsiveContainer>
                      <BarChart data={shapData} layout="vertical" margin={{ left: 60 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" horizontal={false} />
                        <XAxis type="number" tick={{ fill: '#475569', fontSize: 9 }} />
                        <YAxis type="category" dataKey="sensor" tick={{ fill: '#94a3b8', fontSize: 9 }} width={58} />
                        <Tooltip contentStyle={{ background: 'rgba(10,10,20,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', color: '#e2e8f0', fontSize: 11 }} />
                        <Bar dataKey="lstm" fill="#06b6d4" fillOpacity={selectedAlgorithm === 'lstm' ? 1 : 0.2} radius={[0, 3, 3, 0]} name="LSTM" />
                        <Bar dataKey="transformer" fill="#8b5cf6" fillOpacity={selectedAlgorithm === 'transformer' ? 1 : 0.2} radius={[0, 3, 3, 0]} name="Transformer" />
                        <Bar dataKey="xgboost" fill="#f59e0b" fillOpacity={selectedAlgorithm === 'xgboost' ? 1 : 0.2} radius={[0, 3, 3, 0]} name="XGBoost" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'architecture' && (
          <motion.div key="arch" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }}>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="glass-card p-5">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-300">Network Architecture</h3>
                    <p className="text-[10px] text-slate-600">{modelLayers.length} layers configured</p>
                  </div>
                  <button onClick={() => setShowAddPanel(true)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 hover:bg-cyan-500/20 text-[11px] font-semibold transition-all">
                    <Plus size={11} /> Add Layer
                  </button>
                </div>
                <div className="p-2.5 rounded-xl bg-emerald-500/5 border border-emerald-500/15 mb-1 text-center">
                  <p className="text-[11px] font-semibold text-emerald-400">📥 Input — 14 sensors × 30 timesteps</p>
                </div>
                <div className="flex justify-center py-0.5"><div className="w-0.5 h-3 bg-emerald-500/20" /></div>
                <AnimatePresence>
                  {modelLayers.map((layer, i) => (
                    <LayerBlock key={layer.id} layer={layer} index={i} onRemove={() => removeLayer(layer.id)} />
                  ))}
                </AnimatePresence>
                <div className="p-2.5 rounded-xl bg-blue-500/5 border border-blue-500/15 text-center">
                  <p className="text-[11px] font-semibold text-blue-400">📤 Output — Predicted RUL (1)</p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="glass-card p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold text-slate-300">Custom Training</h3>
                    <div className="flex gap-2">
                      <button onClick={() => {
                        resetTraining(); setIsTraining(true);
                        let epoch = 0;
                        const interval = setInterval(() => {
                          epoch++;
                          const tl = 0.5 * Math.exp(-epoch / 15) + 0.02 + (Math.random() - 0.5) * 0.01;
                          const vl = 0.55 * Math.exp(-epoch / 12) + 0.03 + (Math.random() - 0.5) * 0.015;
                          addTrainingMetric({ epoch, trainLoss: +tl.toFixed(4), valLoss: +vl.toFixed(4), mae: +(tl * 18 + Math.random() * 2).toFixed(2), rmse: +(tl * 24 + Math.random() * 3).toFixed(2), r2: +(0.93 * (1 - Math.exp(-epoch / 8))).toFixed(4) });
                          setTrainingProgress((epoch / 50) * 100);
                          if (epoch >= 50) { clearInterval(interval); setIsTraining(false); }
                        }, 200);
                      }} disabled={isTraining || modelLayers.length < 2}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[11px] font-semibold disabled:opacity-40 transition-all">
                        <Play size={11} /> Train
                      </button>
                      <button onClick={resetTraining} className="p-1.5 rounded-lg bg-white/5 text-slate-400 border border-white/5 hover:bg-white/10 transition-all">
                        <RotateCcw size={12} />
                      </button>
                    </div>
                  </div>
                  <div className="h-[200px]">
                    <ResponsiveContainer>
                      <LineChart data={trainingMetrics}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                        <XAxis dataKey="epoch" tick={{ fill: '#475569', fontSize: 9 }} />
                        <YAxis tick={{ fill: '#475569', fontSize: 9 }} />
                        <Tooltip contentStyle={{ background: 'rgba(10,10,20,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', color: '#e2e8f0', fontSize: 11 }} />
                        <Legend wrapperStyle={{ fontSize: 9 }} />
                        <Line type="monotone" dataKey="trainLoss" stroke="#06b6d4" strokeWidth={2} dot={false} name="Train" />
                        <Line type="monotone" dataKey="valLoss" stroke="#f97316" strokeWidth={2} dot={false} name="Val" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {trainingMetrics.length > 0 && (
                  <div className="glass-card p-4">
                    <h3 className="text-sm font-semibold text-slate-300 mb-3">Final Metrics</h3>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { label: 'Train Loss', value: trainingMetrics[trainingMetrics.length - 1]?.trainLoss.toFixed(4), color: '#06b6d4' },
                        { label: 'Val Loss', value: trainingMetrics[trainingMetrics.length - 1]?.valLoss.toFixed(4), color: '#f97316' },
                        { label: 'MAE', value: `${trainingMetrics[trainingMetrics.length - 1]?.mae.toFixed(2)} cy`, color: '#10b981' },
                        { label: 'R² Score', value: trainingMetrics[trainingMetrics.length - 1]?.r2?.toFixed(4) || '—', color: '#a78bfa' },
                      ].map((m, i) => (
                        <div key={i} className="p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.04] text-center">
                          <p className="text-[9px] text-slate-500 mb-0.5">{m.label}</p>
                          <p className="text-base font-bold font-mono" style={{ color: m.color }}>{m.value}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'comparison' && (
          <motion.div key="comp" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }}
            className="space-y-4">
            {completedResults.length === 0 ? (
              <div className="glass-card p-12 text-center">
                <Cpu size={32} className="text-slate-600 mx-auto mb-3" />
                <p className="text-slate-400 mb-1">No models trained yet</p>
                <p className="text-[11px] text-slate-600">Train at least 2 models to compare</p>
              </div>
            ) : (
              <>
                {bestAlgo && (
                  <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                    className="glass-card p-4 flex items-center justify-between"
                    style={{ borderColor: `${algoInfo[bestAlgo.algorithm].color}20` }}>
                    <div className="flex items-center gap-3">
                      <Trophy size={20} className="text-amber-400" />
                      <div>
                        <p className="text-sm font-bold text-white">Best Model: {bestAlgo.name}</p>
                        <p className="text-[11px] text-slate-400">R²={bestAlgo.r2.toFixed(4)} · MAE={bestAlgo.mae.toFixed(2)} · RMSE={bestAlgo.rmse.toFixed(2)} · MAPE={bestAlgo.mape.toFixed(1)}%</p>
                      </div>
                    </div>
                    <span className="text-[10px] px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20 font-semibold">Winner</span>
                  </motion.div>
                )}

                <div className="glass-card p-4 overflow-x-auto">
                  <h3 className="text-sm font-semibold text-slate-200 mb-3 flex items-center gap-2">
                    <BarChart3 size={14} className="text-indigo-400" /> Algorithm Comparison
                  </h3>
                  <table className="w-full text-[11px]">
                    <thead>
                      <tr className="border-b border-white/5">
                        <th className="text-left py-2 text-slate-500 font-medium">Algorithm</th>
                        <th className="text-center py-2 text-slate-500 font-medium">R² Score</th>
                        <th className="text-center py-2 text-slate-500 font-medium">MAE</th>
                        <th className="text-center py-2 text-slate-500 font-medium">RMSE</th>
                        <th className="text-center py-2 text-slate-500 font-medium">MAPE %</th>
                        <th className="text-center py-2 text-slate-500 font-medium">Time</th>
                        <th className="text-center py-2 text-slate-500 font-medium">Epochs</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[...completedResults].sort((a, b) => b.r2 - a.r2).map((r) => {
                        const info = algoInfo[r.algorithm];
                        const isBest = bestAlgo?.algorithm === r.algorithm;
                        return (
                          <tr key={r.algorithm} className={`border-b border-white/[0.03] ${isBest ? 'bg-amber-500/[0.03]' : ''}`}>
                            <td className="py-2.5 flex items-center gap-2">
                              <span style={{ color: info.color }}>{info.icon}</span>
                              <span className="text-slate-200 font-medium">{info.name}</span>
                              {isBest && <Trophy size={10} className="text-amber-400" />}
                            </td>
                            <td className="text-center font-mono font-bold" style={{ color: r.r2 > 0.92 ? '#34d399' : r.r2 > 0.88 ? '#fbbf24' : '#fb7185' }}>{r.r2.toFixed(4)}</td>
                            <td className="text-center font-mono text-slate-300">{r.mae.toFixed(2)}</td>
                            <td className="text-center font-mono text-slate-300">{r.rmse.toFixed(2)}</td>
                            <td className="text-center font-mono text-slate-300">{r.mape.toFixed(1)}%</td>
                            <td className="text-center font-mono text-slate-400">{r.trainingTime.toFixed(1)}s</td>
                            <td className="text-center font-mono text-slate-400">{r.epochs}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="glass-card p-4">
                    <h3 className="text-sm font-semibold text-slate-200 mb-3">R² Score Comparison</h3>
                    <div className="h-[250px]">
                      <ResponsiveContainer>
                        <BarChart data={[...completedResults].sort((a, b) => b.r2 - a.r2)} margin={{ bottom: 20 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                          <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 8 }} angle={-20} textAnchor="end" height={50} />
                          <YAxis domain={[0.75, 1]} tick={{ fill: '#475569', fontSize: 9 }} />
                          <Tooltip contentStyle={{ background: 'rgba(10,10,20,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', color: '#e2e8f0', fontSize: 11 }} />
                          <Bar dataKey="r2" name="R² Score" radius={[6, 6, 0, 0]}>
                            {[...completedResults].sort((a, b) => b.r2 - a.r2).map((r, i) => (
                              <Cell key={i} fill={algoInfo[r.algorithm].color} fillOpacity={0.85} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="glass-card p-4">
                    <h3 className="text-sm font-semibold text-slate-200 mb-3">Multi-Metric Radar</h3>
                    <div className="h-[250px]">
                      <ResponsiveContainer>
                        <RadarChart data={comparisonRadar} outerRadius={80}>
                          <PolarGrid stroke="rgba(255,255,255,0.05)" />
                          <PolarAngleAxis dataKey="metric" tick={{ fill: '#94a3b8', fontSize: 9 }} />
                          <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                          {completedResults.slice(0, 4).map((r) => (
                            <Radar key={r.algorithm} name={r.name} dataKey={r.algorithm}
                              stroke={algoInfo[r.algorithm].color} fill={algoInfo[r.algorithm].color}
                              fillOpacity={0.08} strokeWidth={1.5} />
                          ))}
                          <Legend wrapperStyle={{ fontSize: 9 }} />
                        </RadarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showAddPanel && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm"
            onClick={() => setShowAddPanel(false)}>
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              onClick={e => e.stopPropagation()} className="glass-card p-5 w-full max-w-lg" style={{ background: 'rgba(12,12,24,0.97)' }}>
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="text-lg font-bold text-white">Add Layer</h3>
                  <p className="text-[10px] text-slate-500">Select a layer type</p>
                </div>
                <button onClick={() => setShowAddPanel(false)} className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
                  <X size={14} className="text-slate-400" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {layerTypes.map(type => {
                  const Icon = type.icon;
                  return (
                    <button key={type.type} onClick={() => handleAddLayer(type)}
                      className="p-3 rounded-xl border text-left transition-all hover:scale-[1.02]"
                      style={{ background: `${type.color}05`, borderColor: `${type.color}15` }}>
                      <div className="flex items-center gap-2 mb-1">
                        <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: `${type.color}12` }}>
                          <Icon size={13} style={{ color: type.color }} />
                        </div>
                        <span className="text-xs font-semibold text-slate-200">{type.label}</span>
                      </div>
                      <p className="text-[9px] text-slate-500 font-mono">{Object.entries(type.defaultParams).map(([k, v]) => `${k}: ${v}`).join(', ')}</p>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
