# Peta Wisata 2D/3D Interaktif TNGHS: Blok Gunung Bunder II

<p>
  <img src="https://img.shields.io/badge/Next.js_16-000000?style=flat&logo=nextdotjs&logoColor=FFFFFF" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/MapLibre_GL_v5_3D-396CB2?style=flat&logo=maplibre&logoColor=FFFFFF" alt="MapLibre GL v5 3D" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=FFFFFF" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS_v4-06B6D4?style=flat&logo=tailwindcss&logoColor=FFFFFF" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/GeoJSON-047857?style=flat" alt="GeoJSON" />
  <img src="https://img.shields.io/badge/License-MIT-334155?style=flat" alt="MIT License" />
</p>

WebGIS 2D/3D interaktif berbasis **Next.js 16 + MapLibre GL JS v5** untuk menjelajahi sebaran objek wisata alam, penginapan, jalur trekking, dan zonasi kawasan di **Blok Gunung Bunder II, Resort Gunung Salak II, Taman Nasional Gunung Halimun Salak (TNGHS)**, Kabupaten Bogor, Jawa Barat.

**[Buka Live Demo](https://webgis-tnghs-gunung-bunder-ii.vercel.app/)** · **[Website Personal (rdhgstwn.vercel.app)](https://rdhgstwn.vercel.app)**

![Pratinjau WebGIS 2D/3D TNGHS Blok Gunung Bunder II](public/assets/images/preview.png)

## Latar Belakang & Catatan Arsip

* **Asal Data:** Proyek ini mendokumentasikan hasil **Kerja Praktik (KP) tahun 2023** yang diolah dari data survei lapangan (*Avenza Maps*) dan **QGIS**, lalu dimodernisasi pada 2026 menjadi aplikasi WebGIS 2D/3D berbasis Next.js 16 dan MapLibre GL v5.
* **Status Independen:** Repositori ini merupakan arsip dan portofolio pribadi, bukan portal operasional resmi Balai Taman Nasional Gunung Halimun Salak.
* **Estimasi Tarif (2023):** Informasi HTM wisata dan tarif penginapan mengacu pada pendataan tahun 2023. Gunakan sebagai referensi awal karena tarif di lapangan dapat berubah sewaktu-waktu.
* **Privasi Kontak:** Nomor telepon penginapan dari hasil survei lama sengaja dihapus dari repositori publik ini. Pengunjung dapat memakai tombol **Buka di Google Maps** pada panel detail lokasi untuk melihat rute, ulasan, dan kontak aktif terbaru.

## Fitur Utama

* **Default 2D Tajam + Mode 3D Gunung Salak On-Demand (MapLibre GL v5):** Terbuka cepat dalam mode **2D** beresolusi tinggi (*OpenFreeMap Positron Vector 60fps*), dengan tombol **`2D / 3D`** di header untuk mengaktifkan relief 3D **AWS Terrarium DEM** gratis tanpa API key, kompas hidup, dan pembacaan elevasi kursor (*mdpl*).
* **Design System 1:1 dengan Website Personal (`rdhgstwn.vercel.app`):** Stack identik (**Next.js 16 + React 19 + TypeScript + Tailwind CSS v4 + Motion v15 + Lucide React**), *Top Full-Width Floating Liquid-Glass Capsule*, *spring pill* (`layoutId`), palet **Graphite Pro** (*Pure Clean White* `#FFFFFF` & *Space Graphite* `#0A0A0C`) dengan warna kartografi tegas untuk wisata/penginapan/jalur, favicon SVG (`src/app/icon.svg`), serta tipografi **Bricolage Grotesque + Geist + Geist Mono**.
* **Light & Dark Mode + 4 Basemap Adaptif:** Pengalih tema tersinkronisasi otomatis antara **Minimal** (*OpenFreeMap Vector*) dan **Gelap** (*Esri Dark Gray Canvas*), dilengkapi **Topografi** (*Esri World Topo*) dan **Satelit** (*Esri World Imagery*).
* **Antarmuka Bilingual (`ID / EN`):** Switcher bahasa instan (tersimpan di `localStorage` dan mendukung query `?lang=id|en` serta `?theme=light|dark`).
* **Unified Explorer/Detail Panel & Spring Bottom Sheet:** Pencarian lintas kategori (`/` atau `Cmd+K`), filter kategori & sub-filter, slider transparansi zonasi, lazy-loading garis kontur, tampilan detail menyatu di desktop (`← Kembali ke daftar`), serta *spring drag-to-dismiss bottom sheet* di ponsel dengan deep link (`#wisata-07`).
* **Keamanan & Performa Produksi:** Dikonfigurasi pada Vercel region **Singapore (`sin1`)**, Node 24 LTS, Fluid Compute, *Protected Sourcemaps*, dan HTTP security headers via `vercel.json`.

## Daftar Layer Spasial (`public/data/`)

| Berkas | Deskripsi | Jumlah Fitur |
| --- | --- | ---: |
| `objek-wisata.geojson` | Titik objek wisata (curug, campground, telaga, kawah, pemandian air panas) | 23 |
| `penginapan.geojson` | Titik penginapan dan villa di Desa Gunung Sari & Gunung Picung | 27 |
| `titik-jalur.geojson` | Waypoint Jalur Kawah Ratu (10 titik) & Jalur Curug Seribu (5 titik) | 15 |
| `track-jalur.geojson` | Garis jalur trekking terpetakan | 22 |
| `jalan-utama.geojson` | Jalan akses utama menuju kawasan Gunung Bunder II | 32 |
| `sungai.geojson` | Aliran sungai di kawasan | 11 |
| `pemukiman.geojson` | Poligon permukiman sekitar kawasan | 15 |
| `batas-resort.geojson` | Batas wilayah kerja Resort Gunung Salak II | 1 |
| `zonasi.geojson` | Zonasi Taman Nasional Gunung Halimun Salak (SK.216/KSDAE/PIKA/KSA.0/7/2016) | 7 |
| `kontur.geojson` | Garis kontur topografi (dimuat *lazy* saat layer diaktifkan) | 199 |

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:3000` di browser. Untuk verifikasi produksi:

```bash
npm run typecheck
npm run lint
npm run build
npm run start
```

## Struktur Proyek

```text
.
├── package.json                 # Next.js 16, React 19, Tailwind v4, Motion, MapLibre GL v5
├── next.config.ts
├── vercel.json                  # Next.js preset, security headers & cache control
├── LICENSE                      # Lisensi MIT + atribusi data pihak ketiga
├── src/
│   ├── app/
│   │   ├── globals.css          # Design tokens Light/Dark 1:1 & styling MapLibre
│   │   ├── layout.tsx           # next/font (Bricolage Grotesque, Geist, Geist Mono) & SEO
│   │   ├── icon.svg             # Favicon SVG modern bergaya rdhgstwn
│   │   └── page.tsx             # Entry point WebGIS 2D/3D
│   ├── components/
│   │   ├── WebGISApp.tsx        # State orchestrator, hash routing, shortcuts & lazy loader
│   │   ├── MapCanvas3D.tsx      # Engine MapLibre GL v5 (2D/3D DEM, vector layers, clusters)
│   │   ├── TopGlassHeader.tsx   # Floating full-width liquid-glass capsule (1:1 SiteHeader)
│   │   ├── ExplorerPanel.tsx    # Floating Explorer, Layer Manager, Info & Desktop Detail View
│   │   ├── MobileBottomSheet.tsx# Spring drag-to-dismiss bottom sheet
│   │   ├── DetailContent.tsx    # Kartu detail lokasi editorial
│   │   ├── MapHudControls.tsx   # Basemap dock, legend, telemetry mdpl, kompas & toolbar
│   │   ├── ThemeProvider.tsx    # Sinkronisasi tema Light/Dark (rdhgstwn-theme)
│   │   └── MotionProvider.tsx   # MotionConfig reducedMotion="user"
│   └── lib/
│       ├── i18n.ts              # Kamus bilingual ID / EN
│       ├── geo.ts               # Tipe GeoJSON, fetch cache & kalkulasi Haversine
│       └── mapStyles.ts         # 4 basemap, AWS Terrarium DEM, palet kartografi Light/Dark
└── public/
    ├── data/                    # 10 berkas GeoJSON teroptimasi
    └── assets/images/           # Foto lokasi, logo TNGHS & UIKA FT, preview Open Graph
```

## Teknologi

* **Framework & UI:** [Next.js 16](https://nextjs.org/), [React 19](https://react.dev/), TypeScript, [Tailwind CSS v4](https://tailwindcss.com/), [Motion](https://motion.dev/), [Lucide React](https://lucide.dev/)
* **Peta 2D/3D & GIS:** [MapLibre GL JS v5](https://maplibre.org/), GeoJSON, QGIS
* **Tipografi:** [Bricolage Grotesque](https://fonts.google.com/specimen/Bricolage+Grotesque), [Geist](https://fonts.google.com/specimen/Geist), dan [Geist Mono](https://fonts.google.com/specimen/Geist+Mono) (via `next/font/google`)
* **Basemap & Elevasi:** OpenFreeMap Positron Vector, AWS Terrarium 3D DEM, Esri Dark Gray Canvas, Esri World Topo, dan Esri World Imagery

## Atribusi & Lisensi

* **Kode sumber** proyek ini dirilis di bawah [Lisensi MIT](LICENSE).
* **Data spasial & peta dasar** mengikuti atribusi penyedia aslinya: Balai Taman Nasional Gunung Halimun Salak (zonasi kawasan), OpenStreetMap / OpenFreeMap, AWS Terrain Tiles, dan Esri.
* Dikembangkan oleh [Ridho Gustiawan](https://rdhgstwn.vercel.app) ([@rdhgstwn](https://github.com/rdhgstwn)).
