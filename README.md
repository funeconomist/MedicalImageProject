# MedVis — Medical Image Analysis Platform

**[Live Demo](https://funeconomist.github.io/MedicalImageProject/)**

A browser-based medical image viewer featuring multi-planar reconstruction (MPR), 3D volume rendering, threshold segmentation, and real-time voxel probing. Built with the same core technology stack as [3D Slicer](https://www.slicer.org/) — VTK and ITK — deployed entirely on the web.

## Features

### Multi-Planar Reconstruction (MPR)
- Synchronized **axial**, **sagittal**, and **coronal** slice views
- Interactive crosshair navigation — click any view to navigate all three
- Scroll wheel slice navigation with real-time rendering

### 3D Volume Rendering
- GPU-accelerated volume rendering via **vtk.js** (WebGL)
- Multiple transfer function presets: Grayscale, Cool-Warm, Bone, Hot Metal
- Interactive rotation, zoom, and pan

### Window / Level Controls
- Clinical windowing presets: Brain, Bone, Lung, Soft Tissue, Liver
- Manual window width and center adjustment

### Threshold Segmentation
- Real-time threshold-based segmentation overlay
- Adjustable lower/upper intensity thresholds
- Configurable overlay opacity

### Dataset Browser
- **NeuroVault REST API** integration for searching public brain imaging studies
- Pre-loaded sample datasets (MNI152 template, fMRI maps)

## Technology Stack

| Layer | Technology | Relevance to 3D Slicer |
|-------|-----------|----------------------|
| **3D Rendering** | [vtk.js](https://kitware.github.io/vtk-js/) | VTK is 3D Slicer's core rendering engine |
| **Image Processing** | itk-wasm concepts | ITK is 3D Slicer's image processing engine |
| **Volume Format** | [nifti-reader-js](https://github.com/rii-mango/NIFTI-Reader-JS) | NIfTI-1 — standard neuroimaging format |
| **UI Framework** | React 18 + TypeScript | Component-based architecture |
| **Styling** | Tailwind CSS | Dark theme (clinical imaging standard) |
| **Build** | Vite | Fast builds, GitHub Pages deployment |

## Data Sources

All imaging data is fetched via HTTP APIs — no local data required.

- **[NeuroVault](https://neurovault.org/)** — Public repository of brain imaging results (REST API)
- **[Papaya Viewer](https://github.com/rii-mango/Papaya)** — Sample NIfTI brain template via jsDelivr CDN
- Architecture is compatible with **TCIA (The Cancer Imaging Archive)** and **DICOMweb** endpoints

## Architecture

```
src/
├── components/
│   ├── SliceViewer.tsx      # 2D MPR slice renderer (Canvas 2D)
│   ├── VolumeRenderer.tsx   # 3D volume renderer (vtk.js)
│   ├── ControlPanel.tsx     # Window/level, segmentation, metadata
│   └── DatasetBrowser.tsx   # NeuroVault API search + sample datasets
├── utils/
│   ├── niftiLoader.ts       # NIfTI parsing, slice extraction, windowing
│   └── neurovault.ts        # NeuroVault API client + sample dataset URLs
├── types/
│   └── medical.ts           # TypeScript interfaces for medical imaging
├── App.tsx                  # Main application layout and state
└── main.tsx                 # Entry point
```

## Running Locally

```bash
npm install
npm run dev
```

## Building for Production

```bash
npm run build
```

Output is in `dist/` — deploy to any static hosting (GitHub Pages, Netlify, Vercel).

## Medical Imaging Concepts Demonstrated

- **Multi-Planar Reconstruction (MPR)**: Extracting 2D slices from 3D volumetric data along standard anatomical planes
- **Window/Level (W/L)**: Mapping a subset of the intensity range to display values for different tissue types
- **Hounsfield Unit Presets**: Standard clinical windowing for CT modalities
- **Volume Rendering**: Direct volume rendering using ray casting with configurable transfer functions
- **Threshold Segmentation**: Binary classification of voxels based on intensity thresholds
- **NIfTI Format**: Standard neuroimaging file format (Neuroimaging Informatics Technology Initiative)
- **RAS+ Orientation**: Right-Anterior-Superior coordinate system used in neuroimaging

## License

MIT
