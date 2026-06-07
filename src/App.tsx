import { useState, useCallback } from 'react';
import { SliceViewer } from './components/SliceViewer';
import { VolumeRenderer } from './components/VolumeRenderer';
import { ControlPanel } from './components/ControlPanel';
import { DatasetBrowser } from './components/DatasetBrowser';
import { loadNiftiFromUrl } from './utils/niftiLoader';
import { SAMPLE_DATASETS } from './utils/neurovault';
import type { VolumeData, WindowLevel, SegmentationParams } from './types/medical';

export default function App() {
  const [volume, setVolume] = useState<VolumeData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [loadingName, setLoadingName] = useState('');

  const [slices, setSlices] = useState({ axial: 0, sagittal: 0, coronal: 0 });
  const [crosshairs, setCrosshairs] = useState({ x: 0, y: 0, z: 0 });
  const [windowLevel, setWindowLevel] = useState<WindowLevel>({ window: 0, level: 0 });
  const [volumePreset, setVolumePreset] = useState('Grayscale');
  const [segmentation, setSegmentation] = useState<SegmentationParams>({
    enabled: false,
    lowerThreshold: 0,
    upperThreshold: 100,
    opacity: 0.5,
  });
  const [probeValue, setProbeValue] = useState<number | null>(null);
  const [controlTab, setControlTab] = useState<'controls' | 'data' | 'info'>('controls');
  const [show3D, setShow3D] = useState(true);

  const loadDataset = useCallback(async (url: string, name: string) => {
    setLoading(true);
    setError('');
    setLoadingName(name);
    try {
      const vol = await loadNiftiFromUrl(url);
      setVolume(vol);
      const midSlices = {
        axial: Math.floor(vol.dims[2] / 2),
        sagittal: Math.floor(vol.dims[0] / 2),
        coronal: Math.floor(vol.dims[1] / 2),
      };
      setSlices(midSlices);
      setCrosshairs({
        x: Math.floor(vol.dims[0] / 2),
        y: Math.floor(vol.dims[1] / 2),
        z: Math.floor(vol.dims[2] / 2),
      });
      setSegmentation((s) => ({
        ...s,
        lowerThreshold: vol.min + (vol.max - vol.min) * 0.6,
        upperThreshold: vol.max,
      }));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load dataset');
    } finally {
      setLoading(false);
      setLoadingName('');
    }
  }, []);

  const handleCrosshairChange = useCallback(
    (pos: { x: number; y: number; z: number }) => {
      if (!volume) return;
      const clamped = {
        x: Math.max(0, Math.min(volume.dims[0] - 1, pos.x)),
        y: Math.max(0, Math.min(volume.dims[1] - 1, pos.y)),
        z: Math.max(0, Math.min(volume.dims[2] - 1, pos.z)),
      };
      setCrosshairs(clamped);
      setSlices({
        axial: clamped.z,
        sagittal: clamped.x,
        coronal: clamped.y,
      });
    },
    [volume]
  );

  if (!volume && !loading) {
    return <LandingScreen onLoadDataset={loadDataset} loading={loading} error={error} />;
  }

  return (
    <div className="h-screen flex flex-col bg-[var(--bg-primary)]">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-2 border-b border-[var(--border)] bg-[var(--bg-secondary)]">
        <div className="flex items-center gap-3">
          <h1 className="text-sm font-bold text-[var(--accent)]">MedVis</h1>
          <span className="text-xs text-[var(--text-secondary)]">Medical Image Analysis Platform</span>
          {volume && (
            <span className="text-xs text-[var(--text-secondary)] border-l border-[var(--border)] pl-3">
              {volume.description}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShow3D(!show3D)}
            className={`px-2 py-1 text-xs rounded border transition-colors ${
              show3D
                ? 'border-[var(--accent)] text-[var(--accent)]'
                : 'border-[var(--border)] text-[var(--text-secondary)]'
            }`}
          >
            3D View
          </button>
          <DatasetBrowser onLoadDataset={loadDataset} isLoading={loading} />
        </div>
      </header>

      {loading && (
        <div className="flex items-center justify-center py-2 bg-[var(--accent-dim)]/20 text-xs text-[var(--accent)]">
          Loading {loadingName}...
        </div>
      )}

      {error && (
        <div className="flex items-center justify-center py-2 bg-[var(--danger)]/10 text-xs text-[var(--danger)]">
          {error}
        </div>
      )}

      {/* Main content */}
      {volume && (
        <div className="flex-1 flex min-h-0 p-2 gap-2">
          {/* Viewer grid */}
          <div className={`flex-1 grid gap-2 min-h-0 ${show3D ? 'grid-cols-2 grid-rows-2' : 'grid-cols-2 grid-rows-2'}`}>
            <SliceViewer
              volume={volume}
              plane="axial"
              sliceIndex={slices.axial}
              onSliceChange={(i) => setSlices((s) => ({ ...s, axial: i }))}
              windowLevel={windowLevel}
              crosshairs={crosshairs}
              onCrosshairChange={handleCrosshairChange}
              onProbe={(v) => setProbeValue(v)}
              segmentation={segmentation}
            />
            <SliceViewer
              volume={volume}
              plane="sagittal"
              sliceIndex={slices.sagittal}
              onSliceChange={(i) => setSlices((s) => ({ ...s, sagittal: i }))}
              windowLevel={windowLevel}
              crosshairs={crosshairs}
              onCrosshairChange={handleCrosshairChange}
              onProbe={(v) => setProbeValue(v)}
              segmentation={segmentation}
            />
            <SliceViewer
              volume={volume}
              plane="coronal"
              sliceIndex={slices.coronal}
              onSliceChange={(i) => setSlices((s) => ({ ...s, coronal: i }))}
              windowLevel={windowLevel}
              crosshairs={crosshairs}
              onCrosshairChange={handleCrosshairChange}
              onProbe={(v) => setProbeValue(v)}
              segmentation={segmentation}
            />
            {show3D && <VolumeRenderer volume={volume} preset={volumePreset} />}
            {!show3D && (
              <div className="bg-[var(--bg-secondary)] rounded-lg border border-[var(--border)] flex items-center justify-center">
                <div className="text-center text-xs text-[var(--text-secondary)]">
                  <div className="text-2xl mb-2">3D</div>
                  <div>Click "3D View" to enable</div>
                </div>
              </div>
            )}
          </div>

          {/* Control panel */}
          <div className="w-64 shrink-0">
            <ControlPanel
              volume={volume}
              windowLevel={windowLevel}
              onWindowLevelChange={setWindowLevel}
              volumePreset={volumePreset}
              onVolumePresetChange={setVolumePreset}
              segmentation={segmentation}
              onSegmentationChange={setSegmentation}
              probeValue={probeValue}
              activeTab={controlTab}
              onTabChange={setControlTab}
            />
          </div>
        </div>
      )}
    </div>
  );
}

function LandingScreen({
  onLoadDataset,
  loading,
  error,
}: {
  onLoadDataset: (url: string, name: string) => void;
  loading: boolean;
  error: string;
}) {
  return (
    <div className="h-screen flex items-center justify-center bg-[var(--bg-primary)]">
      <div className="max-w-lg w-full px-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-[var(--accent)] mb-2">MedVis</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Medical Image Analysis Platform
          </p>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            Built with vtk.js (VTK) + NIfTI — the same core technology stack as 3D Slicer
          </p>
        </div>

        <div className="space-y-3 mb-6">
          <h2 className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider">
            Load a Dataset to Begin
          </h2>
          {SAMPLE_DATASETS.map((ds) => (
            <button
              key={ds.id}
              disabled={loading}
              onClick={() => onLoadDataset(ds.url, ds.name)}
              className="w-full text-left px-4 py-3 rounded-lg border border-[var(--border)] hover:border-[var(--accent)] bg-[var(--bg-secondary)] transition-all disabled:opacity-50 group"
            >
              <div className="text-sm font-bold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                {ds.name}
              </div>
              <div className="text-xs text-[var(--text-secondary)] mt-0.5">{ds.description}</div>
            </button>
          ))}
        </div>

        {loading && (
          <div className="text-center text-sm text-[var(--accent)]">
            <div className="inline-block animate-spin mr-2">+</div>
            Loading volume data...
          </div>
        )}

        {error && (
          <div className="text-center text-sm text-[var(--danger)] mt-4">{error}</div>
        )}

        <div className="mt-8 text-center space-y-1">
          <div className="text-xs text-[var(--text-secondary)]">
            Features: MPR Views | 3D Volume Rendering | Window/Level | Threshold Segmentation
          </div>
          <div className="text-xs text-[var(--text-secondary)]">
            Tech: vtk.js (VTK) | NIfTI-1 | Canvas 2D | React + TypeScript
          </div>
          <div className="text-xs text-[var(--text-secondary)]">
            Data: NeuroVault REST API | TCIA-compatible architecture
          </div>
        </div>
      </div>
    </div>
  );
}
