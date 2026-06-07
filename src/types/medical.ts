export interface VolumeData {
  data: Float32Array;
  dims: [number, number, number];
  pixDims: [number, number, number];
  min: number;
  max: number;
  description: string;
}

export interface SliceView {
  plane: 'axial' | 'sagittal' | 'coronal';
  sliceIndex: number;
  maxSlice: number;
}

export interface WindowLevel {
  window: number;
  level: number;
}

export interface WindowPreset {
  name: string;
  window: number;
  level: number;
}

export const WINDOW_PRESETS: WindowPreset[] = [
  { name: 'Brain', window: 80, level: 40 },
  { name: 'Bone', window: 2000, level: 500 },
  { name: 'Lung', window: 1500, level: -500 },
  { name: 'Soft Tissue', window: 350, level: 50 },
  { name: 'Liver', window: 150, level: 60 },
  { name: 'Auto', window: 0, level: 0 },
];

export interface MeasurementPoint {
  x: number;
  y: number;
  sliceIndex: number;
  plane: string;
}

export interface Measurement {
  id: string;
  type: 'distance' | 'probe';
  points: MeasurementPoint[];
  value: number;
  unit: string;
}

export interface SegmentationParams {
  enabled: boolean;
  lowerThreshold: number;
  upperThreshold: number;
  opacity: number;
}

export interface NeuroVaultImage {
  id: number;
  name: string;
  description: string;
  map_type: string;
  file: string;
  collection_id: number;
  modality: string;
}
