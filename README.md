# Peta Wisata Interaktif TNGHS: Blok Gunung Bunder II

![Leaflet](https://img.shields.io/badge/Leaflet-1.9.4-199900?style=flat-square&logo=leaflet&logoColor=white)
![Data](https://img.shields.io/badge/Data-GeoJSON-2D6A4F?style=flat-square)
![Build](https://img.shields.io/badge/Architecture-Zero--Build%20ES%20Modules-1F5C7D?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-blue?style=flat-square)

WebGIS statis untuk menampilkan sebaran objek wisata alam, fasilitas penginapan, jalur trekking, dan zonasi kawasan di **Blok Gunung Bunder II, Resort Gunung Salak II, Taman Nasional Gunung Halimun Salak (TNGHS)**, Kabupaten Bogor, Jawa Barat.

**[Buka Live Demo](https://webgis-tnghs-gunung-bunder-ii.vercel.app/)** · **[Website Personal (rdhgstwn.dev)](https://rdhgstwn.dev)**

![Pratinjau WebGIS TNGHS Blok Gunung Bunder II](assets/images/preview.png)

## Latar Belakang & Catatan Arsip

* **Asal Data:** Proyek ini mendokumentasikan hasil **Kerja Praktik (KP) tahun 2023** yang diolah dari data survei lapangan dan QGIS menjadi aplikasi WebGIS interaktif.
* **Status Independen:** Repositori ini merupakan arsip dan portofolio pribadi, bukan portal operasional resmi Balai Taman Nasional Gunung Halimun Salak.
* **Estimasi Tarif (2023):** Informasi HTM wisata dan tarif penginapan mengacu pada pendataan tahun 2023. Gunakan sebagai referensi awal karena tarif di lapangan dapat berubah sewaktu-waktu.
* **Privasi Kontak:** Nomor telepon penginapan dari hasil survei lama sengaja dihapus dari repositori publik ini. Pengunjung dapat memakai tombol **Buka di Google Maps** pada panel detail lokasi untuk melihat rute, ulasan, dan kontak aktif terbaru.

## Fitur Utama

* **Design System Terpadu (`rdhgstwn.dev`):** Mengadopsi bahasa visual *Warm Alabaster* (Light) dan *Matte Obsidian* (Dark) dengan panel *liquid glass*, tipografi **Bricolage Grotesque + Geist + Geist Mono**, tombol pill monokrom, serta micro-bar ekosistem `← rdhgstwn.dev`.
* **Light & Dark Mode + Basemap Adaptif:** Pengalih tema tersinkronisasi otomatis antara peta dasar **Minimal** (*Esri Light Gray Canvas*) dan **Gelap** (*Esri Dark Gray Canvas*), dilengkapi pilihan **Topografi** (*Esri World Topo*) dan **Satelit** (*Esri World Imagery*).
* **Antarmuka Bilingual (`ID / EN`):** Pengalih bahasa antarmuka instan (tersimpan di `localStorage` dan mendukung parameter `?lang=id|en` serta `?theme=light|dark`).
* **Kartografi Arsitektural Modern:** Palet layer desaturasi yang bersih untuk zonasi, permukiman, jalan akses, sungai, dan jalur trekking, lengkap dengan marker medali foto bulat dan cluster monokrom.
* **Unified Explorer/Detail Panel & Mobile Bottom Sheet:** Klik lokasi di desktop mengganti isi panel menjadi tampilan detail (`← Kembali ke daftar`) agar kanvas peta tetap lapang; di ponsel tampil sebagai *bottom sheet* dengan gesture *swipe-to-dismiss* dan deep link (`#wisata-07`).
* **Manajer Layer & Pencarian Instan:** Pencarian global lintas kategori (shortcut `/`), filter kategori & sub-filter, slider transparansi zonasi, lazy-loading untuk layer berat (*Garis Kontur* & *Zonasi*), geolokasi perangkat, skala metrik, dan koordinat kursor.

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
│   └── app.css                  # Design tokens Light/Dark, liquid glass, dan layout responsif
├── js/
│   ├── main.js                  # Entry point, sinkronisasi tema/bahasa, pemuatan GeoJSON, hash routing
│   ├── i18n.js                  # Kamus antarmuka bilingual ID / EN
│   ├── config.js                # Batas peta, 4 basemap Esri, metadata layer, palet kartografi Light/Dark
│   ├── data.js                  # Fetch & cache GeoJSON, hitung panjang garis Haversine
│   ├── icons.js                 # Ikon SVG internal bergaya konsisten
│   ├── map.js                   # Inisialisasi Leaflet, clustering, layer adaptif tema, kontrol peta
│   └── ui.js                    # Unified Explorer/Detail view, pencarian, filter, bottom sheet swipe, legenda
├── data/                        # 10 berkas GeoJSON teroptimasi (presisi 5 desimal)
├── assets/
│   └── images/
│       ├── logo-tnghs.png       # Logo kawasan TNGHS
│       ├── LOGO_UIKA-FT.png     # Logo Fakultas Teknik UIKA Bogor
│       ├── preview.png          # Pratinjau Open Graph & README (1200×630)
│       ├── wisata/              # 23 foto objek wisata
│       ├── penginapan/          # 27 foto penginapan
│       └── titik-jalur/         # 15 foto titik jalur trekking
└── vendor/
    ├── leaflet/                 # Leaflet 1.9.4 (self-hosted)
    └── markercluster/           # Leaflet.markercluster 1.5.3 (self-hosted)
```

## Teknologi

* **Frontend:** HTML5, CSS3 (Custom Properties, Light/Dark Tokens, Liquid Glass), JavaScript ES Modules (tanpa framework & tanpa bundler)
* **Peta & GIS:** [Leaflet 1.9.4](https://leafletjs.com/), [Leaflet.markercluster 1.5.3](https://github.com/Leaflet/Leaflet.markercluster), GeoJSON, QGIS
* **Tipografi:** [Bricolage Grotesque](https://fonts.google.com/specimen/Bricolage+Grotesque), [Geist](https://fonts.google.com/specimen/Geist), dan [Geist Mono](https://fonts.google.com/specimen/Geist+Mono)
* **Basemap:** Esri World Light Gray Canvas, Esri World Dark Gray Canvas, Esri World Topographic Map, dan Esri World Imagery

## Atribusi & Lisensi

* **Kode sumber** proyek ini dirilis di bawah [Lisensi MIT](LICENSE).
* **Data spasial & peta dasar** tetap mengikuti atribusi penyedia aslinya: Balai Taman Nasional Gunung Halimun Salak (data zonasi kawasan) dan Esri / kontributor peta.
* Dikembangkan oleh [Ridho Gustiawan](https://rdhgstwn.dev) ([@rdhgstwn](https://github.com/rdhgstwn)).
