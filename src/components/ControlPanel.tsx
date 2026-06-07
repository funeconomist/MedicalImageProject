import type { WindowLevel, SegmentationParams, VolumeData } from '../types/medical';
import { WINDOW_PRESETS } from '../types/medical';

interface ControlPanelProps {
  volume: VolumeData | null;
  windowLevel: WindowLevel;
  onWindowLevelChange: (wl: WindowLevel) => void;
  volumePreset: string;
  onVolumePresetChange: (preset: string) => void;
  segmentation: SegmentationParams;
  onSegmentationChange: (seg: SegmentationParams) => void;
  probeValue: number | null;
  activeTab: 'controls' | 'data' | 'info';
  onTabChange: (tab: 'controls' | 'data' | 'info') => void;
}

export function ControlPanel({
  volume,
  windowLevel,
  onWindowLevelChange,
  volumePreset,
  onVolumePresetChange,
  segmentation,
  onSegmentationChange,
  probeValue,
  activeTab,
  onTabChange,
}: ControlPanelProps) {
  return (
    <div className="flex flex-col h-full bg-[var(--bg-secondary)] rounded-lg border border-[var(--border)] overflow-hidden">
      <div className="flex border-b border-[var(--border)]">
        {(['controls', 'data', 'info'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => onTabChange(tab)}
            className={`flex-1 px-2 py-2 text-xs uppercase tracking-wider transition-colors ${
              activeTab === tab
                ? 'text-[var(--accent)] border-b-2 border-[var(--accent)] bg-[var(--bg-panel)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {activeTab === 'controls' && (
          <>
            <Section title="Window / Level">
              <div className="space-y-2">
                <div className="flex flex-wrap gap-1">
                  {WINDOW_PRESETS.map((p) => (
                    <button
                      key={p.name}
                      onClick={() =>
                        onWindowLevelChange(
                          p.name === 'Auto'
                            ? { window: 0, level: 0 }
                            : { window: p.window, level: p.level }
                        )
                      }
                      className={`px-2 py-1 text-xs rounded border transition-colors ${
                        windowLevel.window === p.window && windowLevel.level === p.level
                          ? 'border-[var(--accent)] text-[var(--accent)] bg-[var(--accent-dim)]/20'
                          : 'border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--accent)]'
                      }`}
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
                <LabeledSlider
                  label="Window"
                  value={windowLevel.window || (volume ? volume.max - volume.min : 1000)}
                  min={1}
                  max={volume ? volume.max - volume.min : 4000}
                  onChange={(v) => onWindowLevelChange({ ...windowLevel, window: v })}
                />
                <LabeledSlider
                  label="Level"
                  value={windowLevel.level || (volume ? (volume.max + volume.min) / 2 : 500)}
                  min={volume ? volume.min : -1000}
                  max={volume ? volume.max : 3000}
                  onChange={(v) => onWindowLevelChange({ ...windowLevel, level: v })}
                />
              </div>
            </Section>

            <Section title="3D Rendering">
              <div className="space-y-1">
                {['Grayscale', 'Cool-Warm', 'Bone', 'Hot Metal'].map((p) => (
                  <button
                    key={p}
                    onClick={() => onVolumePresetChange(p)}
                    className={`block w-full text-left px-2 py-1.5 text-xs rounded transition-colors ${
                      volumePreset === p
                        ? 'text-[var(--accent)] bg-[var(--accent-dim)]/20'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-panel)]'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </Section>

            <Section title="Segmentation">
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={segmentation.enabled}
                    onChange={(e) =>
                      onSegmentationChange({ ...segmentation, enabled: e.target.checked })
                    }
                    className="accent-[var(--accent)]"
                  />
                  Enable threshold overlay
                </label>
                {segmentation.enabled && (
                  <>
                    <LabeledSlider
                      label="Lower"
                      value={segmentation.lowerThreshold}
                      min={volume ? volume.min : 0}
                      max={volume ? volume.max : 1000}
                      onChange={(v) =>
                        onSegmentationChange({ ...segmentation, lowerThreshold: v })
                      }
                    />
                    <LabeledSlider
                      label="Upper"
                      value={segmentation.upperThreshold}
                      min={volume ? volume.min : 0}
                      max={volume ? volume.max : 1000}
                      onChange={(v) =>
                        onSegmentationChange({ ...segmentation, upperThreshold: v })
                      }
                    />
                    <LabeledSlider
                      label="Opacity"
                      value={segmentation.opacity}
                      min={0}
                      max={1}
                      step={0.05}
                      onChange={(v) =>
                        onSegmentationChange({ ...segmentation, opacity: v })
                      }
                    />
                  </>
                )}
              </div>
            </Section>

            <Section title="Voxel Probe">
              <div className="text-xs">
                {probeValue !== null ? (
                  <div className="font-mono text-[var(--accent)]">
                    Intensity: {probeValue.toFixed(2)}
                  </div>
                ) : (
                  <div className="text-[var(--text-secondary)]">Hover over a slice to probe</div>
                )}
              </div>
            </Section>
          </>
        )}

        {activeTab === 'info' && volume && (
          <>
            <Section title="Volume Information">
              <InfoRow label="Dimensions" value={`${volume.dims[0]} x ${volume.dims[1]} x ${volume.dims[2]}`} />
              <InfoRow label="Voxel Size" value={`${volume.pixDims[0].toFixed(2)} x ${volume.pixDims[1].toFixed(2)} x ${volume.pixDims[2].toFixed(2)} mm`} />
              <InfoRow label="Intensity Range" value={`${volume.min.toFixed(1)} — ${volume.max.toFixed(1)}`} />
              <InfoRow label="Total Voxels" value={(volume.dims[0] * volume.dims[1] * volume.dims[2]).toLocaleString()} />
              <InfoRow label="Description" value={volume.description} />
              <InfoRow label="Memory" value={`${(volume.data.byteLength / 1024 / 1024).toFixed(1)} MB`} />
            </Section>

            <Section title="Format Details">
              <InfoRow label="Data Type" value="Float32" />
              <InfoRow label="Source Format" value="NIfTI-1" />
              <InfoRow label="Orientation" value="RAS+" />
            </Section>

            <Section title="Rendering Engine">
              <InfoRow label="3D Engine" value="vtk.js (VTK)" />
              <InfoRow label="2D Engine" value="Canvas 2D" />
              <InfoRow label="Processing" value="itk-wasm concepts" />
            </Section>
          </>
        )}

        {activeTab === 'data' && (
          <div className="text-xs text-[var(--text-secondary)]">
            Use the dataset browser in the header to load new volumes.
          </div>
        )}
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-2">
        {title}
      </h3>
      {children}
    </div>
  );
}

function LabeledSlider({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-[var(--text-secondary)] w-14 shrink-0">{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={step || 1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="flex-1"
      />
      <span className="text-xs font-mono text-[var(--text-secondary)] w-14 text-right">
        {typeof step === 'number' && step < 1 ? value.toFixed(2) : Math.round(value)}
      </span>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-start py-1 text-xs border-b border-[var(--border)]/30">
      <span className="text-[var(--text-secondary)]">{label}</span>
      <span className="text-[var(--text-primary)] text-right max-w-[60%]">{value}</span>
    </div>
  );
}
