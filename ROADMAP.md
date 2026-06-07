# Medical Image Analysis Platform — Roadmap

## Overview
A browser-based medical image viewer with 3D volume rendering, multi-planar reconstruction (MPR),
and segmentation tools. Built with vtk.js (3D Slicer's core rendering engine) and deployed on GitHub Pages.

## Phase 1: Project Foundation — COMPLETE
- [x] Vite + React + TypeScript scaffold
- [x] vtk.js and NIfTI/DICOM dependencies
- [x] Dark theme layout (standard for medical imaging)
- [x] GitHub Pages deployment config

## Phase 2: Core 2D Viewer — COMPLETE
- [x] NIfTI file loading from public API (NeuroVault)
- [x] Axial / Sagittal / Coronal slice views
- [x] Slice navigation (scroll through slices)
- [x] Window/Level (brightness/contrast) adjustment
- [x] HU windowing presets (brain, bone, lung, soft tissue)
- [x] Crosshair synchronization across views

## Phase 3: 3D Volume Rendering — COMPLETE
- [x] vtk.js volume rendering pipeline
- [x] Transfer function presets (tissue-specific opacity/color maps)
- [x] Interactive rotation, zoom, pan

## Phase 4: Analysis Tools — COMPLETE
- [x] Voxel intensity probe (hover to see values)
- [x] Basic threshold segmentation with overlay
- [x] Volume metadata panel
- [x] Dataset browser (NeuroVault API integration)

## Phase 5: QA & Deployment — COMPLETE
- [x] Layout verification via preview
- [x] Error handling for failed data loads
- [x] GitHub Pages deployment (GitHub Actions workflow)
- [x] README with architecture and usage guide

## Data Sources
- **NeuroVault API** — public brain imaging repository (NIfTI format, CORS-enabled)
- **jsDelivr CDN** — sample datasets served with CORS headers
- No local data; everything fetched via HTTP

## Tech Stack
| Layer | Technology | Why |
|-------|-----------|-----|
| 3D Rendering | vtk.js | Same engine as 3D Slicer (VTK) |
| Image Processing | itk-wasm concepts | Same engine as 3D Slicer (ITK) |
| NIfTI Parsing | nifti-reader-js | Lightweight browser NIfTI parser |
| UI Framework | React 18 + TypeScript | Component architecture |
| Styling | Tailwind CSS | Rapid dark-theme UI |
| Build | Vite | Fast builds, GitHub Pages compat |
