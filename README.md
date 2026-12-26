# Cornerstone3D with React and Vite

This example shows a sagittal CT from a DICOMweb server and an axial slice from a
NIfTI file. Use the **DICOM** and **NIfTI** buttons to switch between them.
Both studies load from public servers, so the viewer needs an internet connection.

## Run the example

Use Node.js 24 and npm. This branch pairs React 19 and Vite 8 with Cornerstone3D 2.1.16.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. To check the code and try the production build, run

```sh
npm run lint
npm run build
npm run preview
```

The build also runs the TypeScript check. Use `npm run type-check` to run it separately.

## Where to look

- [main.tsx](src/main.tsx) initializes Cornerstone and the image loaders once, before React renders.
- [Viewport.tsx](src/Viewport.tsx) creates the rendering engine, handles resizing and cleans up when the view closes, including during a Strict Mode remount.
- [App.tsx](src/App.tsx) reads [DICOMweb metadata](src/lib/createImageIdsAndCacheMetaData.ts) and streams the CT volume.
- [Nifti.tsx](src/Nifti.tsx) opens the middle slice of the NIfTI scan.
- [vite.config.ts](vite.config.ts) keeps Vite's development server from moving the image loader away from its workers and WebAssembly files. The worker build also excludes the optional PolySeg converter referenced by Cornerstone 2.
