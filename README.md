# Cornerstone3D with React and Vite

This example shows a sagittal CT from a DICOMweb server and an axial slice from a
NIfTI file. Use the **DICOM** and **NIfTI** buttons to switch between them.
Both studies load from public servers, so the viewer needs an internet connection.

## Run the example

Use Node.js 24 and npm. This branch pairs React 19 and Vite 8 with Cornerstone3D 6.0.0-beta.38.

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

## Try the tools

Scroll with the wheel. Use the middle button to pan and the right button to zoom.
Choose **Window level** and drag with the left button to change the contrast and
brightness. Choose **Length** and drag between two points to measure the distance.

## Where to look

- [main.tsx](src/main.tsx) registers the tools and image loaders once, before React renders.
- [Viewport.tsx](src/Viewport.tsx) creates a planar viewport, handles resizing and releases the tool group and engine on unmount. The cleanup also runs during a Strict Mode remount.
- [displaySets.ts](src/lib/displaySets.ts) registers one display set per scan. The sagittal view streams the CT volume. The NIfTI example opens the middle slice of a 3D file.
- [createImageIdsAndCacheMetaData.ts](src/lib/createImageIdsAndCacheMetaData.ts) reads DICOMweb metadata and passes each instance to `@cornerstonejs/metadata`.
- [tools.ts](src/lib/tools.ts) binds the tools to mouse buttons and the wheel.
- [vite.config.ts](vite.config.ts) keeps Vite's development server from moving the image loader away from its workers and WebAssembly files. The production build uses Vite's defaults.

Read the [Cornerstone3D 6 migration guide](https://pr-3276--cornerstone-3d-docs.netlify.app/docs/migration-guides/6x/) for the changes from 5.x.
