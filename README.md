# Peta Wisata Interaktif TNGHS: Blok Gunung Bunder II

![Leaflet](https://img.shields.io/badge/Leaflet-1.9.4-199900?style=flat-square&logo=leaflet&logoColor=white)
![Data](https://img.shields.io/badge/Data-GeoJSON-2D6A4F?style=flat-square)
![Build](https://img.shields.io/badge/Architecture-Zero--Build%20ES%20Modules-1F5C7D?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-blue?style=flat-square)

WebGIS statis untuk menampilkan sebaran objek wisata alam, fasilitas penginapan, jalur trekking, dan zonasi kawasan di **Blok Gunung Bunder II, Resort Gunung Salak II, Taman Nasional Gunung Halimun Salak (TNGHS)**, Kabupaten Bogor, Jawa Barat.

**[Buka Live Demo](https://webgis-tnghs-gunung-bunder-ii.vercel.app/)**

![Pratinjau WebGIS TNGHS Blok Gunung Bunder II](assets/images/preview.png)

## Latar Belakang & Catatan Arsip

* **Asal Data:** Proyek ini mendokumentasikan hasil **Kerja Praktik (KP) tahun 2023** yang diolah dari data survei lapangan dan QGIS menjadi aplikasi WebGIS interaktif.
* **Status Independen:** Repositori ini merupakan arsip dan portofolio pribadi, bukan portal operasional resmi Balai Taman Nasional Gunung Halimun Salak.
* **Estimasi Tarif (2023):** Informasi HTM wisata dan tarif penginapan mengacu pada pendataan tahun 2023. Gunakan sebagai referensi awal karena tarif di lapangan dapat berubah sewaktu-waktu.
* **Privasi Kontak:** Nomor telepon penginapan dari hasil survei lama sengaja dihapus dari repositori publik ini. Pengunjung dapat memakai tombol **Buka di Google Maps** pada panel detail lokasi untuk melihat rute, ulasan, dan kontak aktif terbaru.

## Fitur Utama

* **Peta Full-Bleed & Marker Clustering:** Menggunakan Leaflet 1.9.4 dan `Leaflet.markercluster` agar puluhan titik wisata, penginapan, dan waypoint jalur tetap terbaca rapi tanpa bertumpuk.
* **Panel Jelajah Mengambang & Pencarian Instan:** Pencarian global lintas kategori (shortcut `/`), filter kategori (`Wisata`, `Penginapan`, `Titik Jalur`), serta sub-filter jenis wisata, desa, dan rute trekking (**Jalur Kawah Ratu** dan **Jalur Curug Seribu**).
* **Detail Sheet & Deep Link:** Klik titik lokasi membuka kartu detail di desktop atau *bottom sheet* di ponsel lengkap dengan foto, estimasi tarif, fasilitas, tombol **Buka di Google Maps**, salin koordinat, dan salin tautan langsung (`#wisata-07`).
* **Manajer Layer & Slider Transparansi:** Aktifkan/nonaktifkan 10 layer spasial, atur transparansi zonasi secara langsung, dan muat layer berat (*Garis Kontur* serta *Zonasi*) secara asinkron.
* **Kontrol Peta Lengkap:** Pengalih peta dasar (`Topografi`, `Satelit`, `Jalan`), legenda dinamis, *Reset View*, geolokasi perangkat, layar penuh, skala metrik, dan pembacaan koordinat kursor.

## Daftar Layer Spasial (`data/`)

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

Aplikasi ini berjalan tanpa *build step* (`zero-build`). Karena data GeoJSON dimuat lewat `fetch()` dan ES Modules, jalankan melalui server HTTP lokal (bukan membuka `index.html` langsung via `file://`):

```bash
# Opsi 1: Python 3
python3 -m http.server 8080

# Opsi 2: Node.js
npx serve .
```

Lalu buka `http://localhost:8080` di browser. Anda juga dapat menjalankan proyek ini lewat ekstensi **Live Server** di VS Code / Code - OSS.

## Struktur Proyek

```text
.
├── index.html
├── vercel.json                  # Header keamanan dan cache statis Vercel
├── css/
│   └── app.css                  # Gaya antarmuka responsif dan komponen peta
├── js/
│   ├── main.js                  # Entry point, pemuatan GeoJSON, dan hash routing
│   ├── config.js                # Batas peta, basemap, metadata layer, warna zonasi
│   ├── data.js                  # Fetch & cache GeoJSON, hitung panjang garis Haversine
│   ├── icons.js                 # Ikon SVG internal bergaya konsisten
│   ├── map.js                   # Inisialisasi Leaflet, clustering, layer, kontrol peta
│   └── ui.js                    # Panel jelajah, pencarian, filter, detail sheet, legenda
├── data/                        # 10 berkas GeoJSON teroptimasi (presisi 5 desimal)
├── assets/
│   └── images/
│       ├── logo-tnghs.png       # Logo kawasan TNGHS
│       ├── LOGO_UIKA-FT.png     # Logo Fakultas Teknik UIKA Bogor
│       ├── preview.png          # Pratinjau Open Graph & README
│       ├── wisata/              # 23 foto objek wisata
│       ├── penginapan/          # 27 foto penginapan
│       └── titik-jalur/         # 15 foto titik jalur trekking
└── vendor/
    ├── leaflet/                 # Leaflet 1.9.4 (self-hosted)
    └── markercluster/           # Leaflet.markercluster 1.5.3 (self-hosted)
```

## Teknologi

* **Frontend:** HTML5, CSS3 (Custom Properties, Grid/Flexbox), JavaScript ES Modules (tanpa framework & tanpa bundler)
* **Peta & GIS:** [Leaflet 1.9.4](https://leafletjs.com/), [Leaflet.markercluster 1.5.3](https://github.com/Leaflet/Leaflet.markercluster), GeoJSON, QGIS
* **Tipografi:** [IBM Plex Sans & IBM Plex Mono](https://fonts.google.com/specimen/IBM+Plex+Sans)
* **Basemap:** [OpenTopoMap](https://opentopomap.org/), [Esri World Imagery](https://www.esri.com/), dan [OpenStreetMap](https://www.openstreetmap.org/)

## Atribusi & Lisensi

* **Kode sumber** proyek ini dirilis di bawah [Lisensi MIT](LICENSE).
* **Data spasial & peta dasar** tetap mengikuti atribusi penyedia aslinya: Balai Taman Nasional Gunung Halimun Salak (data zonasi kawasan), kontributor OpenStreetMap, OpenTopoMap, dan Esri.
* Dikembangkan oleh [rdhgstwn](https://github.com/rdhgstwn).
