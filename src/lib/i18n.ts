export type Lang = "id" | "en";

const STORAGE_KEY = "rdhgstwn-webgis-lang";

export interface Dictionary {
  htmlLang: string;
  pageTitle: string;
  portfolioName: string;
  backPortfolioTitle: string;
  siteTitle: string;
  siteSubtitle: string;
  openExplorer: string;
  hideExplorer: string;
  openMenu: string;
  closeMenu: string;
  toggleThemeLight: string;
  toggleThemeDark: string;
  toggle3D: string;
  mode3DLabel: string;
  mode2DLabel: string;
  languageLabel: string;
  searchPlaceholder: string;
  searchAria: string;
  searchClear: string;
  tabExplore: string;
  tabLayers: string;
  tabInfo: string;
  catWisata: string;
  catPenginapan: string;
  catTitik: string;
  subAll: string;
  subAllVillages: string;
  subAllTrails: string;
  subWaterfall: string;
  subCampground: string;
  subLakeValley: string;
  subOther: string;
  loadingLocations: string;
  searchResults: string;
  showingCount: string;
  labelWisata: string;
  labelPenginapan: string;
  labelTitik: string;
  emptyTitle: string;
  emptyDesc: string;
  resetSearch: string;
  backToList: string;
  closeDetail: string;
  detailWisataSub: string;
  detailStayBadge: string;
  detailStaySub: string;
  detailTrailBadge: string;
  metricEntry: string;
  metricMoto: string;
  metricCar: string;
  metricWeekday: string;
  metricWeekend: string;
  metricDist: string;
  metricTime: string;
  priceNoteWisata: string;
  priceNoteStay: string;
  kvFacilities: string;
  kvCoords: string;
  kvVillage: string;
  kvAddress: string;
  kvTrail: string;
  openGmaps: string;
  copyCoords: string;
  copyLink: string;
  copiedCoords: string;
  copiedLink: string;
  copyFailed: string;
  perNight: string;
  weekendLabel: string;
  villagePrefix: string;
  layersLead: string;
  layerLoading: string;
  zonasiOpacity: string;
  groupWisata: string;
  groupJalur: string;
  groupZonasi: string;
  groupBatas: string;
  layerWisata: string;
  layerPenginapan: string;
  layerTitik: string;
  layerTrack: string;
  layerJalan: string;
  layerSungai: string;
  layerKontur: string;
  layerZonasi: string;
  layerBatas: string;
  layerPemukiman: string;
  basemapMinimal: string;
  basemapTerrain: string;
  basemapSatellite: string;
  basemapDark: string;
  legendTitle: string;
  legendZonasi: string;
  legendEmpty: string;
  zoomIn: string;
  zoomOut: string;
  resetNorth: string;
  resetView: string;
  locateMe: string;
  fullscreenEnter: string;
  fullscreenExit: string;
  fullscreenDenied: string;
  locateSuccess: string;
  locateUnsupported: string;
  locateDenied: string;
  locateFailed: string;
  locatePopupTitle: string;
  locatePopupDesc: string;
  dataLoadError: string;
  infoSummaryTitle: string;
  infoSummaryBody: string;
  infoStatsTitle: string;
  statWisata: string;
  statStay: string;
  statWaypoint: string;
  statTrack: string;
  statZonasiTotal: string;
  infoZonasiTitle: string;
  disclaimerTitle: string;
  disclaimerP1: string;
  disclaimerP2: string;
  infoFooterPrefix: string;
  infoFooterBasemap: string;
  ctxBatasDesc: string;
  ctxSungaiDesc: string;
  ctxJalanDesc: string;
  ctxTrackTitle: string;
  ctxTrackLen: string;
  ctxTrackDesc: string;
  ctxZonePrefix: string;
  ctxZoneArea: string;
  ctxZoneProv: string;
  ctxZoneMgr: string;
  ctxZoneDecree: string;
  ctxContourTitle: string;
  ctxContourElev: string;
  elevUnit: string;
  zonasiNames: Record<string, string>;
  kategoriNames: Record<string, string>;
}

export const DICTIONARY: Record<Lang, Dictionary> = {
  id: {
    htmlLang: "id",
    pageTitle: "Peta Wisata 3D & Jalur Trekking Gunung Bunder II | TNGHS",
    portfolioName: "rdhgstwn",
    backPortfolioTitle: "Kembali ke website personal rdhgstwn.vercel.app",
    siteTitle: "Gunung Bunder II",
    siteSubtitle: "TNGHS · Arsip Survei KP 2023",
    openExplorer: "Buka Panel",
    hideExplorer: "Sembunyikan Panel",
    openMenu: "Buka panel jelajah",
    closeMenu: "Tutup panel jelajah",
    toggleThemeLight: "Beralih ke mode terang",
    toggleThemeDark: "Beralih ke mode gelap",
    toggle3D: "Aktifkan atau matikan tampilan elevasi 3D Gunung Salak",
    mode3DLabel: "3D",
    mode2DLabel: "2D",
    languageLabel: "Pilih bahasa",
    searchPlaceholder: "Cari wisata, penginapan, jalur...",
    searchAria: "Cari lokasi di peta",
    searchClear: "Hapus kata kunci",
    tabExplore: "Jelajah",
    tabLayers: "Layer",
    tabInfo: "Info",
    catWisata: "Wisata",
    catPenginapan: "Penginapan",
    catTitik: "Titik Jalur",
    subAll: "Semua",
    subAllVillages: "Semua Desa",
    subAllTrails: "Semua Jalur",
    subWaterfall: "Air Terjun",
    subCampground: "Campground",
    subLakeValley: "Telaga & Lembah",
    subOther: "Kawah & Lainnya",
    loadingLocations: "Memuat data spasial...",
    searchResults: '{count} hasil untuk "{query}"',
    showingCount: "Menampilkan {count} {label}",
    labelWisata: "objek wisata",
    labelPenginapan: "penginapan & villa",
    labelTitik: "titik jalur trekking",
    emptyTitle: "Lokasi tidak ditemukan",
    emptyDesc: "Coba kata kunci lain atau reset filter untuk melihat seluruh titik di Gunung Bunder II.",
    resetSearch: "Reset pencarian",
    backToList: "Kembali ke daftar",
    closeDetail: "Tutup detail lokasi",
    detailWisataSub: "Objek Wisata · Blok Gunung Bunder II",
    detailStayBadge: "Penginapan & Villa",
    detailStaySub: "Desa {desa} · Pamijahan, Bogor",
    detailTrailBadge: "{jalur} · Titik #{urutan}",
    metricEntry: "HTM Masuk",
    metricMoto: "Parkir Motor",
    metricCar: "Parkir Mobil",
    metricWeekday: "Estimasi Weekday",
    metricWeekend: "Estimasi Weekend",
    metricDist: "Jarak Segmen",
    metricTime: "Waktu Tempuh",
    priceNoteWisata: "Tarif mengacu pada pendataan Kerja Praktik 2023 sebagai estimasi awal.",
    priceNoteStay: "Tarif mengacu pada data KP 2023. Cek tarif dan kontak terbaru di Google Maps.",
    kvFacilities: "Fasilitas",
    kvCoords: "Koordinat",
    kvVillage: "Desa",
    kvAddress: "Alamat",
    kvTrail: "Jalur",
    openGmaps: "Buka di Google Maps",
    copyCoords: "Salin koordinat",
    copyLink: "Salin tautan",
    copiedCoords: "Koordinat berhasil disalin.",
    copiedLink: "Tautan lokasi berhasil disalin.",
    copyFailed: "Gagal menyalin ke clipboard.",
    perNight: "/ mlm",
    weekendLabel: "Weekend",
    villagePrefix: "Desa",
    layersLead: "Atur lapisan spasial yang tampil di peta 2D/3D. Garis kontur dimuat otomatis saat diaktifkan.",
    layerLoading: "Memuat...",
    zonasiOpacity: "Transparansi zonasi",
    groupWisata: "Titik Wisata & Fasilitas",
    groupJalur: "Jalur & Prasarana",
    groupZonasi: "Zonasi Kawasan",
    groupBatas: "Batas & Permukiman",
    layerWisata: "Objek Wisata",
    layerPenginapan: "Penginapan & Villa",
    layerTitik: "Titik Jalur Trekking",
    layerTrack: "Jalur Trekking",
    layerJalan: "Jalan Utama",
    layerSungai: "Sungai",
    layerKontur: "Garis Kontur",
    layerZonasi: "Zonasi TNGHS",
    layerBatas: "Batas Resort II",
    layerPemukiman: "Permukiman",
    basemapMinimal: "Minimal",
    basemapTerrain: "Topografi",
    basemapSatellite: "Satelit",
    basemapDark: "Gelap",
    legendTitle: "Legenda",
    legendZonasi: "Zonasi TNGHS",
    legendEmpty: "Tidak ada layer aktif. Nyalakan layer dari tab Layer.",
    zoomIn: "Perbesar peta",
    zoomOut: "Perkecil peta",
    resetNorth: "Arahkan utara ke atas",
    resetView: "Reset kamera ke Gunung Bunder II",
    locateMe: "Temukan lokasi saya",
    fullscreenEnter: "Layar penuh",
    fullscreenExit: "Keluar layar penuh",
    fullscreenDenied: "Browser tidak mengizinkan mode layar penuh.",
    locateSuccess: "Posisi perangkat berhasil ditemukan.",
    locateUnsupported: "Perangkat tidak mendukung fitur geolokasi.",
    locateDenied: "Izin akses lokasi ditolak browser.",
    locateFailed: "Lokasi tidak dapat ditemukan. Periksa GPS/jaringan.",
    locatePopupTitle: "Lokasi Anda",
    locatePopupDesc: "Posisi berdasarkan GPS/jaringan perangkat.",
    dataLoadError: "Sebagian data GeoJSON gagal dimuat.",
    infoSummaryTitle: "Ringkasan Kawasan",
    infoSummaryBody: "WebGIS 3D ini memetakan objek wisata alam, penginapan, jalur trekking, sungai, jalan akses, serta zonasi kawasan di Blok Gunung Bunder II, Resort Gunung Salak II, Taman Nasional Gunung Halimun Salak (TNGHS), Kabupaten Bogor.",
    infoStatsTitle: "Statistik Data Terpetakan",
    statWisata: "Objek Wisata",
    statStay: "Penginapan",
    statWaypoint: "Titik Jalur",
    statTrack: "Jalur Terpetakan",
    statZonasiTotal: "Total Luas Zonasi TNGHS (SK 2016)",
    infoZonasiTitle: "Rincian Zonasi TNGHS",
    disclaimerTitle: "Catatan Arsip Kerja Praktik (2023)",
    disclaimerP1: "Proyek ini merupakan dokumentasi WebGIS hasil Kerja Praktik tahun 2023 dan bersifat independen (bukan portal resmi Balai TNGHS). Tarif tiket dan penginapan merupakan data survei 2023 sebagai estimasi awal.",
    disclaimerP2: "Untuk menjaga privasi, nomor telepon penginapan dari survei lama tidak dipublikasikan. Gunakan tombol Buka di Google Maps pada detail lokasi untuk mengecek informasi terkini.",
    infoFooterPrefix: "Dikembangkan oleh",
    infoFooterBasemap: "MapLibre GL v5 · OpenFreeMap · AWS Terrarium 3D DEM · Esri",
    ctxBatasDesc: "Batas administratif wilayah kerja resort TNGHS.",
    ctxSungaiDesc: "Aliran sungai di kawasan Blok Gunung Bunder II.",
    ctxJalanDesc: "Jalan akses utama menuju kawasan wisata Gunung Bunder II.",
    ctxTrackTitle: "Jalur Trekking",
    ctxTrackLen: "Panjang segmen",
    ctxTrackDesc: "Lintasan penjelajahan di lereng Blok Gunung Bunder II.",
    ctxZonePrefix: "Zona",
    ctxZoneArea: "Kawasan",
    ctxZoneProv: "Provinsi",
    ctxZoneMgr: "Pengelola",
    ctxZoneDecree: "SK Penetapan",
    ctxContourTitle: "Garis Kontur",
    ctxContourElev: "Elevasi",
    elevUnit: "mdpl",
    zonasiNames: {
      Inti: "Inti",
      Rimba: "Rimba",
      Pemanfaatan: "Pemanfaatan",
      Tradisional: "Tradisional",
      Rehabilitasi: "Rehabilitasi",
      "Religi, Budaya dan Sejarah": "Religi, Budaya & Sejarah",
      Khusus: "Khusus",
    },
    kategoriNames: {
      "Air Terjun": "Air Terjun",
      Campground: "Campground",
      "Telaga & Lembah": "Telaga & Lembah",
      Kawah: "Kawah",
      "Pemandian Air Panas": "Pemandian Air Panas",
    },
  },
  en: {
    htmlLang: "en",
    pageTitle: "Gunung Bunder II 3D Tourism & Trekking WebGIS | TNGHS",
    portfolioName: "rdhgstwn",
    backPortfolioTitle: "Back to rdhgstwn.vercel.app personal website",
    siteTitle: "Gunung Bunder II",
    siteSubtitle: "TNGHS · 2023 Survey Archive",
    openExplorer: "Open Panel",
    hideExplorer: "Hide Panel",
    openMenu: "Open explorer drawer",
    closeMenu: "Close explorer drawer",
    toggleThemeLight: "Switch to light mode",
    toggleThemeDark: "Switch to dark mode",
    toggle3D: "Toggle 3D Mount Salak terrain elevation",
    mode3DLabel: "3D",
    mode2DLabel: "2D",
    languageLabel: "Select language",
    searchPlaceholder: "Search sites, stays, waypoints...",
    searchAria: "Search map locations",
    searchClear: "Clear search query",
    tabExplore: "Explore",
    tabLayers: "Layers",
    tabInfo: "Info",
    catWisata: "Sites",
    catPenginapan: "Stays",
    catTitik: "Waypoints",
    subAll: "All",
    subAllVillages: "All Villages",
    subAllTrails: "All Trails",
    subWaterfall: "Waterfalls",
    subCampground: "Campgrounds",
    subLakeValley: "Lakes & Valleys",
    subOther: "Crater & Others",
    loadingLocations: "Loading spatial data...",
    searchResults: '{count} results for "{query}"',
    showingCount: "Showing {count} {label}",
    labelWisata: "tourism sites",
    labelPenginapan: "lodgings & villas",
    labelTitik: "trekking waypoints",
    emptyTitle: "No matching locations",
    emptyDesc: "Try another keyword or clear filters to explore all mapped points in Gunung Bunder II.",
    resetSearch: "Reset search",
    backToList: "Back to list",
    closeDetail: "Close location details",
    detailWisataSub: "Tourism Site · Gunung Bunder II Block",
    detailStayBadge: "Lodging & Villa",
    detailStaySub: "{desa} Village · Pamijahan, Bogor",
    detailTrailBadge: "{jalur} · Point #{urutan}",
    metricEntry: "Entry Fee",
    metricMoto: "Bike Parking",
    metricCar: "Car Parking",
    metricWeekday: "Weekday Est.",
    metricWeekend: "Weekend Est.",
    metricDist: "Segment Dist.",
    metricTime: "Est. Time",
    priceNoteWisata: "Rates reflect 2023 field internship survey data as initial estimates.",
    priceNoteStay: "Rates reflect 2023 survey data. Check latest pricing and contacts on Google Maps.",
    kvFacilities: "Facilities",
    kvCoords: "Coordinates",
    kvVillage: "Village",
    kvAddress: "Address",
    kvTrail: "Trail",
    openGmaps: "Open in Google Maps",
    copyCoords: "Copy coords",
    copyLink: "Copy link",
    copiedCoords: "Coordinates copied to clipboard.",
    copiedLink: "Location link copied to clipboard.",
    copyFailed: "Failed to copy to clipboard.",
    perNight: "/ night",
    weekendLabel: "Weekend",
    villagePrefix: "Village",
    layersLead: "Toggle spatial layers in 2D/3D view. Topographic contour lines load on demand.",
    layerLoading: "Loading...",
    zonasiOpacity: "Zoning opacity",
    groupWisata: "Tourism & Facilities",
    groupJalur: "Trails & Infrastructure",
    groupZonasi: "Park Zoning",
    groupBatas: "Boundaries & Settlements",
    layerWisata: "Tourism Sites",
    layerPenginapan: "Lodgings & Villas",
    layerTitik: "Trekking Waypoints",
    layerTrack: "Trekking Trails",
    layerJalan: "Main Access Roads",
    layerSungai: "Rivers",
    layerKontur: "Contour Lines",
    layerZonasi: "TNGHS Zoning",
    layerBatas: "Resort II Boundary",
    layerPemukiman: "Settlements",
    basemapMinimal: "Minimal",
    basemapTerrain: "Terrain",
    basemapSatellite: "Satellite",
    basemapDark: "Dark",
    legendTitle: "Legend",
    legendZonasi: "TNGHS Zoning",
    legendEmpty: "No active layers. Enable layers from the Layers tab.",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    resetNorth: "Reset compass north",
    resetView: "Reset camera to Gunung Bunder II",
    locateMe: "Find my location",
    fullscreenEnter: "Enter fullscreen",
    fullscreenExit: "Exit fullscreen",
    fullscreenDenied: "Browser blocked fullscreen mode.",
    locateSuccess: "Device location found.",
    locateUnsupported: "Geolocation is not supported on this device.",
    locateDenied: "Location permission denied.",
    locateFailed: "Unable to locate device. Check GPS or network.",
    locatePopupTitle: "Your Location",
    locatePopupDesc: "Estimated from device GPS or network.",
    dataLoadError: "Some GeoJSON layers failed to load.",
    infoSummaryTitle: "Area Overview",
    infoSummaryBody: "This 3D WebGIS maps natural tourism attractions, lodging facilities, trekking routes, rivers, access roads, and conservation zoning across Blok Gunung Bunder II, Resort Gunung Salak II, Gunung Halimun Salak National Park (TNGHS), Bogor Regency.",
    infoStatsTitle: "Mapped Dataset Metrics",
    statWisata: "Tourism Sites",
    statStay: "Lodgings",
    statWaypoint: "Waypoints",
    statTrack: "Mapped Trails",
    statZonasiTotal: "Total TNGHS Zoning Area (2016 Decree)",
    infoZonasiTitle: "TNGHS Zoning Breakdown",
    disclaimerTitle: "Field Survey Archive Note (2023)",
    disclaimerP1: "This project documents a 2023 university field internship WebGIS and is maintained independently (not an official TNGHS Park Authority portal). Ticket and stay rates reflect 2023 field surveys.",
    disclaimerP2: "For privacy, legacy phone numbers are excluded. Use Open in Google Maps on any location card for current routes, reviews, and contacts.",
    infoFooterPrefix: "Built by",
    infoFooterBasemap: "MapLibre GL v5 · OpenFreeMap · AWS Terrarium 3D DEM · Esri",
    ctxBatasDesc: "Administrative resort management boundary of TNGHS.",
    ctxSungaiDesc: "River stream within Gunung Bunder II block.",
    ctxJalanDesc: "Primary access road into Gunung Bunder II tourism area.",
    ctxTrackTitle: "Trekking Trail",
    ctxTrackLen: "Segment length",
    ctxTrackDesc: "Mapped trekking corridor on the slopes of Gunung Bunder II.",
    ctxZonePrefix: "Zone",
    ctxZoneArea: "Park",
    ctxZoneProv: "Province",
    ctxZoneMgr: "Authority",
    ctxZoneDecree: "Decree",
    ctxContourTitle: "Contour Line",
    ctxContourElev: "Elevation",
    elevUnit: "m asl",
    zonasiNames: {
      Inti: "Core",
      Rimba: "Wilderness",
      Pemanfaatan: "Utilization",
      Tradisional: "Traditional",
      Rehabilitasi: "Rehabilitation",
      "Religi, Budaya dan Sejarah": "Cultural & Heritage",
      Khusus: "Special",
    },
    kategoriNames: {
      "Air Terjun": "Waterfall",
      Campground: "Campground",
      "Telaga & Lembah": "Lake & Valley",
      Kawah: "Crater",
      "Pemandian Air Panas": "Hot Spring",
    },
  },
};

export function getInitialLang(): Lang {
  if (typeof window === "undefined") return "id";
  try {
    const params = new URLSearchParams(window.location.search);
    const paramLang = params.get("lang");
    if (paramLang === "en" || paramLang === "id") return paramLang;
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "en" || saved === "id") return saved;
  } catch {
    // Ignore storage errors
  }
  return "id";
}

export function saveLang(lang: Lang): void {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // Ignore storage errors
  }
}

export function formatTemplate(template: string, vars: Record<string, string | number>): string {
  let out = template;
  for (const [k, v] of Object.entries(vars)) {
    out = out.replaceAll(`{${k}}`, String(v));
  }
  return out;
}
