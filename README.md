# Peta Wisata 3D Interaktif TNGHS: Blok Gunung Bunder II

![Next.js](https://img.shields.io/badge/Next.js-16-0b0b0c?style=flat-square&logo=next.js&logoColor=white)
![MapLibre GL](https://img.shields.io/badge/MapLibre_GL-v5_3D-2e6b53?style=flat-square&logo=maplibre&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38bdf8?style=flat-square&logo=tailwindcss&logoColor=white)
![Data](https://img.shields.io/badge/Data-GeoJSON-78716c?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-0b0b0c?style=flat-square)

WebGIS 3D interaktif berbasis **Next.js 16 + MapLibre GL JS v5** untuk menjelajahi sebaran objek wisata alam, penginapan, jalur trekking, dan zonasi kawasan di **Blok Gunung Bunder II, Resort Gunung Salak II, Taman Nasional Gunung Halimun Salak (TNGHS)**, Kabupaten Bogor, Jawa Barat.

**[Buka Live Demo](https://webgis-tnghs-gunung-bunder-ii.vercel.app/)** · **[Website Personal (rdhgstwn.dev)](https://rdhgstwn.dev)**

![Pratinjau WebGIS 3D TNGHS Blok Gunung Bunder II](public/assets/images/preview.png)

## Latar Belakang & Catatan Arsip

* **Asal Data:** Proyek ini mendokumentasikan hasil **Kerja Praktik (KP) tahun 2023** yang diolah dari data survei lapangan dan QGIS menjadi aplikasi WebGIS 3D interaktif.
* **Status Independen:** Repositori ini merupakan arsip dan portofolio pribadi, bukan portal operasional resmi Balai Taman Nasional Gunung Halimun Salak.
* **Estimasi Tarif (2023):** Informasi HTM wisata dan tarif penginapan mengacu pada pendataan tahun 2023. Gunakan sebagai referensi awal karena tarif di lapangan dapat berubah sewaktu-waktu.
* **Privasi Kontak:** Nomor telepon penginapan dari hasil survei lama sengaja dihapus dari repositori publik ini. Pengunjung dapat memakai tombol **Buka di Google Maps** pada panel detail lokasi untuk melihat rute, ulasan, dan kontak aktif terbaru.

## Fitur Utama

* **Real 3D Terrain Gunung Salak (MapLibre GL v5):** Memanfaatkan *WebGL Vector Tiles* 60fps (**OpenFreeMap Positron**) dan data elevasi **AWS Terrarium DEM** gratis tanpa API key — mendukung toggle **`2D / 3D`**, kemiringan kamera (*pitch*), rotasi 360° dengan kompas hidup, serta pembacaan elevasi kursor (*mdpl*) secara langsung.
* **Design System 1:1 dengan `rdhgstwn.dev`:** Dibangun dengan stack yang sama persis (**Next.js 16 + React 19 + TypeScript + Tailwind CSS v4 + Motion v15 + Lucide React**), menampilkan *Top Full-Width Floating Liquid-Glass Capsule*, animasi *spring pill* (`layoutId`), palet *Warm Alabaster* (Light) & *Matte Obsidian* (Dark), serta tipografi **Bricolage Grotesque + Geist + Geist Mono**.
* **Light & Dark Mode + 4 Basemap Adaptif:** Pengalih tema tersinkronisasi otomatis antara **Minimal** (*OpenFreeMap Vector*) dan **Gelap** (*Esri Dark Gray Canvas*), dilengkapi **Topografi** (*Esri World Topo*) dan **Satelit** (*Esri World Imagery*).
* **Bilingual (`ID / EN`):** Pengalih bahasa antarmuka instan (tersimpan di `localStorage` dan mendukung `?lang=id|en` serta `?theme=light|dark`).
* **Unified Explorer/Detail Panel & Spring Bottom Sheet:** Pencarian lintas kategori (`/` atau `Cmd+K`), filter kategori & sub-filter, slider transparansi zonasi, lazy-loading garis kontur, tampilan detail menyatu di desktop (`← Kembali ke daftar`), serta *spring drag-to-dismiss bottom sheet* di ponsel dengan deep link (`#wisata-07`).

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
├── vercel.json                  # Header keamanan dan cache statis Vercel
├── src/
│   ├── app/
│   │   ├── globals.css          # Design tokens Light/Dark 1:1 rdhgstwn.dev & styling MapLibre
│   │   ├── layout.tsx           # next/font (Bricolage Grotesque, Geist, Geist Mono) & SEO
│   │   └── page.tsx             # Entry point WebGIS 3D
│   ├── components/
│   │   ├── WebGISApp.tsx        # State orchestrator, hash routing, shortcuts & lazy loader
│   │   ├── MapCanvas3D.tsx      # Engine MapLibre GL v5 (3D DEM, sky, vector layers, clusters)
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
* **Peta 3D & GIS:** [MapLibre GL JS v5](https://maplibre.org/), GeoJSON, QGIS
* **Tipografi:** [Bricolage Grotesque](https://fonts.google.com/specimen/Bricolage+Grotesque), [Geist](https://fonts.google.com/specimen/Geist), dan [Geist Mono](https://fonts.google.com/specimen/Geist+Mono) (via `next/font/google`)
* **Basemap & Elevasi:** OpenFreeMap Positron Vector, AWS Terrarium 3D DEM, Esri Dark Gray Canvas, Esri World Topo, dan Esri World Imagery

## Atribusi & Lisensi

* **Kode sumber** proyek ini dirilis di bawah [Lisensi MIT](LICENSE).
* **Data spasial & peta dasar** tetap mengikuti atribusi penyedia aslinya: Balai Taman Nasional Gunung Halimun Salak (data zonasi kawasan), OpenStreetMap / OpenFreeMap, AWS Terrain Tiles, dan Esri.
* Dikembangkan oleh [Ridho Gustiawan](https://rdhgstwn.dev) ([@rdhgstwn](https://github.com/rdhgstwn)).
