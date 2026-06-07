import * as nifti from 'nifti-reader-js';
import pako from 'pako';
import type { VolumeData } from '../types/medical';

export async function loadNiftiFromUrl(url: string): Promise<VolumeData> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch NIfTI file: ${response.status} ${response.statusText}`);
  }

  let buffer = await response.arrayBuffer();

  if (nifti.isCompressed(buffer)) {
    const decompressed = pako.inflate(new Uint8Array(buffer));
    buffer = decompressed.buffer;
  }

  if (!nifti.isNIFTI(buffer)) {
    throw new Error('Not a valid NIfTI file');
  }

  const header = nifti.readHeader(buffer);
  if (!header) {
    throw new Error('Failed to read NIfTI header');
  }

  const imageData = nifti.readImage(header, buffer);

  const dims: [number, number, number] = [
    header.dims[1],
    header.dims[2],
    header.dims[3],
  ];

  const pixDims: [number, number, number] = [
    Math.abs(header.pixDims[1]),
    Math.abs(header.pixDims[2]),
    Math.abs(header.pixDims[3]),
  ];

  const typedData = convertToFloat32(imageData, header.datatypeCode);

  let min = Infinity;
  let max = -Infinity;
  for (let i = 0; i < typedData.length; i++) {
    const v = typedData[i];
    if (v < min) min = v;
    if (v > max) max = v;
  }

  return {
    data: typedData,
    dims,
    pixDims,
    min,
    max,
    description: header.description || 'NIfTI Volume',
  };
}

function convertToFloat32(rawData: ArrayBuffer, datatypeCode: number): Float32Array {
  let typedArray: ArrayLike<number>;

  switch (datatypeCode) {
    case nifti.NIFTI1.TYPE_UINT8:
      typedArray = new Uint8Array(rawData);
      break;
    case nifti.NIFTI1.TYPE_INT16:
      typedArray = new Int16Array(rawData);
      break;
    case nifti.NIFTI1.TYPE_INT32:
      typedArray = new Int32Array(rawData);
      break;
    case nifti.NIFTI1.TYPE_FLOAT32:
      typedArray = new Float32Array(rawData);
      break;
    case nifti.NIFTI1.TYPE_FLOAT64:
      typedArray = new Float64Array(rawData);
      break;
    case nifti.NIFTI1.TYPE_UINT16:
      typedArray = new Uint16Array(rawData);
      break;
    case nifti.NIFTI1.TYPE_UINT32:
      typedArray = new Uint32Array(rawData);
      break;
    default:
      typedArray = new Uint8Array(rawData);
  }

  return Float32Array.from(typedArray);
}

export function extractSlice(
  volume: VolumeData,
  plane: 'axial' | 'sagittal' | 'coronal',
  sliceIndex: number
): { data: Float32Array; width: number; height: number } {
  const [dimX, dimY, dimZ] = volume.dims;

  switch (plane) {
    case 'axial': {
      const width = dimX;
      const height = dimY;
      const slice = new Float32Array(width * height);
      const z = Math.min(sliceIndex, dimZ - 1);
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          slice[y * width + x] = volume.data[z * dimX * dimY + y * dimX + x];
        }
      }
      return { data: slice, width, height };
    }
    case 'coronal': {
      const width = dimX;
      const height = dimZ;
      const slice = new Float32Array(width * height);
      const y = Math.min(sliceIndex, dimY - 1);
      for (let z = 0; z < height; z++) {
        for (let x = 0; x < width; x++) {
          slice[(height - 1 - z) * width + x] = volume.data[z * dimX * dimY + y * dimX + x];
        }
      }
      return { data: slice, width, height };
    }
    case 'sagittal': {
      const width = dimY;
      const height = dimZ;
      const slice = new Float32Array(width * height);
      const x = Math.min(sliceIndex, dimX - 1);
      for (let z = 0; z < height; z++) {
        for (let y = 0; y < width; y++) {
          slice[(height - 1 - z) * width + y] = volume.data[z * dimX * dimY + y * dimX + x];
        }
      }
      return { data: slice, width, height };
    }
  }
}

export function applyWindowLevel(
  value: number,
  windowWidth: number,
  windowCenter: number
): number {
  const lower = windowCenter - windowWidth / 2;
  const upper = windowCenter + windowWidth / 2;
  if (value <= lower) return 0;
  if (value >= upper) return 255;
  return ((value - lower) / (upper - lower)) * 255;
}
