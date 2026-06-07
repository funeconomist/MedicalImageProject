import { useEffect, useRef, useCallback } from 'react';
import type { VolumeData, WindowLevel, SegmentationParams } from '../types/medical';
import { extractSlice, applyWindowLevel } from '../utils/niftiLoader';

interface SliceViewerProps {
  volume: VolumeData;
  plane: 'axial' | 'sagittal' | 'coronal';
  sliceIndex: number;
  onSliceChange: (index: number) => void;
  windowLevel: WindowLevel;
  crosshairs: { x: number; y: number; z: number };
  onCrosshairChange: (pos: { x: number; y: number; z: number }) => void;
  onProbe?: (value: number, x: number, y: number) => void;
  segmentation: SegmentationParams;
}

const PLANE_LABELS = {
  axial: { label: 'Axial', color: '#4a9eff', axis: 'Z' },
  sagittal: { label: 'Sagittal', color: '#ff4a88', axis: 'X' },
  coronal: { label: 'Coronal', color: '#4aff88', axis: 'Y' },
};

export function SliceViewer({
  volume,
  plane,
  sliceIndex,
  onSliceChange,
  windowLevel,
  crosshairs,
  onCrosshairChange,
  onProbe,
  segmentation,
}: SliceViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const getMaxSlice = useCallback(() => {
    switch (plane) {
      case 'axial': return volume.dims[2] - 1;
      case 'coronal': return volume.dims[1] - 1;
      case 'sagittal': return volume.dims[0] - 1;
    }
  }, [plane, volume.dims]);

  const getCrosshairPosition = useCallback(() => {
    switch (plane) {
      case 'axial': return { hPos: crosshairs.x / volume.dims[0], vPos: crosshairs.y / volume.dims[1] };
      case 'coronal': return { hPos: crosshairs.x / volume.dims[0], vPos: crosshairs.z / volume.dims[2] };
      case 'sagittal': return { hPos: crosshairs.y / volume.dims[1], vPos: crosshairs.z / volume.dims[2] };
    }
  }, [plane, crosshairs, volume.dims]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const slice = extractSlice(volume, plane, sliceIndex);
    canvas.width = slice.width;
    canvas.height = slice.height;

    const imageData = ctx.createImageData(slice.width, slice.height);
    const pixels = imageData.data;

    const ww = windowLevel.window === 0 ? volume.max - volume.min : windowLevel.window;
    const wl = windowLevel.window === 0 ? (volume.max + volume.min) / 2 : windowLevel.level;

    for (let i = 0; i < slice.data.length; i++) {
      const val = applyWindowLevel(slice.data[i], ww, wl);
      const idx = i * 4;
      pixels[idx] = val;
      pixels[idx + 1] = val;
      pixels[idx + 2] = val;
      pixels[idx + 3] = 255;

      if (segmentation.enabled) {
        const raw = slice.data[i];
        if (raw >= segmentation.lowerThreshold && raw <= segmentation.upperThreshold) {
          pixels[idx] = Math.min(255, val * 0.5 + 180);
          pixels[idx + 1] = Math.min(255, val * 0.3 + 50);
          pixels[idx + 2] = Math.min(255, val * 0.3 + 50);
          pixels[idx + 3] = 255;
        }
      }
    }

    ctx.putImageData(imageData, 0, 0);

    const { hPos, vPos } = getCrosshairPosition();
    ctx.strokeStyle = PLANE_LABELS[plane].color;
    ctx.lineWidth = 0.5;
    ctx.globalAlpha = 0.6;
    ctx.setLineDash([4, 4]);

    ctx.beginPath();
    ctx.moveTo(hPos * slice.width, 0);
    ctx.lineTo(hPos * slice.width, slice.height);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, vPos * slice.height);
    ctx.lineTo(slice.width, vPos * slice.height);
    ctx.stroke();

    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
  }, [volume, plane, sliceIndex, windowLevel, crosshairs, segmentation, getCrosshairPosition]);

  const handleWheel = useCallback(
    (e: React.WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY > 0 ? 1 : -1;
      const next = Math.max(0, Math.min(getMaxSlice(), sliceIndex + delta));
      onSliceChange(next);
    },
    [sliceIndex, getMaxSlice, onSliceChange]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const px = Math.floor((e.clientX - rect.left) * scaleX);
      const py = Math.floor((e.clientY - rect.top) * scaleY);

      if (px >= 0 && px < canvas.width && py >= 0 && py < canvas.height) {
        const slice = extractSlice(volume, plane, sliceIndex);
        const val = slice.data[py * slice.width + px];
        onProbe?.(val, px, py);
      }
    },
    [volume, plane, sliceIndex, onProbe]
  );

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const px = (e.clientX - rect.left) * scaleX;
      const py = (e.clientY - rect.top) * scaleY;

      const normX = px / canvas.width;
      const normY = py / canvas.height;

      const newCrosshairs = { ...crosshairs };
      switch (plane) {
        case 'axial':
          newCrosshairs.x = Math.floor(normX * volume.dims[0]);
          newCrosshairs.y = Math.floor(normY * volume.dims[1]);
          break;
        case 'coronal':
          newCrosshairs.x = Math.floor(normX * volume.dims[0]);
          newCrosshairs.z = Math.floor((1 - normY) * volume.dims[2]);
          break;
        case 'sagittal':
          newCrosshairs.y = Math.floor(normX * volume.dims[1]);
          newCrosshairs.z = Math.floor((1 - normY) * volume.dims[2]);
          break;
      }
      onCrosshairChange(newCrosshairs);
    },
    [crosshairs, plane, volume.dims, onCrosshairChange]
  );

  const info = PLANE_LABELS[plane];

  return (
    <div ref={containerRef} className="flex flex-col h-full bg-[var(--bg-secondary)] rounded-lg overflow-hidden border border-[var(--border)]">
      <div className="flex items-center justify-between px-3 py-1.5 text-xs" style={{ borderBottom: `2px solid ${info.color}` }}>
        <span className="font-bold" style={{ color: info.color }}>{info.label}</span>
        <span className="text-[var(--text-secondary)]">
          {info.axis}: {sliceIndex}/{getMaxSlice()}
        </span>
      </div>
      <div className="flex-1 flex items-center justify-center p-2 min-h-0 overflow-hidden">
        <canvas
          ref={canvasRef}
          className="cursor-crosshair"
          style={{ imageRendering: 'pixelated', width: '100%', height: '100%', objectFit: 'contain' }}
          onWheel={handleWheel}
          onMouseMove={handleMouseMove}
          onClick={handleClick}
        />
      </div>
      <div className="px-3 py-1 shrink-0">
        <input
          type="range"
          min={0}
          max={getMaxSlice()}
          value={sliceIndex}
          onChange={(e) => onSliceChange(Number(e.target.value))}
          className="w-full"
        />
      </div>
    </div>
  );
}
