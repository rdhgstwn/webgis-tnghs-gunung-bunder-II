# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.0.0] - 2026-12-15

### Added
- Rebuilt the WebGIS on Next.js 16, React 19, TypeScript, Tailwind CSS v4, and MapLibre GL JS v5 with 2D/3D terrain switching (OpenFreeMap + AWS Terrarium DEM).
- Added bilingual (`ID`/`EN`) interface, floating glass capsule header, Explorer/Detail drawer, and responsive mobile bottom sheet.
- Aligned Light and Dark palettes to the **Graphite Pro** system with Deep Pine (`#047857` / `#10B981`) geospatial accents.

### Fixed
- Guarded dark-mode terrain switch against MapLibre style load race conditions.
- Disabled 3D marker occlusion and refined zoomed layer ordering and map toolbar spacing.

## [1.0.0] - 2026-12-08

### Added
- Initial public WebGIS release mapping 23 tourism sites, 27 lodges, 15 trail waypoints, and SK 2016 conservation zones from 2023 GPS field survey data in Blok Gunung Bunder II, Gunung Halimun Salak National Park (TNGHS).
- Optimized GeoJSON datasets, Vercel deployment headers, and UIKA-FT / TNGHS attribution.

[2.0.0]: https://github.com/rdhgstwn/webgis-tnghs-gunung-bunder-II/compare/v1.0.0...v2.0.0
[1.0.0]: https://github.com/rdhgstwn/webgis-tnghs-gunung-bunder-II/releases/tag/v1.0.0
