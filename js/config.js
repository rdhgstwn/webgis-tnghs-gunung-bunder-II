/**
 * Map configuration, editorial basemaps (free, zero-API-key Esri Gray/Topo/Imagery),
 * layer metadata, and refined desaturated architectural cartographic tokens.
 */

// Focused bounds covering Blok Gunung Bunder II (Wisata, Penginapan, and Trekking Trails)
export const INITIAL_BOUNDS = [
  [-6.7195, 106.6725],
  [-6.6765, 106.7165]
];

export const MAP_OPTIONS = {
  zoomControl: false,
  minZoom: 11,
  maxZoom: 19,
  preferCanvas: true
};

export const BASEMAPS = {
  light: {
    id: 'light',
    labelKey: 'basemapLight',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}',
    referenceUrl: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}',
    maxNativeZoom: 16,
    maxZoom: 19,
    attribution: 'Tiles &copy; Esri &mdash; Light Gray Canvas'
  },
  topo: {
    id: 'topo',
    labelKey: 'basemapTopo',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
    maxNativeZoom: 18,
    maxZoom: 19,
    attribution: 'Tiles &copy; Esri &mdash; World Topographic Map'
  },
  sat: {
    id: 'sat',
    labelKey: 'basemapSat',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    maxNativeZoom: 18,
    maxZoom: 19,
    attribution: 'Tiles &copy; Esri, Maxar, Earthstar Geographics'
  },
  dark: {
    id: 'dark',
    labelKey: 'basemapDark',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
    referenceUrl: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}',
    maxNativeZoom: 16,
    maxZoom: 19,
    attribution: 'Tiles &copy; Esri &mdash; Dark Gray Canvas'
  }
};

// Muted mineral/architectural zoning palette (refined, low visual noise)
export const ZONASI_COLORS = {
  'Inti': '#476b5e',
  'Rimba': '#6e8c80',
  'Pemanfaatan': '#b5a27d',
  'Tradisional': '#b88b68',
  'Rehabilitasi': '#8c7e74',
  'Religi, Budaya dan Sejarah': '#a86b5e',
  'Khusus': '#78716c'
};

export const ZONASI_ORDER = [
  'Inti',
  'Rimba',
  'Pemanfaatan',
  'Tradisional',
  'Rehabilitasi',
  'Religi, Budaya dan Sejarah',
  'Khusus'
];

// Theme-aware architectural cartographic colors
export const LAYER_THEMES = {
  light: {
    sungai: '#56809e',
    jalan: '#ffffff',
    jalanOutline: '#57534e',
    track: '#c2593a',
    pemukimanFill: '#a8a29e',
    pemukimanLine: '#78716c',
    batas: '#1c1917',
    kontur: '#8a7f74',
    locate: '#0b0b0c'
  },
  dark: {
    sungai: '#60a5fa',
    jalan: '#3f3f46',
    jalanOutline: '#a1a1aa',
    track: '#fb923c',
    pemukimanFill: '#78716c',
    pemukimanLine: '#a8a29e',
    batas: '#e7e5e4',
    kontur: '#78716c',
    locate: '#f5f4f0'
  }
};

// Swatch & marker accent tokens (restrained editorial tones)
export const LAYER_COLORS = {
  sungai: '#56809e',
  jalan: '#f5f4f0',
  jalanOutline: '#57534e',
  track: '#c2593a',
  pemukimanFill: '#a8a29e',
  pemukimanLine: '#78716c',
  batas: '#292524',
  kontur: '#8a7f74',
  wisata: '#2e6b53',
  penginapan: '#3f6b8a',
  titik: '#c2593a'
};

export const LAYER_GROUPS = [
  { key: 'wisata', titleKey: 'groupWisata', icon: 'mapPin' },
  { key: 'jalur', titleKey: 'groupJalur', icon: 'route' },
  { key: 'zonasi', titleKey: 'groupZonasi', icon: 'layers' },
  { key: 'batas', titleKey: 'groupBatas', icon: 'map' }
];

export const LAYER_META = {
  wisata: {
    labelKey: 'layerWisata',
    group: 'wisata',
    defaultOn: true,
    swatchType: 'point',
    color: LAYER_COLORS.wisata,
    file: 'data/objek-wisata.geojson'
  },
  penginapan: {
    labelKey: 'layerPenginapan',
    group: 'wisata',
    defaultOn: true,
    swatchType: 'point',
    color: LAYER_COLORS.penginapan,
    file: 'data/penginapan.geojson'
  },
  titik: {
    labelKey: 'layerTitik',
    group: 'wisata',
    defaultOn: true,
    swatchType: 'point',
    color: LAYER_COLORS.titik,
    file: 'data/titik-jalur.geojson'
  },
  track: {
    labelKey: 'layerTrack',
    group: 'jalur',
    defaultOn: true,
    swatchType: 'dashed-line',
    color: LAYER_COLORS.track,
    file: 'data/track-jalur.geojson'
  },
  jalan: {
    labelKey: 'layerJalan',
    group: 'jalur',
    defaultOn: true,
    swatchType: 'road',
    color: LAYER_COLORS.jalan,
    outline: LAYER_COLORS.jalanOutline,
    file: 'data/jalan-utama.geojson'
  },
  sungai: {
    labelKey: 'layerSungai',
    group: 'jalur',
    defaultOn: true,
    swatchType: 'line',
    color: LAYER_COLORS.sungai,
    file: 'data/sungai.geojson'
  },
  kontur: {
    labelKey: 'layerKontur',
    group: 'jalur',
    defaultOn: false,
    lazy: true,
    swatchType: 'thin-line',
    color: LAYER_COLORS.kontur,
    file: 'data/kontur.geojson'
  },
  zonasi: {
    labelKey: 'layerZonasi',
    group: 'zonasi',
    defaultOn: true,
    lazy: true,
    swatchType: 'gradient',
    color: '#476b5e',
    file: 'data/zonasi.geojson'
  },
  batas: {
    labelKey: 'layerBatas',
    group: 'batas',
    defaultOn: true,
    swatchType: 'boundary',
    color: LAYER_COLORS.batas,
    file: 'data/batas-resort.geojson'
  },
  pemukiman: {
    labelKey: 'layerPemukiman',
    group: 'batas',
    defaultOn: true,
    swatchType: 'polygon',
    color: LAYER_COLORS.pemukimanFill,
    outline: LAYER_COLORS.pemukimanLine,
    file: 'data/pemukiman.geojson'
  }
};
