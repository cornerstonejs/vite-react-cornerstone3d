# Cornerstone3D with React and Vite

This viewer uses React 18, Vite 5 and Cornerstone3D `6.0.0-beta.38` to show two public sample studies in a single planar viewport.

## Run locally

Use Node.js 24 and npm. The repository uses `package-lock.json`.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. The browser needs network access to the public DICOMweb and S3 hosts.

- **DICOM · Sagittal CT** opens a sagittal reconstruction of a 135-frame CT series. The initial view is slice 257 of 512. The image fills in as the frames download.
- **NIfTI · CTA Cardio** opens the first of 321 acquired slices from `CTACardio.nii.gz`. The compressed file is about 61 MiB.

Use the mouse wheel, drag vertically over the image, or move the slice slider. With the slider focused, use the arrow keys to step one slice at a time. Choose **Retry** to reopen a study after a load failure.

## How it works

- [main.tsx](src/main.tsx) initializes Cornerstone once, registers the NIfTI loader and adds the scroll tool.
- [App.tsx](src/App.tsx) registers the selected display set and awaits `setDisplaySets`. The sagittal orientation requests a reconstruction. The NIfTI stack keeps acquisition order. The slice label follows `NEW_IMAGE` so it describes the displayed image.
- [The DICOMweb helper](src/lib/createImageIdsAndCacheMetaData.ts) reads series metadata and constructs WADO-RS image IDs for single-frame instances. [The NIfTI helper](src/lib/nifti.ts) uses the first volume if a file has multiple groups.
- Switching sources destroys the tool group and rendering engine, removes the display set and releases the CT volume. In-flight frames keep their metadata until decoding finishes. Cornerstone can reuse cached images when a study reopens.
- [vite.config.ts](vite.config.ts) keeps the decoder worker discoverable in development and uses ES module workers so Vite 5 can split the decoder bundle in production.

## Check the production build

```sh
npm run lint
npm run typecheck
npm run build
npm run preview
```

Open the preview URL, navigate both studies, resize the window and switch back to the CT. The CT should reopen in the sagittal plane.
