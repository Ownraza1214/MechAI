import { create } from 'zustand';

export interface SensorData {
  id: string;
  name: string;
  value: number;
  unit: string;
  position: [number, number, number];
  status: 'healthy' | 'warning' | 'critical';
  history: number[];
}

export interface EngineComponent {
  id: string;
  name: string;
  health: number;
  temperature: number;
  stress: number;
  vibration: number;
  degradation: number;
  rul: number;
  status: 'healthy' | 'warning' | 'critical';
  material: string;
  maxTemp: number;
  yieldStrength: number;
  fatigueLimit: number;
  failureModes: string[];
  lastInspection: string;
  operatingHours: number;
  weight: number;
}

export interface ModelLayer {
  id: string;
  type: 'lstm' | 'transformer' | 'cnn' | 'dense' | 'attention' | 'dropout' | 'batchnorm';
  params: Record<string, number>;
  color: string;
}

export interface TrainingMetrics {
  epoch: number;
  trainLoss: number;
  valLoss: number;
  mae: number;
  rmse: number;
  r2?: number;
}

export interface PredictionResult {
  engineId: string;
  predictedRUL: number;
  confidence: number;
  upperBound: number;
  lowerBound: number;
  featureImportance: { sensor: string; importance: number }[];
}

export interface Engine {
  id: string;
  name: string;
  status: 'healthy' | 'warning' | 'critical' | 'failed';
  rul: number;
  totalCycles: number;
  currentCycle: number;
  components: EngineComponent[];
  sensors: SensorData[];
}

export interface SimulationState {
  engineRunning: boolean;
  rpm: number;
  fuelFlow: number;
  thrust: number;
  altitude: number;
  machNumber: number;
  operatingMode: 'off' | 'idle' | 'cruise' | 'takeoff' | 'military' | 'emergency';
  ambientTemp: number;
  inletPressure: number;
  simSpeed: number;
  elapsedTime: number;
}

export type MLAlgorithm = 'lstm' | 'transformer' | 'random-forest' | 'xgboost' | 'svr' | 'gru' | 'cnn-lstm';

export interface MLModelResult {
  algorithm: MLAlgorithm;
  name: string;
  r2: number;
  mae: number;
  rmse: number;
  mape: number;
  trainingTime: number;
  epochs: number;
  status: 'idle' | 'training' | 'complete';
}

interface AppState {
  currentPage: string;
  sidebarOpen: boolean;
  setCurrentPage: (page: string) => void;
  toggleSidebar: () => void;

  engines: Engine[];
  selectedEngine: string | null;
  selectedComponent: string | null;
  viewMode: 'normal' | 'exploded' | 'xray' | 'heatmap';
  timeSlider: number;
  setSelectedEngine: (id: string | null) => void;
  setSelectedComponent: (id: string | null) => void;
  setViewMode: (mode: 'normal' | 'exploded' | 'xray' | 'heatmap') => void;
  setTimeSlider: (value: number) => void;

  simulation: SimulationState;
  setSimulation: (sim: Partial<SimulationState>) => void;
  toggleEngine: () => void;

  modelLayers: ModelLayer[];
  selectedAlgorithm: MLAlgorithm;
  mlResults: MLModelResult[];
  addLayer: (layer: ModelLayer) => void;
  removeLayer: (id: string) => void;
  setSelectedAlgorithm: (algo: MLAlgorithm) => void;
  setMLResults: (results: MLModelResult[]) => void;
  updateMLResult: (algo: MLAlgorithm, update: Partial<MLModelResult>) => void;
  isTraining: boolean;
  trainingProgress: number;
  trainingMetrics: TrainingMetrics[];
  setIsTraining: (val: boolean) => void;
  setTrainingProgress: (val: number) => void;
  addTrainingMetric: (metric: TrainingMetrics) => void;
  resetTraining: () => void;

  predictions: PredictionResult[];
  setPredictions: (preds: PredictionResult[]) => void;
}

const generateSensorHistory = (base: number, noise: number, len: number) =>
  Array.from({ length: len }, (_, i) =>
    base + Math.sin(i / 10) * noise + (Math.random() - 0.5) * noise * 0.5
  );

const createDefaultEngines = (): Engine[] => {
  const components: EngineComponent[] = [
    { id: 'fan', name: 'Fan Assembly', health: 92, temperature: 310, stress: 45, vibration: 0.3, degradation: 0.08, rul: 187, status: 'healthy', material: 'Ti-6Al-4V Titanium', maxTemp: 600, yieldStrength: 880, fatigueLimit: 510, failureModes: ['Foreign Object Damage', 'Blade tip rub', 'Fatigue cracking'], lastInspection: '2026-01-15', operatingHours: 12400, weight: 145 },
    { id: 'compressor', name: 'Compressor', health: 78, temperature: 580, stress: 72, vibration: 0.6, degradation: 0.22, rul: 134, status: 'warning', material: 'Inconel 718', maxTemp: 700, yieldStrength: 1034, fatigueLimit: 620, failureModes: ['Compressor stall', 'Blade erosion', 'Surge'], lastInspection: '2025-12-20', operatingHours: 14200, weight: 210 },
    { id: 'combustor', name: 'Combustion Chamber', health: 85, temperature: 1450, stress: 65, vibration: 0.4, degradation: 0.15, rul: 156, status: 'healthy', material: 'Hastelloy X', maxTemp: 1800, yieldStrength: 355, fatigueLimit: 240, failureModes: ['Hot spot formation', 'Liner cracking', 'Fuel nozzle coking'], lastInspection: '2026-01-05', operatingHours: 13800, weight: 85 },
    { id: 'hpt', name: 'High Pressure Turbine', health: 65, temperature: 1380, stress: 88, vibration: 0.9, degradation: 0.35, rul: 87, status: 'critical', material: 'CMSX-4 Single Crystal', maxTemp: 1600, yieldStrength: 450, fatigueLimit: 280, failureModes: ['Creep rupture', 'Thermal fatigue', 'Oxidation/corrosion', 'Blade tip loss'], lastInspection: '2025-11-10', operatingHours: 16800, weight: 65 },
    { id: 'lpt', name: 'Low Pressure Turbine', health: 88, temperature: 890, stress: 52, vibration: 0.35, degradation: 0.12, rul: 165, status: 'healthy', material: 'Inconel 713', maxTemp: 1100, yieldStrength: 740, fatigueLimit: 450, failureModes: ['Blade root fatigue', 'Sulfidation', 'Creep'], lastInspection: '2026-02-01', operatingHours: 12900, weight: 120 },
    { id: 'shaft', name: 'Main Shaft', health: 82, temperature: 220, stress: 60, vibration: 0.5, degradation: 0.18, rul: 145, status: 'warning', material: '300M Steel', maxTemp: 350, yieldStrength: 1860, fatigueLimit: 780, failureModes: ['Torsional fatigue', 'Bearing seat wear', 'Spline wear'], lastInspection: '2025-12-15', operatingHours: 15600, weight: 180 },
    { id: 'bearing', name: 'Bearing Assembly', health: 70, temperature: 180, stress: 55, vibration: 0.75, degradation: 0.30, rul: 98, status: 'warning', material: 'M50 Tool Steel', maxTemp: 320, yieldStrength: 2200, fatigueLimit: 950, failureModes: ['Spalling', 'Cage fracture', 'Lubrication failure', 'Race wear'], lastInspection: '2025-11-25', operatingHours: 17200, weight: 12 },
    { id: 'nozzle', name: 'Exhaust Nozzle', health: 95, temperature: 750, stress: 35, vibration: 0.2, degradation: 0.05, rul: 210, status: 'healthy', material: 'Inconel 625', maxTemp: 980, yieldStrength: 460, fatigueLimit: 310, failureModes: ['Thermal distortion', 'Erosion', 'Cracking'], lastInspection: '2026-02-10', operatingHours: 11200, weight: 95 },
  ];

  const sensors: SensorData[] = [
    { id: 's1', name: 'Total Temp at Fan Inlet', value: 518.67, unit: '°R', position: [-2.5, 0, 0], status: 'healthy', history: generateSensorHistory(518.67, 5, 200) },
    { id: 's2', name: 'Total Temp at LPC Outlet', value: 642.15, unit: '°R', position: [-1.8, 0.3, 0], status: 'healthy', history: generateSensorHistory(642.15, 8, 200) },
    { id: 's3', name: 'Total Temp at HPC Outlet', value: 1589.7, unit: '°R', position: [-0.8, 0.5, 0], status: 'warning', history: generateSensorHistory(1589.7, 20, 200) },
    { id: 's4', name: 'Total Temp at LPT Outlet', value: 1400.6, unit: '°R', position: [1.2, 0.3, 0], status: 'healthy', history: generateSensorHistory(1400.6, 15, 200) },
    { id: 's7', name: 'Total Press at HPC Outlet', value: 554.36, unit: 'psia', position: [-0.5, -0.5, 0], status: 'healthy', history: generateSensorHistory(554.36, 10, 200) },
    { id: 's8', name: 'Physical Fan Speed', value: 2388.0, unit: 'rpm', position: [-2.8, -0.3, 0], status: 'healthy', history: generateSensorHistory(2388, 30, 200) },
    { id: 's9', name: 'Physical Core Speed', value: 9046.19, unit: 'rpm', position: [0, -0.3, 0], status: 'warning', history: generateSensorHistory(9046.19, 50, 200) },
    { id: 's11', name: 'Static Press at HPC Outlet', value: 47.47, unit: 'psia', position: [-0.6, 0.6, 0.3], status: 'healthy', history: generateSensorHistory(47.47, 2, 200) },
    { id: 's12', name: 'Fuel Flow Ratio', value: 521.66, unit: 'pps/psi', position: [0.2, 0.6, 0], status: 'healthy', history: generateSensorHistory(521.66, 8, 200) },
    { id: 's14', name: 'Bypass Ratio', value: 8.4195, unit: '', position: [-2.2, 0.6, 0], status: 'critical', history: generateSensorHistory(8.4195, 0.3, 200) },
    { id: 's15', name: 'HPC Outlet / LPC Outlet', value: 8.3162, unit: '', position: [-1.0, -0.6, 0], status: 'healthy', history: generateSensorHistory(8.3162, 0.2, 200) },
    { id: 's17', name: 'HPT Coolant Bleed', value: 392, unit: 'lbm/s', position: [0.8, 0.6, 0], status: 'warning', history: generateSensorHistory(392, 5, 200) },
    { id: 's20', name: 'HPT Pressure Ratio', value: 38.06, unit: '', position: [0.5, -0.6, 0], status: 'healthy', history: generateSensorHistory(38.06, 1, 200) },
    { id: 's21', name: 'LPT Pressure Ratio', value: 23.42, unit: '', position: [1.5, -0.6, 0], status: 'healthy', history: generateSensorHistory(23.42, 0.8, 200) },
  ];

  return [
    { id: 'eng-001', name: 'Engine CFM-001', status: 'warning', rul: 87, totalCycles: 300, currentCycle: 213, components, sensors },
    { id: 'eng-002', name: 'Engine CFM-002', status: 'healthy', rul: 156, totalCycles: 300, currentCycle: 144, components: components.map(c => ({ ...c, health: Math.min(100, c.health + 15), degradation: c.degradation * 0.6, rul: c.rul + 60, status: 'healthy' as const })), sensors: sensors.map(s => ({ ...s, status: 'healthy' as const })) },
    { id: 'eng-003', name: 'Engine CFM-003', status: 'critical', rul: 32, totalCycles: 300, currentCycle: 268, components: components.map(c => ({ ...c, health: Math.max(20, c.health - 25), degradation: Math.min(0.95, c.degradation * 2.2), rul: Math.max(10, c.rul - 65), status: c.health - 25 < 50 ? 'critical' as const : 'warning' as const })), sensors: sensors.map(s => ({ ...s, status: Math.random() > 0.5 ? 'critical' as const : 'warning' as const })) },
    { id: 'eng-004', name: 'Engine CFM-004', status: 'healthy', rul: 198, totalCycles: 300, currentCycle: 102, components: components.map(c => ({ ...c, health: Math.min(100, c.health + 8), degradation: c.degradation * 0.4, rul: c.rul + 90, status: 'healthy' as const })), sensors: sensors.map(s => ({ ...s, status: 'healthy' as const })) },
  ];
};

export const useStore = create<AppState>((set) => ({
  currentPage: 'dashboard',
  sidebarOpen: true,
  setCurrentPage: (page) => set({ currentPage: page }),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),

  engines: createDefaultEngines(),
  selectedEngine: 'eng-001',
  selectedComponent: null,
  viewMode: 'normal',
  timeSlider: 100,
  setSelectedEngine: (id) => set({ selectedEngine: id }),
  setSelectedComponent: (id) => set({ selectedComponent: id }),
  setViewMode: (mode) => set({ viewMode: mode }),
  setTimeSlider: (value) => set({ timeSlider: value }),

  simulation: {
    engineRunning: false, rpm: 0, fuelFlow: 0, thrust: 0, altitude: 35000,
    machNumber: 0, operatingMode: 'off', ambientTemp: -56.5, inletPressure: 3.46,
    simSpeed: 1, elapsedTime: 0,
  },
  setSimulation: (sim) => set((s) => ({ simulation: { ...s.simulation, ...sim } })),
  toggleEngine: () => set((s) => {
    const running = !s.simulation.engineRunning;
    return {
      simulation: {
        ...s.simulation, engineRunning: running,
        operatingMode: running ? 'idle' : 'off',
        rpm: running ? 2200 : 0, fuelFlow: running ? 120 : 0,
        thrust: running ? 5 : 0, machNumber: running ? 0.05 : 0,
      },
    };
  }),

  modelLayers: [
    { id: 'l1', type: 'lstm', params: { units: 128, returnSequences: 1 } as Record<string, number>, color: '#06b6d4' },
    { id: 'l2', type: 'attention', params: { heads: 8, dim: 64 } as Record<string, number>, color: '#8b5cf6' },
    { id: 'l3', type: 'dense', params: { units: 64 } as Record<string, number>, color: '#3b82f6' },
    { id: 'l4', type: 'dropout', params: { rate: 0.2 } as Record<string, number>, color: '#f97316' },
    { id: 'l5', type: 'dense', params: { units: 1 } as Record<string, number>, color: '#10b981' },
  ],
  addLayer: (layer) => set((s) => ({ modelLayers: [...s.modelLayers, layer] })),
  removeLayer: (id) => set((s) => ({ modelLayers: s.modelLayers.filter(l => l.id !== id) })),
  selectedAlgorithm: 'lstm',
  mlResults: [
    { algorithm: 'lstm' as MLAlgorithm, name: 'LSTM Network', r2: 0, mae: 0, rmse: 0, mape: 0, trainingTime: 0, epochs: 50, status: 'idle' as const },
    { algorithm: 'transformer' as MLAlgorithm, name: 'Transformer', r2: 0, mae: 0, rmse: 0, mape: 0, trainingTime: 0, epochs: 50, status: 'idle' as const },
    { algorithm: 'gru' as MLAlgorithm, name: 'GRU Network', r2: 0, mae: 0, rmse: 0, mape: 0, trainingTime: 0, epochs: 50, status: 'idle' as const },
    { algorithm: 'cnn-lstm' as MLAlgorithm, name: 'CNN-LSTM Hybrid', r2: 0, mae: 0, rmse: 0, mape: 0, trainingTime: 0, epochs: 50, status: 'idle' as const },
    { algorithm: 'random-forest' as MLAlgorithm, name: 'Random Forest', r2: 0, mae: 0, rmse: 0, mape: 0, trainingTime: 0, epochs: 100, status: 'idle' as const },
    { algorithm: 'xgboost' as MLAlgorithm, name: 'XGBoost', r2: 0, mae: 0, rmse: 0, mape: 0, trainingTime: 0, epochs: 100, status: 'idle' as const },
    { algorithm: 'svr' as MLAlgorithm, name: 'Support Vector Regression', r2: 0, mae: 0, rmse: 0, mape: 0, trainingTime: 0, epochs: 0, status: 'idle' as const },
  ],
  setSelectedAlgorithm: (algo) => set({ selectedAlgorithm: algo }),
  setMLResults: (results) => set({ mlResults: results }),
  updateMLResult: (algo, update) => set((s) => ({
    mlResults: s.mlResults.map(r => r.algorithm === algo ? { ...r, ...update } : r),
  })),
  isTraining: false,
  trainingProgress: 0,
  trainingMetrics: [],
  setIsTraining: (val) => set({ isTraining: val }),
  setTrainingProgress: (val) => set({ trainingProgress: val }),
  addTrainingMetric: (metric) => set((s) => ({ trainingMetrics: [...s.trainingMetrics, metric] })),
  resetTraining: () => set({ trainingMetrics: [], trainingProgress: 0, isTraining: false }),

  predictions: [
    { engineId: 'eng-001', predictedRUL: 87, confidence: 0.89, upperBound: 102, lowerBound: 72, featureImportance: [{ sensor: 'HPC Outlet Temp', importance: 0.28 }, { sensor: 'Core Speed', importance: 0.22 }, { sensor: 'Bypass Ratio', importance: 0.18 }, { sensor: 'HPT Coolant', importance: 0.15 }, { sensor: 'Fuel Flow', importance: 0.10 }, { sensor: 'Fan Speed', importance: 0.07 }] },
    { engineId: 'eng-002', predictedRUL: 156, confidence: 0.93, upperBound: 175, lowerBound: 137, featureImportance: [{ sensor: 'HPC Outlet Temp', importance: 0.25 }, { sensor: 'Core Speed', importance: 0.20 }, { sensor: 'Bypass Ratio', importance: 0.19 }, { sensor: 'HPT Coolant', importance: 0.14 }, { sensor: 'Fuel Flow', importance: 0.12 }, { sensor: 'Fan Speed', importance: 0.10 }] },
    { engineId: 'eng-003', predictedRUL: 32, confidence: 0.95, upperBound: 41, lowerBound: 23, featureImportance: [{ sensor: 'Bypass Ratio', importance: 0.32 }, { sensor: 'HPC Outlet Temp', importance: 0.24 }, { sensor: 'HPT Coolant', importance: 0.18 }, { sensor: 'Core Speed', importance: 0.12 }, { sensor: 'Fuel Flow', importance: 0.08 }, { sensor: 'Fan Speed', importance: 0.06 }] },
    { engineId: 'eng-004', predictedRUL: 198, confidence: 0.91, upperBound: 220, lowerBound: 176, featureImportance: [{ sensor: 'Core Speed', importance: 0.23 }, { sensor: 'HPC Outlet Temp', importance: 0.22 }, { sensor: 'Bypass Ratio', importance: 0.17 }, { sensor: 'HPT Coolant', importance: 0.16 }, { sensor: 'Fuel Flow', importance: 0.12 }, { sensor: 'Fan Speed', importance: 0.10 }] },
  ],
  setPredictions: (preds) => set({ predictions: preds }),
}));
