import type { StyleSpecification } from "maplibre-gl";
import type { BasemapId, LayerKey } from "./geo";
import type { Dictionary } from "./i18n";

export const INITIAL_CENTER: [number, number] = [106.6935, -6.6975];
export const INITIAL_BOUNDS: [[number, number], [number, number]] = [
  [106.6725, -6.7195],
  [106.7165, -6.6765],
];

// Free, zero-API-key AWS Terrarium elevation DEM (high-res z14 over Gunung Salak)
export const AWS_TERRARIUM_URL =
  "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png";

export const ZONASI_COLORS: Record<string, string> = {
  Inti: "#476b5e",
  Rimba: "#6e8c80",
  Pemanfaatan: "#b5a27d",
  Tradisional: "#b88b68",
  Rehabilitasi: "#8c7e74",
  "Religi, Budaya dan Sejarah": "#a86b5e",
  Khusus: "#78716c",
};

export const ZONASI_ORDER = [
  "Inti",
  "Rimba",
  "Pemanfaatan",
  "Tradisional",
  "Rehabilitasi",
  "Religi, Budaya dan Sejarah",
  "Khusus",
] as const;

export const LAYER_THEMES = {
  light: {
    sungai: "#56809e",
    jalan: "#ffffff",
    jalanOutline: "#57534e",
    track: "#c2593a",
    pemukimanFill: "#a8a29e",
    pemukimanLine: "#78716c",
    batas: "#1c1917",
    kontur: "#8a7f74",
  },
  dark: {
    sungai: "#60a5fa",
    jalan: "#3f3f46",
    jalanOutline: "#a1a1aa",
    track: "#fb923c",
    pemukimanFill: "#78716c",
    pemukimanLine: "#a8a29e",
    batas: "#e7e5e4",
    kontur: "#78716c",
  },
} as const;

export interface LayerMetaItem {
  key: LayerKey;
  labelKey: keyof Dictionary;
  group: "wisata" | "jalur" | "zonasi" | "batas";
  defaultOn: boolean;
  lazy?: boolean;
  swatchType:
    | "point"
    | "line"
    | "thin-line"
    | "dashed-line"
    | "road"
    | "boundary"
    | "polygon"
    | "gradient";
  color: string;
  outline?: string;
  file: string;
}

export const LAYER_GROUPS: {
  key: "wisata" | "jalur" | "zonasi" | "batas";
  titleKey: keyof Dictionary;
}[] = [
  { key: "wisata", titleKey: "groupWisata" },
  { key: "jalur", titleKey: "groupJalur" },
  { key: "zonasi", titleKey: "groupZonasi" },
  { key: "batas", titleKey: "groupBatas" },
];

export const LAYER_META: Record<LayerKey, LayerMetaItem> = {
  wisata: {
    key: "wisata",
    labelKey: "layerWisata",
    group: "wisata",
    defaultOn: true,
    swatchType: "point",
    color: "#2e6b53",
    file: "/data/objek-wisata.geojson",
  },
  penginapan: {
    key: "penginapan",
    labelKey: "layerPenginapan",
    group: "wisata",
    defaultOn: true,
    swatchType: "point",
    color: "#3f6b8a",
    file: "/data/penginapan.geojson",
  },
  titik: {
    key: "titik",
    labelKey: "layerTitik",
    group: "wisata",
    defaultOn: true,
    swatchType: "point",
    color: "#c2593a",
    file: "/data/titik-jalur.geojson",
  },
  track: {
    key: "track",
    labelKey: "layerTrack",
    group: "jalur",
    defaultOn: true,
    swatchType: "dashed-line",
    color: "#c2593a",
    file: "/data/track-jalur.geojson",
  },
  jalan: {
    key: "jalan",
    labelKey: "layerJalan",
    group: "jalur",
    defaultOn: true,
    swatchType: "road",
    color: "#faf9f7",
    outline: "#57534e",
    file: "/data/jalan-utama.geojson",
  },
  sungai: {
    key: "sungai",
    labelKey: "layerSungai",
    group: "jalur",
    defaultOn: true,
    swatchType: "line",
    color: "#56809e",
    file: "/data/sungai.geojson",
  },
  kontur: {
    key: "kontur",
    labelKey: "layerKontur",
    group: "jalur",
    defaultOn: false,
    lazy: true,
    swatchType: "thin-line",
    color: "#8a7f74",
    file: "/data/kontur.geojson",
  },
  zonasi: {
    key: "zonasi",
    labelKey: "layerZonasi",
    group: "zonasi",
    defaultOn: true,
    lazy: true,
    swatchType: "gradient",
    color: "#476b5e",
    file: "/data/zonasi.geojson",
  },
  batas: {
    key: "batas",
    labelKey: "layerBatas",
    group: "batas",
    defaultOn: true,
    swatchType: "boundary",
    color: "#1c1917",
    file: "/data/batas-resort.geojson",
  },
  pemukiman: {
    key: "pemukiman",
    labelKey: "layerPemukiman",
    group: "batas",
    defaultOn: true,
    swatchType: "polygon",
    color: "#a8a29e",
    outline: "#78716c",
    file: "/data/pemukiman.geojson",
  },
};

export const BASEMAP_LIST: { id: BasemapId; labelKey: keyof Dictionary }[] = [
  { id: "minimal", labelKey: "basemapMinimal" },
  { id: "terrain", labelKey: "basemapTerrain" },
  { id: "satellite", labelKey: "basemapSatellite" },
  { id: "dark", labelKey: "basemapDark" },
];

export function getMapStyle(basemap: BasemapId): string | StyleSpecification {
  if (basemap === "minimal") {
    // Crisp 60fps OpenFreeMap Positron Vector Style (zero API key)
    return "https://tiles.openfreemap.org/styles/positron";
  }

  if (basemap === "dark") {
    return {
      version: 8,
      sources: {
        "esri-dark-base": {
          type: "raster",
          tiles: [
            "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}",
          ],
          tileSize: 256,
          maxzoom: 16,
          attribution: "Tiles &copy; Esri Dark Gray Canvas",
        },
        "esri-dark-ref": {
          type: "raster",
          tiles: [
            "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}",
          ],
          tileSize: 256,
          maxzoom: 16,
        },
      },
      layers: [
        {
          id: "bg",
          type: "background",
          paint: { "background-color": "#0d0e10" },
        },
        {
          id: "esri-dark-base-layer",
          type: "raster",
          source: "esri-dark-base",
          paint: {
            "raster-brightness-max": 0.92,
            "raster-contrast": 0.08,
          },
        },
        {
          id: "esri-dark-ref-layer",
          type: "raster",
          source: "esri-dark-ref",
          paint: { "raster-opacity": 0.85 },
        },
      ],
    };
  }

  if (basemap === "terrain") {
    return {
      version: 8,
      sources: {
        "esri-topo": {
          type: "raster",
          tiles: [
            "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}",
          ],
          tileSize: 256,
          maxzoom: 18,
          attribution: "Tiles &copy; Esri World Topographic",
        },
      },
      layers: [
        {
          id: "bg",
          type: "background",
          paint: { "background-color": "#efede8" },
        },
        {
          id: "esri-topo-layer",
          type: "raster",
          source: "esri-topo",
          paint: {
            "raster-saturation": -0.32,
            "raster-contrast": 0.04,
          },
        },
      ],
    };
  }

  // Satellite (Esri World Imagery + crisp reference labels)
  return {
    version: 8,
    sources: {
      "esri-sat": {
        type: "raster",
        tiles: [
          "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        ],
        tileSize: 256,
        maxzoom: 18,
        attribution: "Tiles &copy; Esri, Maxar, Earthstar Geographics",
      },
      "esri-sat-ref": {
        type: "raster",
        tiles: [
          "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
        ],
        tileSize: 256,
        maxzoom: 18,
      },
    },
    layers: [
      {
        id: "bg",
        type: "background",
        paint: { "background-color": "#0c110e" },
      },
      {
        id: "esri-sat-layer",
        type: "raster",
        source: "esri-sat",
      },
      {
        id: "esri-sat-ref-layer",
        type: "raster",
        source: "esri-sat-ref",
        paint: { "raster-opacity": 0.85 },
      },
    ],
  };
}
