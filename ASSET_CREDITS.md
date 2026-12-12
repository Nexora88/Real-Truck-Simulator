# RTS — Asset sources and licence register

This register distinguishes **assets currently implemented in the game** from **open libraries reviewed for future integration**. A library being listed here does not mean its entire catalogue has been downloaded or bundled.

## Currently used

| Component | Use in RTS | Licence / source |
|---|---|---|
| Three.js r170 | WebGL rendering engine, loaded from jsDelivr | MIT — https://github.com/mrdoob/three.js/blob/dev/LICENSE |
| Road and grass surface maps | Procedurally generated at runtime with CanvasTexture; no third-party image copied | Original RTS code |
| Truck, trailer, wheels, roadside trees and traffic | Procedurally assembled Three.js geometry in `src/game.js` | Original RTS code |

## Open asset libraries reviewed

- **Poly Haven** — CC0 models, PBR textures and HDRIs: https://polyhaven.com/
- **ambientCG** — CC0 PBR materials, decals and HDRIs: https://ambientcg.com/
- **Kenney** — many game asset packs are CC0; verify the specific pack page: https://kenney.nl/assets
- **Quaternius** — free game-ready 3D packs; verify the licence on the selected pack: https://quaternius.com/
- **3D Valley** — search catalogue for CC0 models, textures, HDRIs and audio; use each asset's source and licence metadata: https://3dvalley.com/library

## Integration policy

1. Only bundle a file after checking its individual source page and licence.
2. Keep the original author, source URL, licence identifier and any attribution text beside each imported asset.
3. Prefer CC0 assets for redistribution in this public repository. Do not assume every item on a multi-licence catalogue is CC0.
4. Optimise GLB geometry and texture resolution for mobile GPUs; keep a low-memory fallback.
5. Record file hashes when binary assets are added.

## Current limitation

The current visual upgrade improves materials and geometry procedurally. This commit does **not** claim that third-party truck or scenery GLB packs have already been downloaded and bundled. The reviewed libraries above are candidate sources; the next asset pass should select specific compatible truck, roadside, service-station and environment files with per-file licence records.
