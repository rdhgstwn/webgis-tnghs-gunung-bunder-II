/**
 * Map configuration, basemaps, layer metadata, and cartographic color tokens.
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
  topo: {
    id: 'topo',
    label: 'Topografi',
    url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
    maxZoom: 17,
    attribution: 'Map data: &copy; OpenStreetMap contributors, SRTM | Style: &copy; OpenTopoMap'
  },
  sat: {
    id: 'sat',
    label: 'Satelit',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    maxZoom: 19,
    attribution: 'Tiles &copy; Esri &mdash; Esri, Maxar, Earthstar Geographics'
  },
  osm: {
    id: 'osm',
    label: 'Jalan',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap contributors'
  }
};

export const ZONASI_COLORS = {
  'Inti': '#2D6A4F',
  'Rimba': '#52B788',
  'Pemanfaatan': '#E9C46A',
  'Tradisional': '#F4A261',
  'Rehabilitasi': '#A98467',
  'Religi, Budaya dan Sejarah': '#E76F51',
  'Khusus': '#6C757D'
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

export const LAYER_COLORS = {
  sungai: '#2A6F97',
  jalan: '#E9C46A',
  jalanOutline: '#8A6412',
  track: '#B84A27',
  pemukimanFill: '#F6D565',
  pemukimanLine: '#B8911D',
  batas: '#1B4332',
  kontur: '#93613A',
  wisata: '#1D5C42',
  penginapan: '#1F5C7D',
  titik: '#B84A27'
};

export const LAYER_GROUPS = [
  { key: 'wisata', title: 'Titik Wisata & Fasilitas', icon: 'mapPin' },
  { key: 'jalur', title: 'Jalur & Prasarana', icon: 'route' },
  { key: 'zonasi', title: 'Zonasi Kawasan', icon: 'layers' },
  { key: 'batas', title: 'Batas & Permukiman', icon: 'map' }
];

export const LAYER_META = {
  wisata: {
    label: 'Objek Wisata',
    group: 'wisata',
    defaultOn: true,
    swatchType: 'point',
    color: LAYER_COLORS.wisata,
    file: 'data/objek-wisata.geojson'
  },
  penginapan: {
    label: 'Penginapan & Villa',
    group: 'wisata',
    defaultOn: true,
    swatchType: 'point',
    color: LAYER_COLORS.penginapan,
    file: 'data/penginapan.geojson'
  },
  titik: {
    label: 'Titik Jalur Trekking',
    group: 'wisata',
    defaultOn: true,
    swatchType: 'point',
    color: LAYER_COLORS.titik,
    file: 'data/titik-jalur.geojson'
  },
  track: {
    label: 'Jalur Trekking',
    group: 'jalur',
    defaultOn: true,
    swatchType: 'dashed-line',
    color: LAYER_COLORS.track,
    file: 'data/track-jalur.geojson'
  },
  jalan: {
    label: 'Jalan Utama',
    group: 'jalur',
    defaultOn: true,
    swatchType: 'road',
    color: LAYER_COLORS.jalan,
    outline: LAYER_COLORS.jalanOutline,
    file: 'data/jalan-utama.geojson'
  },
  sungai: {
    label: 'Sungai',
    group: 'jalur',
    defaultOn: true,
    swatchType: 'line',
    color: LAYER_COLORS.sungai,
    file: 'data/sungai.geojson'
  },
  kontur: {
    label: 'Garis Kontur',
    group: 'jalur',
    defaultOn: false,
    lazy: true,
    swatchType: 'thin-line',
    color: LAYER_COLORS.kontur,
    file: 'data/kontur.geojson'
  },
  zonasi: {
    label: 'Zonasi TNGHS',
    group: 'zonasi',
    defaultOn: true,
    lazy: true,
    swatchType: 'gradient',
    color: '#2D6A4F',
    file: 'data/zonasi.geojson'
  },
  batas: {
    label: 'Batas Resort II',
    group: 'batas',
    defaultOn: true,
    swatchType: 'boundary',
    color: LAYER_COLORS.batas,
    file: 'data/batas-resort.geojson'
  },
  pemukiman: {
    label: 'Permukiman',
    group: 'batas',
    defaultOn: true,
    swatchType: 'polygon',
    color: LAYER_COLORS.pemukimanFill,
    outline: LAYER_COLORS.pemukimanLine,
    file: 'data/pemukiman.geojson'
  }
};
