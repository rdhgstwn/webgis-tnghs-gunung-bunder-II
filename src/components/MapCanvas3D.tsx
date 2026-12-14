"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";
import maplibregl, {
  type GeoJSONSource,
  type Map as MapLibreMap,
  type Marker,
  type Popup,
} from "maplibre-gl";
import type {
  BasemapId,
  LayerKey,
  PoiItem,
  PoiType,
  SpatialDatasets,
} from "@/lib/geo";
import { escapeHTML, formatNumberID, multiLineLengthMeters } from "@/lib/geo";
import { DICTIONARY, type Lang } from "@/lib/i18n";
import {
  AWS_TERRARIUM_URL,
  getMapStyle,
  INITIAL_CENTER,
  LAYER_THEMES,
  ZONASI_COLORS,
} from "@/lib/mapStyles";
import type { Theme } from "./ThemeProvider";

export interface TelemetryData {
  lat: number;
  lng: number;
  elevation: number | null;
}

export interface MapCanvas3DHandle {
  zoomIn: () => void;
  zoomOut: () => void;
  resetNorth: () => void;
  resetView: () => void;
  flyToItem: (item: PoiItem) => void;
  locateUser: (callbacks: {
    onStart: () => void;
    onSuccess: () => void;
    onError: (msg: string) => void;
  }) => void;
}

interface MapCanvas3DProps {
  datasets: SpatialDatasets | null;
  allItems: PoiItem[];
  activeLayers: Set<LayerKey>;
  basemap: BasemapId;
  theme: Theme;
  lang: Lang;
  is3D: boolean;
  zonasiOpacity: number;
  selectedItemId: string | null;
  isPanelOpen: boolean;
  onSelectItem: (item: PoiItem) => void;
  onTelemetry: (data: TelemetryData) => void;
  onBearingChange: (bearing: number) => void;
}

const POI_TYPES: PoiType[] = ["wisata", "penginapan", "titik"];

const ZONASI_COLOR_EXPRESSION = [
  "match",
  ["get", "zona"],
  ...Object.entries(ZONASI_COLORS).flat(),
  "#78716c",
] as unknown as maplibregl.ExpressionSpecification;

export const MapCanvas3D = forwardRef<MapCanvas3DHandle, MapCanvas3DProps>(
  function MapCanvas3D(
    {
      datasets,
      allItems,
      activeLayers,
      basemap,
      theme,
      lang,
      is3D,
      zonasiOpacity,
      selectedItemId,
      isPanelOpen,
      onSelectItem,
      onTelemetry,
      onBearingChange,
    },
    ref
  ) {
    const containerRef = useRef<HTMLDivElement>(null);
    const mapRef = useRef<MapLibreMap | null>(null);
    const styleReadyRef = useRef(false);
    const markersMapRef = useRef<Map<string, Marker>>(new Map());
    const locateMarkerRef = useRef<Marker | null>(null);
    const activePopupRef = useRef<Popup | null>(null);
    const rafSyncRef = useRef<number>(0);

    // Latest refs so imperative & map event handlers never read stale closures
    const propsRef = useRef({
      datasets,
      allItems,
      activeLayers,
      theme,
      lang,
      is3D,
      zonasiOpacity,
      selectedItemId,
      isPanelOpen,
      onSelectItem,
      onTelemetry,
      onBearingChange,
    });
    propsRef.current = {
      datasets,
      allItems,
      activeLayers,
      theme,
      lang,
      is3D,
      zonasiOpacity,
      selectedItemId,
      isPanelOpen,
      onSelectItem,
      onTelemetry,
      onBearingChange,
    };

    const itemsByIdRef = useRef<Map<string, PoiItem>>(new Map());
    useEffect(() => {
      const m = new Map<string, PoiItem>();
      allItems.forEach((it) => m.set(it.id, it));
      itemsByIdRef.current = m;
    }, [allItems]);

    const clearMarkers = () => {
      markersMapRef.current.forEach((m) => m.remove());
      markersMapRef.current.clear();
    };

    const syncDomMarkers = () => {
      const map = mapRef.current;
      if (!map || !styleReadyRef.current) return;
      const { activeLayers: layers, selectedItemId: selId } = propsRef.current;

      const nextKeys = new Set<string>();
      const pendingNodes: {
        key: string;
        coords: [number, number];
        isCluster: boolean;
        poiType: PoiType;
        count?: number;
        clusterId?: number;
        item?: PoiItem;
      }[] = [];

      for (const poiType of POI_TYPES) {
        if (!layers.has(poiType)) continue;
        const sourceId = `src-${poiType}`;
        if (!map.getSource(sourceId)) continue;

        const features = map.querySourceFeatures(sourceId);
        const seenIds = new Set<string>();

        for (const f of features) {
          if (f.geometry.type !== "Point") continue;
          const coords = f.geometry.coordinates as [number, number];
          const props = f.properties as Record<string, unknown>;
          const isCluster = Boolean(props.cluster);

          if (isCluster) {
            const clusterId = Number(props.cluster_id);
            const count = Number(props.point_count);
            const key = `cluster-${poiType}-${clusterId}`;
            if (seenIds.has(key)) continue;
            seenIds.add(key);
            nextKeys.add(key);
            pendingNodes.push({
              key,
              coords,
              isCluster: true,
              poiType,
              count,
              clusterId,
            });
          } else {
            const id = String(props.id ?? "");
            if (!id) continue;
            const key = `poi-${id}`;
            if (seenIds.has(key)) continue;
            seenIds.add(key);
            const item = itemsByIdRef.current.get(id);
            if (!item) continue;
            nextKeys.add(key);
            pendingNodes.push({
              key,
              coords: [item.lng, item.lat],
              isCluster: false,
              poiType,
              item,
            });
          }
        }
      }

      // Remove stale markers
      for (const [key, marker] of markersMapRef.current.entries()) {
        if (!nextKeys.has(key)) {
          marker.remove();
          markersMapRef.current.delete(key);
        }
      }

      // Add or update active markers
      for (const node of pendingNodes) {
        const existing = markersMapRef.current.get(node.key);
        if (existing) {
          if (!node.isCluster && node.item) {
            const el = existing.getElement();
            const isSel = node.item.id === selId;
            el.classList.toggle("is-selected", isSel);
            el.style.zIndex = isSel ? "30" : "";
          }
          continue;
        }

        const el = document.createElement("button");
        el.type = "button";

        if (node.isCluster && node.clusterId !== undefined && node.count) {
          const sizeClass = node.count >= 15 ? " is-lg" : "";
          el.className = `ml-cluster-pin cluster-${node.poiType}${sizeClass}`;
          el.textContent = String(node.count);
          el.setAttribute("aria-label", `${node.count} locations cluster`);
          el.addEventListener("click", (e) => {
            e.stopPropagation();
            const src = map.getSource(`src-${node.poiType}`) as
              | GeoJSONSource
              | undefined;
            if (!src) return;
            src
              .getClusterExpansionZoom(node.clusterId!)
              .then((zoom) => {
                map.easeTo({
                  center: node.coords,
                  zoom: Math.min(zoom + 0.6, 17.5),
                  duration: 550,
                });
              })
              .catch(() => {});
          });
        } else if (node.item) {
          const item = node.item;
          const isSel = item.id === selId;

          if (item.type === "titik") {
            const trailClass =
              item.props.jalur === "Jalur Curug Seribu"
                ? "is-seribu"
                : "is-kawah";
            el.className = `ml-trail-pin ${trailClass}${isSel ? " is-selected" : ""}`;
            el.textContent = String(item.props.urutan ?? "•");
          } else {
            const typeClass =
              item.type === "wisata" ? "is-wisata" : "is-penginapan";
            el.className = `ml-photo-pin ${typeClass}${isSel ? " is-selected" : ""}`;
            const imgSpan = document.createElement("span");
            imgSpan.className = "ml-photo-pin-img";
            imgSpan.style.backgroundImage = `url("${encodeURI(item.props.gambar)}")`;
            const dotSpan = document.createElement("span");
            dotSpan.className = "ml-photo-pin-dot";
            el.appendChild(imgSpan);
            el.appendChild(dotSpan);
          }

          el.title = item.props.nama;
          el.setAttribute("aria-label", item.props.nama);
          if (isSel) el.style.zIndex = "30";

          el.addEventListener("click", (e) => {
            e.stopPropagation();
            propsRef.current.onSelectItem(item);
          });
        }

        const marker = new maplibregl.Marker({
          element: el,
          anchor: "center",
          opacityWhenCovered: 1,
        })
          .setLngLat(node.coords)
          .addTo(map);
        markersMapRef.current.set(node.key, marker);
      }
    };

    const scheduleMarkerSync = () => {
      cancelAnimationFrame(rafSyncRef.current);
      rafSyncRef.current = requestAnimationFrame(syncDomMarkers);
    };

    const mountAllSourcesAndLayers = (map: MapLibreMap) => {
      const {
        datasets: ds,
        activeLayers: layers,
        theme: th,
        is3D: terrainOn,
        zonasiOpacity: zOp,
      } = propsRef.current;

      const pal = LAYER_THEMES[th];

      // Insert fills & hillshade below basemap text labels so zoomed-in vector typography stays sharp
      const firstLabelId = map
        .getStyle()
        ?.layers?.find((l) => l.type === "symbol")?.id;

      // 1. Free AWS Terrarium 3D DEM + Subtle Architectural Hillshade
      if (!map.getSource("terrain-dem")) {
        map.addSource("terrain-dem", {
          type: "raster-dem",
          tiles: [AWS_TERRARIUM_URL],
          tileSize: 256,
          maxzoom: 14,
          encoding: "terrarium",
        });
      }
      if (!map.getSource("hillshade-dem")) {
        map.addSource("hillshade-dem", {
          type: "raster-dem",
          tiles: [AWS_TERRARIUM_URL],
          tileSize: 256,
          maxzoom: 14,
          encoding: "terrarium",
        });
      }

      if (!map.getLayer("layer-hillshade")) {
        map.addLayer(
          {
            id: "layer-hillshade",
            type: "hillshade",
            source: "hillshade-dem",
            paint: {
              "hillshade-exaggeration": terrainOn
                ? th === "dark"
                  ? 0.26
                  : 0.22
                : th === "dark"
                  ? 0.16
                  : 0.12,
              "hillshade-shadow-color": th === "dark" ? "#000000" : "#52504c",
              "hillshade-highlight-color": th === "dark" ? "#3f3f46" : "#ffffff",
              "hillshade-accent-color": th === "dark" ? "#18181b" : "#a8a29e",
            },
          },
          firstLabelId
        );
      }

      if (terrainOn) {
        map.setTerrain({ source: "terrain-dem", exaggeration: 1.22 });
      } else {
        map.setTerrain(null);
      }

      // Clean horizon sky only (no heavy ground fog that washes out zoomed-in terrain)
      try {
        map.setSky({
          "sky-color": th === "dark" ? "#0a0a0c" : "#f5f5f7",
          "horizon-color": th === "dark" ? "#161618" : "#ffffff",
          "sky-horizon-blend": 0.5,
        });
      } catch {
        // Ignore if sky not supported in older WebGL contexts
      }

      if (!ds) return;

      // 2. Zonasi TNGHS (placed below basemap labels so place names stay readable at all zooms)
      if (ds.zonasi && !map.getSource("src-zonasi")) {
        map.addSource("src-zonasi", {
          type: "geojson",
          data: ds.zonasi as unknown as maplibregl.GeoJSONSourceSpecification["data"],
        });
        map.addLayer(
          {
            id: "layer-zonasi-fill",
            type: "fill",
            source: "src-zonasi",
            layout: { visibility: layers.has("zonasi") ? "visible" : "none" },
            paint: {
              "fill-color": ZONASI_COLOR_EXPRESSION,
              "fill-opacity": zOp,
            },
          },
          firstLabelId
        );
        map.addLayer(
          {
            id: "layer-zonasi-line",
            type: "line",
            source: "src-zonasi",
            layout: { visibility: layers.has("zonasi") ? "visible" : "none" },
            paint: {
              "line-color": ZONASI_COLOR_EXPRESSION,
              "line-width": 0.9,
              "line-opacity": zOp === 0 ? 0 : Math.min(zOp + 0.28, 0.72),
            },
          },
          firstLabelId
        );
      }

      // 3. Pemukiman
      if (!map.getSource("src-pemukiman")) {
        map.addSource("src-pemukiman", {
          type: "geojson",
          data: ds.pemukiman as unknown as maplibregl.GeoJSONSourceSpecification["data"],
        });
        map.addLayer(
          {
            id: "layer-pemukiman-fill",
            type: "fill",
            source: "src-pemukiman",
            layout: { visibility: layers.has("pemukiman") ? "visible" : "none" },
            paint: {
              "fill-color": pal.pemukimanFill,
              "fill-opacity": th === "dark" ? 0.2 : 0.16,
            },
          },
          firstLabelId
        );
        map.addLayer(
          {
            id: "layer-pemukiman-line",
            type: "line",
            source: "src-pemukiman",
            layout: { visibility: layers.has("pemukiman") ? "visible" : "none" },
            paint: {
            "line-color": pal.pemukimanLine,
            "line-width": 0.85,
            "line-opacity": 0.55,
          },
        },
        firstLabelId);
      }

      // 4. Batas Resort II
      if (!map.getSource("src-batas")) {
        map.addSource("src-batas", {
          type: "geojson",
          data: ds.batas as unknown as maplibregl.GeoJSONSourceSpecification["data"],
        });
        map.addLayer({
          id: "layer-batas",
          type: "line",
          source: "src-batas",
          layout: { visibility: layers.has("batas") ? "visible" : "none" },
          paint: {
            "line-color": pal.batas,
            "line-width": 1.75,
            "line-opacity": 0.78,
            "line-dasharray": [5, 4],
          },
        });
      }

      // 5. Kontur (lazy)
      if (ds.kontur && !map.getSource("src-kontur")) {
        map.addSource("src-kontur", {
          type: "geojson",
          data: ds.kontur as unknown as maplibregl.GeoJSONSourceSpecification["data"],
        });
        map.addLayer({
          id: "layer-kontur",
          type: "line",
          source: "src-kontur",
          layout: { visibility: layers.has("kontur") ? "visible" : "none" },
          paint: {
            "line-color": pal.kontur,
            "line-width": 0.75,
            "line-opacity": th === "dark" ? 0.36 : 0.45,
          },
        });
      }

      // 6. Sungai
      if (!map.getSource("src-sungai")) {
        map.addSource("src-sungai", {
          type: "geojson",
          data: ds.sungai as unknown as maplibregl.GeoJSONSourceSpecification["data"],
        });
        map.addLayer({
          id: "layer-sungai",
          type: "line",
          source: "src-sungai",
          layout: {
            visibility: layers.has("sungai") ? "visible" : "none",
            "line-cap": "round",
            "line-join": "round",
          },
          paint: {
            "line-color": pal.sungai,
            "line-width": 1.85,
            "line-opacity": th === "dark" ? 0.74 : 0.82,
          },
        });
      }

      // 7. Jalan Utama (Architectural cased monochrome road)
      if (!map.getSource("src-jalan")) {
        map.addSource("src-jalan", {
          type: "geojson",
          data: ds.jalan as unknown as maplibregl.GeoJSONSourceSpecification["data"],
        });
        map.addLayer({
          id: "layer-jalan-casing",
          type: "line",
          source: "src-jalan",
          layout: {
            visibility: layers.has("jalan") ? "visible" : "none",
            "line-cap": "round",
            "line-join": "round",
          },
          paint: {
            "line-color": pal.jalanOutline,
            "line-width": 4.2,
            "line-opacity": 0.65,
          },
        });
        map.addLayer({
          id: "layer-jalan-inner",
          type: "line",
          source: "src-jalan",
          layout: {
            visibility: layers.has("jalan") ? "visible" : "none",
            "line-cap": "round",
            "line-join": "round",
          },
          paint: {
            "line-color": pal.jalan,
            "line-width": 2.1,
            "line-opacity": 0.96,
          },
        });
      }

      // 8. Jalur Trekking (Editorial burnt-clay / amber dashed focal trail)
      if (!map.getSource("src-track")) {
        map.addSource("src-track", {
          type: "geojson",
          data: ds.track as unknown as maplibregl.GeoJSONSourceSpecification["data"],
        });
        map.addLayer({
          id: "layer-track-glow",
          type: "line",
          source: "src-track",
          layout: {
            visibility: layers.has("track") ? "visible" : "none",
            "line-cap": "round",
            "line-join": "round",
          },
          paint: {
            "line-color": pal.track,
            "line-width": 6,
            "line-opacity": 0.16,
          },
        });
        map.addLayer({
          id: "layer-track",
          type: "line",
          source: "src-track",
          layout: {
            visibility: layers.has("track") ? "visible" : "none",
            "line-cap": "round",
            "line-join": "round",
          },
          paint: {
            "line-color": pal.track,
            "line-width": 2.8,
            "line-opacity": 0.94,
            "line-dasharray": [2.2, 2.2],
          },
        });
      }

      // 9. Clustered Point Sources (drive GPU clustering -> sleek DOM medallion pins)
      for (const poiType of POI_TYPES) {
        const srcId = `src-${poiType}`;
        if (!map.getSource(srcId)) {
          map.addSource(srcId, {
            type: "geojson",
            data: ds[poiType] as unknown as maplibregl.GeoJSONSourceSpecification["data"],
            cluster: true,
            clusterRadius: 40,
            clusterMaxZoom: 14,
          });
          // Invisible hit layer ensures MapLibre evaluates cluster tiles cleanly
          map.addLayer({
            id: `layer-seed-${poiType}`,
            type: "circle",
            source: srcId,
            layout: { visibility: layers.has(poiType) ? "visible" : "none" },
            paint: { "circle-radius": 1, "circle-opacity": 0 },
          });
        }
      }

      scheduleMarkerSync();
    };

    // Initialize MapLibre GL v5 instance once
    useEffect(() => {
      if (!containerRef.current || mapRef.current) return;

      const map = new maplibregl.Map({
        container: containerRef.current,
        style: getMapStyle(basemap),
        center: INITIAL_CENTER,
        zoom: 13.35,
        minZoom: 11,
        maxZoom: 19,
        pitch: is3D ? 42 : 0,
        bearing: is3D ? -16 : 0,
        maxPitch: 72,
        attributionControl: false,
      });

      map.addControl(new maplibregl.AttributionControl({ compact: true }), "bottom-right");

      mapRef.current = map;

      map.on("style.load", () => {
        styleReadyRef.current = true;
        clearMarkers();
        mountAllSourcesAndLayers(map);
      });

      map.on("render", scheduleMarkerSync);
      map.on("moveend", scheduleMarkerSync);
      map.on("sourcedata", (e) => {
        if (e.sourceId?.startsWith("src-") && e.isSourceLoaded) {
          scheduleMarkerSync();
        }
      });

      map.on("rotate", () => {
        propsRef.current.onBearingChange(map.getBearing());
      });

      map.on("mousemove", (e) => {
        let elev: number | null = null;
        try {
          const raw = map.queryTerrainElevation(e.lngLat);
          if (typeof raw === "number" && Number.isFinite(raw)) {
            elev = Math.round(raw);
          }
        } catch {
          elev = null;
        }
        propsRef.current.onTelemetry({
          lat: e.lngLat.lat,
          lng: e.lngLat.lng,
          elevation: elev,
        });
      });

      // Interactive context layer popups (Track, Jalan, Sungai, Zonasi, Pemukiman, Batas, Kontur)
      const clickableLayers = [
        "layer-track",
        "layer-jalan-casing",
        "layer-sungai",
        "layer-kontur",
        "layer-pemukiman-fill",
        "layer-batas",
        "layer-zonasi-fill",
      ];

      map.on("click", (e) => {
        const existingLayers = clickableLayers.filter((id) => map.getLayer(id));
        if (!existingLayers.length) return;
        const hits = map.queryRenderedFeatures(e.point, {
          layers: existingLayers,
        });
        if (!hits.length) return;

        const hit = hits[0];
        const lid = hit.layer.id;
        const p = (hit.properties || {}) as Record<string, unknown>;
        const d = DICTIONARY[propsRef.current.lang];
        let html = "";

        if (lid === "layer-track") {
          const coords =
            hit.geometry.type === "MultiLineString"
              ? hit.geometry.coordinates
              : hit.geometry.type === "LineString"
                ? [hit.geometry.coordinates]
                : [];
          const segKm = (multiLineLengthMeters(coords) / 1000)
            .toFixed(2)
            .replace(".", propsRef.current.lang === "id" ? "," : ".");
          html = `<div class="space-y-1"><h4 class="font-display text-sm font-bold">${escapeHTML(d.ctxTrackTitle)}</h4><p class="font-mono text-xs">${escapeHTML(d.ctxTrackLen)}: <strong>${segKm} km</strong></p><p class="text-xs opacity-80">${escapeHTML(d.ctxTrackDesc)}</p></div>`;
        } else if (lid === "layer-jalan-casing") {
          html = `<div class="space-y-1"><h4 class="font-display text-sm font-bold">${escapeHTML(p.nama || d.layerJalan)}</h4><p class="text-xs opacity-80">${escapeHTML(d.ctxJalanDesc)}</p></div>`;
        } else if (lid === "layer-sungai") {
          html = `<div class="space-y-1"><h4 class="font-display text-sm font-bold">${escapeHTML(p.nama || d.layerSungai)}</h4><p class="text-xs opacity-80">${escapeHTML(d.ctxSungaiDesc)}</p></div>`;
        } else if (lid === "layer-kontur") {
          html = `<div class="space-y-1"><h4 class="font-display text-sm font-bold">${escapeHTML(d.ctxContourTitle)}</h4><p class="font-mono text-xs">${escapeHTML(d.ctxContourElev)}: <strong>${escapeHTML(p.elevasi)} ${escapeHTML(d.elevUnit)}</strong></p></div>`;
        } else if (lid === "layer-pemukiman-fill") {
          html = `<div class="space-y-1"><h4 class="font-display text-sm font-bold">${escapeHTML(p.nama || d.layerPemukiman)}</h4><p class="text-xs opacity-80">${escapeHTML(p.keterangan || "")}</p></div>`;
        } else if (lid === "layer-batas") {
          html = `<div class="space-y-1"><h4 class="font-display text-sm font-bold">${escapeHTML(p.nama || d.layerBatas)}</h4><p class="text-xs opacity-80">${escapeHTML(d.ctxBatasDesc)}</p></div>`;
        } else if (lid === "layer-zonasi-fill") {
          const zKey = String(p.zona || "");
          const zLabel = d.zonasiNames[zKey] || zKey;
          const color = ZONASI_COLORS[zKey] || "#78716c";
          const ha = p.luas_ha ? formatNumberID(Number(p.luas_ha), 1) : "-";
          html = `<div class="space-y-1.5">
            <h4 class="font-display text-sm font-bold">${escapeHTML(d.ctxZonePrefix)} ${escapeHTML(zLabel)}</h4>
            <p class="flex items-center gap-1.5 font-mono text-xs"><span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:${color}"></span>${ha} ha</p>
            <div class="border-t border-border pt-1.5 text-[11px] space-y-0.5 opacity-85">
              <div><strong>${escapeHTML(d.ctxZoneArea)}:</strong> ${escapeHTML(p.kawasan)}</div>
              <div><strong>${escapeHTML(d.ctxZoneMgr)}:</strong> ${escapeHTML(p.pengelola)}</div>
              <div><strong>${escapeHTML(d.ctxZoneDecree)}:</strong> ${escapeHTML(p.sk_penetapan)}</div>
            </div>
          </div>`;
        }

        if (html) {
          activePopupRef.current?.remove();
          activePopupRef.current = new maplibregl.Popup({
            closeButton: true,
            maxWidth: "260px",
          })
            .setLngLat(e.lngLat)
            .setHTML(html)
            .addTo(map);
        }
      });

      return () => {
        cancelAnimationFrame(rafSyncRef.current);
        activePopupRef.current?.remove();
        locateMarkerRef.current?.remove();
        clearMarkers();
        map.remove();
        mapRef.current = null;
        styleReadyRef.current = false;
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Switch basemap style cleanly (disable terrain before setStyle to avoid v5 shader diff race)
    const prevBasemapRef = useRef<BasemapId>(basemap);
    useEffect(() => {
      const map = mapRef.current;
      if (!map || prevBasemapRef.current === basemap) return;
      prevBasemapRef.current = basemap;
      styleReadyRef.current = false;
      clearMarkers();
      if (map.isStyleLoaded()) {
        try {
          map.setTerrain(null);
        } catch {
          // Ignore if terrain is not active yet
        }
      }
      map.setStyle(getMapStyle(basemap), { diff: false });
    }, [basemap]);

    // Mount datasets as they finish loading (initial core + async zonasi + lazy kontur)
    useEffect(() => {
      const map = mapRef.current;
      if (!map || !styleReadyRef.current || !datasets) return;
      mountAllSourcesAndLayers(map);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [datasets]);

    // Sync 3D Terrain toggle & smooth camera pitch
    const prev3DRef = useRef(is3D);
    useEffect(() => {
      const map = mapRef.current;
      if (!map || !styleReadyRef.current) return;
      if (is3D) {
        if (map.getSource("terrain-dem")) {
          map.setTerrain({ source: "terrain-dem", exaggeration: 1.22 });
        }
        if (map.getLayer("layer-hillshade")) {
          map.setPaintProperty(
            "layer-hillshade",
            "hillshade-exaggeration",
            theme === "dark" ? 0.26 : 0.22
          );
        }
        if (!prev3DRef.current) {
          map.easeTo({ pitch: 46, bearing: -16, duration: 750 });
        }
      } else {
        map.setTerrain(null);
        if (map.getLayer("layer-hillshade")) {
          map.setPaintProperty(
            "layer-hillshade",
            "hillshade-exaggeration",
            theme === "dark" ? 0.16 : 0.12
          );
        }
        if (prev3DRef.current) {
          map.easeTo({ pitch: 0, bearing: 0, duration: 650 });
        }
      }
      prev3DRef.current = is3D;
    }, [is3D, theme]);

    // Sync layer visibility & zonasi opacity & theme paint colors
    useEffect(() => {
      const map = mapRef.current;
      if (!map || !styleReadyRef.current) return;

      const pal = LAYER_THEMES[theme];
      const vis = (k: LayerKey) => (activeLayers.has(k) ? "visible" : "none");

      const setVis = (layerId: string, key: LayerKey) => {
        if (map.getLayer(layerId)) {
          map.setLayoutProperty(layerId, "visibility", vis(key));
        }
      };

      setVis("layer-zonasi-fill", "zonasi");
      setVis("layer-zonasi-line", "zonasi");
      setVis("layer-pemukiman-fill", "pemukiman");
      setVis("layer-pemukiman-line", "pemukiman");
      setVis("layer-batas", "batas");
      setVis("layer-kontur", "kontur");
      setVis("layer-sungai", "sungai");
      setVis("layer-jalan-casing", "jalan");
      setVis("layer-jalan-inner", "jalan");
      setVis("layer-track-glow", "track");
      setVis("layer-track", "track");
      setVis("layer-seed-wisata", "wisata");
      setVis("layer-seed-penginapan", "penginapan");
      setVis("layer-seed-titik", "titik");

      if (map.getLayer("layer-zonasi-fill")) {
        map.setPaintProperty("layer-zonasi-fill", "fill-opacity", zonasiOpacity);
      }
      if (map.getLayer("layer-zonasi-line")) {
        map.setPaintProperty(
          "layer-zonasi-line",
          "line-opacity",
          zonasiOpacity === 0 ? 0 : Math.min(zonasiOpacity + 0.28, 0.72)
        );
      }
      if (map.getLayer("layer-batas")) {
        map.setPaintProperty("layer-batas", "line-color", pal.batas);
      }
      if (map.getLayer("layer-sungai")) {
        map.setPaintProperty("layer-sungai", "line-color", pal.sungai);
      }
      if (map.getLayer("layer-jalan-casing")) {
        map.setPaintProperty("layer-jalan-casing", "line-color", pal.jalanOutline);
      }
      if (map.getLayer("layer-jalan-inner")) {
        map.setPaintProperty("layer-jalan-inner", "line-color", pal.jalan);
      }
      if (map.getLayer("layer-track")) {
        map.setPaintProperty("layer-track", "line-color", pal.track);
      }
      if (map.getLayer("layer-track-glow")) {
        map.setPaintProperty("layer-track-glow", "line-color", pal.track);
      }
      if (map.getLayer("layer-kontur")) {
        map.setPaintProperty("layer-kontur", "line-color", pal.kontur);
      }
      if (map.getLayer("layer-hillshade")) {
        map.setPaintProperty(
          "layer-hillshade",
          "hillshade-exaggeration",
          is3D ? (theme === "dark" ? 0.26 : 0.22) : theme === "dark" ? 0.16 : 0.12
        );
      }

      scheduleMarkerSync();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeLayers, zonasiOpacity, theme, selectedItemId]);

    useImperativeHandle(ref, () => ({
      zoomIn: () => mapRef.current?.zoomIn({ duration: 280 }),
      zoomOut: () => mapRef.current?.zoomOut({ duration: 280 }),
      resetNorth: () =>
        mapRef.current?.easeTo({ bearing: 0, duration: 500 }),
      resetView: () => {
        const map = mapRef.current;
        if (!map) return;
        const desktop = window.innerWidth >= 860;
        map.easeTo({
          center: INITIAL_CENTER,
          zoom: desktop ? 13.35 : 12.8,
          pitch: propsRef.current.is3D ? 42 : 0,
          bearing: propsRef.current.is3D ? -16 : 0,
          padding: {
            top: 84,
            bottom: 64,
            left: desktop && propsRef.current.isPanelOpen ? 390 : 24,
            right: 24,
          },
          duration: 850,
        });
      },
      flyToItem: (item: PoiItem) => {
        const map = mapRef.current;
        if (!map) return;
        const desktop = window.innerWidth >= 860;
        map.flyTo({
          center: [item.lng, item.lat],
          zoom: Math.max(map.getZoom(), 15.6),
          pitch: propsRef.current.is3D ? 46 : 0,
          bearing: propsRef.current.is3D ? -14 : 0,
          padding: {
            top: 84,
            bottom: desktop ? 64 : Math.round(window.innerHeight * 0.48),
            left: desktop ? 390 : 20,
            right: 20,
          },
          duration: 900,
          essential: true,
        });
      },
      locateUser: ({ onStart, onSuccess, onError }) => {
        const d = DICTIONARY[propsRef.current.lang];
        if (!navigator.geolocation) {
          onError(d.locateUnsupported);
          return;
        }
        onStart();
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const map = mapRef.current;
            if (!map) return;
            const lngLat: [number, number] = [
              pos.coords.longitude,
              pos.coords.latitude,
            ];
            locateMarkerRef.current?.remove();
            const dot = document.createElement("div");
            dot.className =
              "h-4 w-4 rounded-full border-[3px] border-bg bg-live shadow-[0_0_0_6px_rgba(22,163,74,0.22)]";
            locateMarkerRef.current = new maplibregl.Marker({ element: dot })
              .setLngLat(lngLat)
              .setPopup(
                new maplibregl.Popup({ offset: 12 }).setHTML(
                  `<h4 class="font-display text-sm font-bold">${escapeHTML(d.locatePopupTitle)}</h4><p class="text-xs opacity-80 mt-0.5">${escapeHTML(d.locatePopupDesc)}</p>`
                )
              )
              .addTo(map);
            map.flyTo({
              center: lngLat,
              zoom: 15.6,
              pitch: propsRef.current.is3D ? 45 : 0,
              duration: 900,
            });
            onSuccess();
          },
          (err) => {
            if (err.code === err.PERMISSION_DENIED) {
              onError(d.locateDenied);
            } else {
              onError(d.locateFailed);
            }
          },
          { enableHighAccuracy: true, timeout: 10000 }
        );
      },
    }));

    return (
      <main
        aria-label="Interactive 3D Map of Blok Gunung Bunder II"
        className="fixed inset-0 z-0"
      >
        <div ref={containerRef} className="h-full w-full" />
      </main>
    );
  }
);
