import { useEffect, useMemo, useRef, useState } from "react";
import type { Map as LeafletMap, Marker } from "leaflet";
import "leaflet/dist/leaflet.css";

type Incident = {
  name: string;
  type: string;
  lat: number;
  lon: number;
};

type SpillSize = "small" | "medium" | "large";
type OilType = "light" | "heavy";

const fallbackIncidents: Incident[] = [
  { name: "Great Barrier Reef Watch", type: "Potential slick", lat: -18.2871, lon: 147.6992 },
  { name: "Singapore Shipping Lane", type: "Shipping discharge alert", lat: 1.2644, lon: 103.8200 },
  { name: "Gulf of Mexico Archive Event", type: "Historic spill site", lat: 28.7381, lon: -88.3659 },
  { name: "North Sea Monitoring Zone", type: "Offshore platform risk", lat: 58.1538, lon: 1.4720 },
];

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    const next = line[index + 1];

    if (char === '"' && inQuotes && next === '"') {
      current += '"';
      index += 1;
      continue;
    }

    if (char === '"') {
      inQuotes = !inQuotes;
      continue;
    }

    if (char === "," && !inQuotes) {
      result.push(current);
      current = "";
      continue;
    }

    current += char;
  }

  result.push(current);
  return result.map((value) => value.trim());
}

function getField(row: Record<string, string>, options: string[]): string | null {
  for (const key of options) {
    if (row[key]) {
      return row[key];
    }
  }

  return null;
}

async function loadIncidents(): Promise<Incident[]> {
  const response = await fetch("/incidents.csv");

  if (!response.ok) {
    return fallbackIncidents;
  }

  const csvText = await response.text();
  const lines = csvText.trim().split(/\r?\n/).filter(Boolean);

  if (lines.length < 2) {
    return fallbackIncidents;
  }

  const headers = parseCsvLine(lines[0]);
  const latFields = ["Latitude", "latitude", "LAT", "lat"];
  const lonFields = ["Longitude", "longitude", "LON", "lon", "lng"];
  const nameFields = ["Name", "name", "Incident", "incident", "Title", "title"];
  const typeFields = ["Type", "type", "IncidentType", "incident_type", "Category"];

  const incidents = lines
    .slice(1)
    .map((line) => {
      const values = parseCsvLine(line);
      const row = Object.fromEntries(headers.map((header, index) => [header, values[index] ?? ""]));
      const lat = Number(getField(row, latFields));
      const lon = Number(getField(row, lonFields));

      if (Number.isNaN(lat) || Number.isNaN(lon)) {
        return null;
      }

      return {
        name: getField(row, nameFields) ?? "Unnamed incident",
        type: getField(row, typeFields) ?? "Unknown type",
        lat,
        lon,
      } satisfies Incident;
    })
    .filter((incident): incident is Incident => incident !== null);

  return incidents.length > 0 ? incidents : fallbackIncidents;
}

export default function MapView() {
  const mapElementRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const markerLayerRef = useRef<Marker[]>([]);
  const impactLayerRef = useRef<ReturnType<typeof import("leaflet")>["circle"] | null>(null);

  const [incidents, setIncidents] = useState<Incident[]>(fallbackIncidents);
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [spillSize, setSpillSize] = useState<SpillSize>("medium");
  const [oilType, setOilType] = useState<OilType>("light");
  const [sourceLabel, setSourceLabel] = useState("Fallback incident set");

  useEffect(() => {
    let isMounted = true;

    loadIncidents()
      .then((rows) => {
        if (!isMounted) {
          return;
        }

        setIncidents(rows);
        setSourceLabel(rows === fallbackIncidents ? "Fallback incident set" : "Incident CSV feed");
      })
      .catch(() => {
        if (isMounted) {
          setIncidents(fallbackIncidents);
          setSourceLabel("Fallback incident set");
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function initializeMap() {
      if (!mapElementRef.current || mapRef.current) {
        return;
      }

      const leaflet = await import("leaflet");

      if (cancelled || !mapElementRef.current) {
        return;
      }

      const map = leaflet.map(mapElementRef.current).setView([20, 0], 2);

      leaflet
        .tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: "&copy; OpenStreetMap contributors",
        })
        .addTo(map);

      mapRef.current = map;
    }

    void initializeMap();

    return () => {
      cancelled = true;

      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    async function syncMarkers() {
      if (!mapRef.current) {
        return;
      }

      const leaflet = await import("leaflet");
      markerLayerRef.current.forEach((marker) => marker.remove());
      markerLayerRef.current = incidents.map((incident) => {
        const marker = leaflet.marker([incident.lat, incident.lon]).addTo(mapRef.current!);
        marker.bindPopup(
          `<strong>${incident.name}</strong><br/>Type: ${incident.type}<br/>Lat: ${incident.lat}, Lon: ${incident.lon}`,
        );
        marker.on("click", () => setSelectedIncident(incident));
        return marker;
      });
    }

    void syncMarkers();
  }, [incidents]);

  const impact = useMemo(() => {
    if (!selectedIncident) {
      return null;
    }

    let radiusMeters = 50_000;

    if (spillSize === "small") {
      radiusMeters = 20_000;
    }

    if (spillSize === "large") {
      radiusMeters = 100_000;
    }

    radiusMeters *= oilType === "heavy" ? 0.8 : 1.2;

    const coastlineAffected = Math.round((radiusMeters / 1000) * 1.7);
    const wildlifeSites = Math.max(1, Math.round(radiusMeters / 25_000));
    const cleanupCost = Math.round((radiusMeters / 1000) * 250_000);

    return {
      radiusMeters,
      coastlineAffected,
      wildlifeSites,
      cleanupCost,
    };
  }, [oilType, selectedIncident, spillSize]);

  useEffect(() => {
    async function syncImpactLayer() {
      if (!mapRef.current) {
        return;
      }

      const leaflet = await import("leaflet");

      if (impactLayerRef.current) {
        impactLayerRef.current.remove();
        impactLayerRef.current = null;
      }

      if (!selectedIncident || !impact) {
        return;
      }

      const circle = leaflet.circle([selectedIncident.lat, selectedIncident.lon], {
        radius: impact.radiusMeters,
        color: "#0f172a",
        weight: 1.5,
        fillColor: "#38bdf8",
        fillOpacity: 0.18,
      }).addTo(mapRef.current);

      impactLayerRef.current = circle;
      mapRef.current.fitBounds(circle.getBounds(), { padding: [20, 20] });
    }

    void syncImpactLayer();
  }, [impact, selectedIncident]);

  return (
    <section className="map-app-section">
      <div className="map-app-header">
        <div>
          <p className="section-kicker">Interactive map</p>
          <h2>NOAA spill incidents and impact simulation</h2>
        </div>
        <p className="map-source-label">{sourceLabel}</p>
      </div>

      <div className="map-app-layout">
        <div className="map-canvas-card">
          <div ref={mapElementRef} className="react-map-canvas" />
        </div>

        <aside className="map-sidebar-card">
          <h3>Impact simulator</h3>
          <p className="map-sidebar-copy">
            Select an incident on the map to estimate radius, coastline impact, and cleanup scale.
          </p>

          <div className="map-selected-incident">
            {selectedIncident ? (
              <>
                <strong>{selectedIncident.name}</strong>
                <span>{selectedIncident.type}</span>
                <span>
                  {selectedIncident.lat}, {selectedIncident.lon}
                </span>
              </>
            ) : (
              <span>Click a spill marker to inspect it.</span>
            )}
          </div>

          <label className="map-control">
            Spill size
            <select value={spillSize} onChange={(event) => setSpillSize(event.target.value as SpillSize)}>
              <option value="small">Small</option>
              <option value="medium">Medium</option>
              <option value="large">Large</option>
            </select>
          </label>

          <label className="map-control">
            Oil type
            <select value={oilType} onChange={(event) => setOilType(event.target.value as OilType)}>
              <option value="light">Light crude</option>
              <option value="heavy">Heavy crude</option>
            </select>
          </label>

          <div className="map-impact-results">
            <h4>Estimated impact</h4>
            <p>Radius: {impact ? `${(impact.radiusMeters / 1000).toFixed(1)} km` : "--"}</p>
            <p>Coastline affected: {impact ? `~${impact.coastlineAffected} km` : "--"}</p>
            <p>Wildlife zones at risk: {impact ? `~${impact.wildlifeSites}` : "--"}</p>
            <p>Cleanup cost: {impact ? `~$${impact.cleanupCost.toLocaleString()}` : "--"}</p>
          </div>
        </aside>
      </div>
    </section>
  );
}
