# RTS — Asset sources and licence register

This register separates original RTS code from third-party files actually bundled into the deployed game.

## Bundled third-party assets

| Asset | Purpose | Licence | Source |
|---|---|---|---|
| Semi tractor and box trailer (cab-over European-style tractor, 3 axles on tractor and trailer) | Main player vehicle and trailer | CC0 1.0 | https://www.innerscene.com/tools/library/3d-parts/semi-tractor-and-box-trailer-bc0bdac8 |

The GitHub Pages build downloads the exact GLB into `assets/semi-truck.glb`, validates the binary glTF header and records its SHA-256 in `assets/semi-truck.sha256`. The game loads this local bundled file through Three.js GLTFLoader. The model is not represented as an original RTS mesh.

## Runtime libraries

| Component | Use | Licence / source |
|---|---|---|
| Three.js r170 | WebGL rendering engine and GLTFLoader, loaded from jsDelivr | MIT — https://github.com/mrdoob/three.js/blob/dev/LICENSE |

## Original RTS content

- Procedural asphalt and grass textures.
- Road markings, lamp posts, roadside buildings and remaining scenery geometry.
- Game logic, mission UI, vehicle controls, traffic behaviour, audio cues and HUD.

## Licence and provenance policy

1. The selected Innerscene model page identifies the file as an original model dedicated under CC0 1.0.
2. Keep the source URL, licence, downloaded binary and SHA-256 manifest together in the deployed artifact.
3. Do not imply that a third-party model was authored by RTS.
4. If the upstream download becomes unavailable or the file fails validation, the Pages build must fail rather than silently publish a game missing its primary vehicle asset.
5. Mobile performance and in-browser rendering still require device testing; a successful deployment alone is not a performance certification.

## Verification status

- Source page and CC0 licence checked on 2026-12-12.
- Build-time binary download and SHA-256 validation: pending next GitHub Actions run.
- Desktop browser test: pending.
- Android browser test: pending.


## OpenStreetMap Türkiye yol ağı

- Kaynak: OpenStreetMap contributors, Overpass API üzerinden seçilmiş İstanbul–Kocaeli–Sakarya–Düzce–Bolu–Ankara koridoru.
- Lisans: Open Database License (ODbL) 1.0.
- Atıf: © OpenStreetMap contributors. Oyun içi harita katmanında gösterilir.
- Derleme: `scripts/build_turkey_map.py` ile dağıtım sırasında `assets/turkey-roads.json` üretilir.

## 3D kokpit

- `src/cockpit-3d.js`: Three.js ile oluşturulmuş özgün prosedürel 3D kokpit geometrileri. Harici model değildir.
