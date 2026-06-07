import { useEffect, useRef, useCallback } from 'react';
import '@kitware/vtk.js/Rendering/Profiles/Volume';
import vtkGenericRenderWindow from '@kitware/vtk.js/Rendering/Misc/GenericRenderWindow';
import vtkVolume from '@kitware/vtk.js/Rendering/Core/Volume';
import vtkVolumeMapper from '@kitware/vtk.js/Rendering/Core/VolumeMapper';
import vtkImageData from '@kitware/vtk.js/Common/DataModel/ImageData';
import vtkDataArray from '@kitware/vtk.js/Common/Core/DataArray';
import vtkColorTransferFunction from '@kitware/vtk.js/Rendering/Core/ColorTransferFunction';
import vtkPiecewiseFunction from '@kitware/vtk.js/Common/DataModel/PiecewiseFunction';
import type { VolumeData } from '../types/medical';

interface VolumeRendererProps {
  volume: VolumeData;
  preset: string;
}

const PRESETS: Record<string, {
  colors: [number, number, number, number][];
  opacities: [number, number][];
}> = {
  'Grayscale': {
    colors: [[0, 0, 0, 0], [0.5, 0.5, 0.5, 0.5], [1, 1, 1, 1]],
    opacities: [[0, 0], [0.2, 0], [0.3, 0.1], [0.5, 0.3], [0.8, 0.6], [1, 0.9]],
  },
  'Cool-Warm': {
    colors: [[0, 0.2, 0.2, 0.8], [0.25, 0.2, 0.6, 1], [0.5, 0.8, 0.8, 0.8], [0.75, 1, 0.6, 0.2], [1, 0.8, 0.2, 0.2]],
    opacities: [[0, 0], [0.15, 0], [0.3, 0.05], [0.5, 0.2], [0.7, 0.5], [1, 0.8]],
  },
  'Bone': {
    colors: [[0, 0, 0, 0], [0.3, 0.3, 0.2, 0.1], [0.5, 0.7, 0.6, 0.4], [0.8, 0.95, 0.9, 0.8], [1, 1, 1, 1]],
    opacities: [[0, 0], [0.2, 0], [0.4, 0], [0.5, 0.05], [0.7, 0.3], [0.9, 0.7], [1, 1]],
  },
  'Hot Metal': {
    colors: [[0, 0, 0, 0], [0.25, 0.5, 0, 0], [0.5, 1, 0.4, 0], [0.75, 1, 0.8, 0.2], [1, 1, 1, 0.6]],
    opacities: [[0, 0], [0.1, 0], [0.3, 0.05], [0.5, 0.15], [0.7, 0.4], [1, 0.8]],
  },
};

export function VolumeRenderer({ volume, preset }: VolumeRendererProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const contextRef = useRef<ReturnType<typeof vtkGenericRenderWindow.newInstance> | null>(null);

  const buildPipeline = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    if (contextRef.current) {
      contextRef.current.delete();
    }

    const grw = vtkGenericRenderWindow.newInstance();
    grw.setContainer(container);
    grw.resize();
    contextRef.current = grw;

    const renderer = grw.getRenderer();
    const renderWindow = grw.getRenderWindow();
    renderer.setBackground(0.04, 0.04, 0.06);

    const imageData = vtkImageData.newInstance();
    imageData.setDimensions(volume.dims as unknown as number[]);
    imageData.setSpacing(volume.pixDims as unknown as number[]);

    const scalars = vtkDataArray.newInstance({
      name: 'Scalars',
      values: volume.data,
      numberOfComponents: 1,
    });
    imageData.getPointData().setScalars(scalars);

    const mapper = vtkVolumeMapper.newInstance();
    mapper.setInputData(imageData);
    mapper.setSampleDistance(1.0);

    const actor = vtkVolume.newInstance();
    actor.setMapper(mapper);

    const ctfun = vtkColorTransferFunction.newInstance();
    const ofun = vtkPiecewiseFunction.newInstance();

    const p = PRESETS[preset] || PRESETS['Grayscale'];
    const range = volume.max - volume.min;

    p.colors.forEach(([pos, r, g, b]) => {
      ctfun.addRGBPoint(volume.min + pos * range, r, g, b);
    });
    p.opacities.forEach(([pos, opacity]) => {
      ofun.addPoint(volume.min + pos * range, opacity);
    });

    actor.getProperty().setRGBTransferFunction(0, ctfun);
    actor.getProperty().setScalarOpacity(0, ofun);
    actor.getProperty().setScalarOpacityUnitDistance(0, Math.max(...volume.pixDims) * 2);
    actor.getProperty().setInterpolationTypeToLinear();
    actor.getProperty().setShade(true);
    actor.getProperty().setAmbient(0.2);
    actor.getProperty().setDiffuse(0.7);
    actor.getProperty().setSpecular(0.3);

    renderer.addVolume(actor);
    renderer.resetCamera();
    renderWindow.render();
  }, [volume, preset]);

  useEffect(() => {
    buildPipeline();
    return () => {
      if (contextRef.current) {
        contextRef.current.delete();
        contextRef.current = null;
      }
    };
  }, [buildPipeline]);

  useEffect(() => {
    const handleResize = () => {
      if (contextRef.current) {
        contextRef.current.resize();
        contextRef.current.getRenderWindow().render();
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="flex flex-col h-full bg-[var(--bg-secondary)] rounded-lg overflow-hidden border border-[var(--border)]">
      <div className="flex items-center justify-between px-3 py-1.5 text-xs" style={{ borderBottom: '2px solid #ffa64a' }}>
        <span className="font-bold text-[#ffa64a]">3D Volume</span>
        <span className="text-[var(--text-secondary)]">{preset}</span>
      </div>
      <div ref={containerRef} className="flex-1 min-h-0" />
    </div>
  );
}
