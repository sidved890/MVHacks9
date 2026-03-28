import { useMemo, useState } from "react";
import incidentsCsvRaw from "../../incidents.csv?raw";

type ThreatLevel = "High Confidence" | "Medium Confidence" | "Low Confidence";

type IncidentRecord = {
  id: string;
  openDate: string;
  name: string;
  location: string;
  lat: number;
  lon: number;
  threat: string;
  commodity: string;
  maxPotentialReleaseGallons: number;
  description: string;
  confidence: ThreatLevel;
  ageLabel: string;
  ageDays: number;
  hazardRadiusNm: number;
};

type PortOption = {
  id: string;
  name: string;
  lat: number;
  lon: number;
};

type Waypoint = {
  label: string;
  lat: number;
  lon: number;
};

const portOptions: PortOption[] = [
  { id: "boston", name: "Boston, MA", lat: 42.3601, lon: -71.0589 },
  { id: "new-york", name: "New York, NY", lat: 40.7128, lon: -74.006 },
  { id: "norfolk", name: "Norfolk, VA", lat: 36.8508, lon: -76.2859 },
  { id: "charleston", name: "Charleston, SC", lat: 32.7765, lon: -79.9311 },
  { id: "miami", name: "Miami, FL", lat: 25.7617, lon: -80.1918 },
  { id: "new-orleans", name: "New Orleans, LA", lat: 29.95, lon: -90.07 },
  { id: "galveston", name: "Galveston, TX", lat: 29.3013, lon: -94.7977 },
  { id: "mobile", name: "Mobile, AL", lat: 30.6944, lon: -88.0431 },
  { id: "tampa", name: "Tampa, FL", lat: 27.9506, lon: -82.4572 },
  { id: "campeche", name: "Ciudad del Carmen, MX", lat: 18.6517, lon: -91.8246 },
  { id: "veracruz", name: "Veracruz, MX", lat: 19.1738, lon: -96.1342 },
  { id: "los-angeles", name: "Los Angeles, CA", lat: 34.0522, lon: -118.2437 },
  { id: "san-francisco", name: "San Francisco, CA", lat: 37.7749, lon: -122.4194 },
  { id: "seattle", name: "Seattle, WA", lat: 47.6062, lon: -122.3321 },
  { id: "anchorage", name: "Anchorage, AK", lat: 61.2181, lon: -149.9003 },
];

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let index = 0; index < line.length; index += 1) {
    const character = line[index];
    const next = line[index + 1];

    if (character === '"' && inQuotes && next === '"') {
      current += '"';
      index += 1;
      continue;
    }

    if (character === '"') {
      inQuotes = !inQuotes;
      continue;
    }

    if (character === "," && !inQuotes) {
      result.push(current);
      current = "";
      continue;
    }

    current += character;
  }

  result.push(current);
  return result.map((value) => value.trim());
}

function formatCoordinate(value: number, positiveLabel: string, negativeLabel: string): string {
  const label = value >= 0 ? positiveLabel : negativeLabel;
  return `${Math.abs(value).toFixed(4)}° ${label}`;
}

function toRadians(value: number): number {
  return (value * Math.PI) / 180;
}

function toDegrees(value: number): number {
  return (value * 180) / Math.PI;
}

function nauticalMilesBetween(
  first: { lat: number; lon: number },
  second: { lat: number; lon: number },
): number {
  const earthRadiusNm = 3440.065;
  const latDelta = toRadians(second.lat - first.lat);
  const lonDelta = toRadians(second.lon - first.lon);
  const firstLat = toRadians(first.lat);
  const secondLat = toRadians(second.lat);

  const a =
    Math.sin(latDelta / 2) ** 2 +
    Math.cos(firstLat) * Math.cos(secondLat) * Math.sin(lonDelta / 2) ** 2;

  return 2 * earthRadiusNm * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function bearingBetween(
  first: { lat: number; lon: number },
  second: { lat: number; lon: number },
): number {
  const firstLat = toRadians(first.lat);
  const secondLat = toRadians(second.lat);
  const lonDelta = toRadians(second.lon - first.lon);

  const y = Math.sin(lonDelta) * Math.cos(secondLat);
  const x =
    Math.cos(firstLat) * Math.sin(secondLat) -
    Math.sin(firstLat) * Math.cos(secondLat) * Math.cos(lonDelta);

  return (toDegrees(Math.atan2(y, x)) + 360) % 360;
}

function offsetWaypoint(
  anchor: { lat: number; lon: number },
  bearingDegrees: number,
  distanceNm: number,
): { lat: number; lon: number } {
  const earthRadiusNm = 3440.065;
  const angularDistance = distanceNm / earthRadiusNm;
  const bearing = toRadians(bearingDegrees);
  const startLat = toRadians(anchor.lat);
  const startLon = toRadians(anchor.lon);

  const endLat = Math.asin(
    Math.sin(startLat) * Math.cos(angularDistance) +
      Math.cos(startLat) * Math.sin(angularDistance) * Math.cos(bearing),
  );

  const endLon =
    startLon +
    Math.atan2(
      Math.sin(bearing) * Math.sin(angularDistance) * Math.cos(startLat),
      Math.cos(angularDistance) - Math.sin(startLat) * Math.sin(endLat),
    );

  return {
    lat: toDegrees(endLat),
    lon: toDegrees(endLon),
  };
}

function buildIncidentRecords(): IncidentRecord[] {
  const [headerLine, ...lines] = incidentsCsvRaw.trim().split(/\r?\n/).filter(Boolean);
  const headers = parseCsvLine(headerLine);
  const today = new Date();

  return lines
    .map((line) => {
      const values = parseCsvLine(line);
      const row = Object.fromEntries(headers.map((header, index) => [header, values[index] ?? ""]));
      const lat = Number(row.lat);
      const lon = Number(row.lon);

      if (Number.isNaN(lat) || Number.isNaN(lon)) {
        return null;
      }

      const openDate = row.open_date || "";
      const ageDays = Math.max(
        0,
        Math.floor(
          (today.getTime() - new Date(`${openDate}T00:00:00`).getTime()) / (1000 * 60 * 60 * 24),
        ),
      );
      const releaseGallons = Number(row.max_ptl_release_gallons || "0");
      const threat = row.threat || "Unknown";
      const commodity = row.commodity || "unlisted commodity";

      let confidence: ThreatLevel = "Low Confidence";

      if (threat === "Oil" && (releaseGallons >= 500 || commodity.toLowerCase().includes("crude"))) {
        confidence = "High Confidence";
      } else if (threat === "Oil") {
        confidence = "Medium Confidence";
      }

      const hazardRadiusNm = Math.max(2.4, Math.min(14, 2 + releaseGallons / 120 + (threat === "Oil" ? 1.5 : 0.5)));

      return {
        id: row.id,
        openDate,
        name: row.name,
        location: row.location,
        lat,
        lon,
        threat,
        commodity,
        maxPotentialReleaseGallons: releaseGallons,
        description: row.description,
        confidence,
        ageLabel: ageDays === 0 ? "Reported today" : `${ageDays} day${ageDays === 1 ? "" : "s"} ago`,
        ageDays,
        hazardRadiusNm,
      } satisfies IncidentRecord;
    })
    .filter((incident): incident is IncidentRecord => incident !== null)
    .filter((incident) => incident.threat === "Oil")
    .slice(0, 20);
}

const incidents = buildIncidentRecords();

function routeIntersection(
  departure: PortOption,
  destination: PortOption,
  incident: IncidentRecord,
): { intersects: boolean; closestNm: number; progress: number } {
  const x1 = departure.lon;
  const y1 = departure.lat;
  const x2 = destination.lon;
  const y2 = destination.lat;
  const px = incident.lon;
  const py = incident.lat;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const denominator = dx * dx + dy * dy || 1;
  const rawT = ((px - x1) * dx + (py - y1) * dy) / denominator;
  const t = Math.max(0, Math.min(1, rawT));
  const closestPoint = { lon: x1 + t * dx, lat: y1 + t * dy };
  const closestNm = nauticalMilesBetween(incident, closestPoint);
  const intersects = closestNm <= incident.hazardRadiusNm + 2;

  return { intersects, closestNm, progress: t };
}

export default function NavigatorPage() {
  const [departureId, setDepartureId] = useState("new-orleans");
  const [destinationId, setDestinationId] = useState("tampa");
  const [speedKnots, setSpeedKnots] = useState(14);
  const [selectedIncidentId, setSelectedIncidentId] = useState<string | null>(null);

  const departure = portOptions.find((port) => port.id === departureId) ?? portOptions[0];
  const destination =
    portOptions.find((port) => port.id === destinationId) ?? portOptions[1];

  const routeAssessment = useMemo(() => {
    const directDistanceNm = nauticalMilesBetween(departure, destination);
    const directBearing = bearingBetween(departure, destination);
    const collisionRisks = incidents
      .map((incident) => ({
        incident,
        ...routeIntersection(departure, destination, incident),
      }))
      .filter((result) => result.intersects)
      .sort((left, right) => left.progress - right.progress);

    let deviationWaypoint: Waypoint | null = null;
    let detourSide = "starboard";

    if (collisionRisks[0]) {
      const primaryRisk = collisionRisks[0];
      const baseWaypoint = {
        lat: departure.lat + (destination.lat - departure.lat) * primaryRisk.progress,
        lon: departure.lon + (destination.lon - departure.lon) * primaryRisk.progress,
      };
      const sideBearing = (directBearing + 90) % 360;
      const bufferNm = primaryRisk.incident.hazardRadiusNm + 2.2;
      const shifted = offsetWaypoint(baseWaypoint, sideBearing, bufferNm);

      deviationWaypoint = {
        label: "Deviation Waypoint",
        lat: shifted.lat,
        lon: shifted.lon,
      };

      detourSide = "starboard";

      if (shifted.lon < primaryRisk.incident.lon) {
        detourSide = "port";
      }
    }

    const routeWaypoints: Waypoint[] = [
      { label: "Departure", lat: departure.lat, lon: departure.lon },
      ...(deviationWaypoint ? [deviationWaypoint] : []),
      { label: "Destination", lat: destination.lat, lon: destination.lon },
    ];

    const routedDistanceNm = routeWaypoints.reduce((total, waypoint, index) => {
      if (index === 0) {
        return total;
      }

      return total + nauticalMilesBetween(routeWaypoints[index - 1], waypoint);
    }, 0);

    const selectedIncident =
      collisionRisks.find((risk) => risk.incident.id === selectedIncidentId)?.incident ??
      collisionRisks[0]?.incident ??
      null;

    return {
      directDistanceNm,
      directBearing,
      routeWaypoints,
      routedDistanceNm,
      detourSide,
      collisionRisks,
      selectedIncident,
    };
  }, [departure, destination, selectedIncidentId]);

  const etaHours = routeAssessment.routedDistanceNm / Math.max(speedKnots, 1);
  const primaryRisk = routeAssessment.selectedIncident;
  const severityTone =
    primaryRisk?.confidence === "High Confidence" && primaryRisk.ageDays === 0
      ? "Fresh high-confidence detection. Steer clear even at the cost of extra sea room."
      : routeAssessment.collisionRisks.length > 0
        ? "Route adjusted to preserve a minimum 2 nm buffer from the slick edge."
        : "No active route intersection detected in the current incident feed.";

  return (
    <>
      <section className="hero-panel" style={{ gridTemplateColumns: "1fr" }}>
        <div className="hero-copy">
          <div className="pill">Cerulean Navigator</div>
          <h1 style={{ maxWidth: "none" }}>Route planning around active spill hazards.</h1>

          <div className="hero-stats">
            <article className="metric-card">
              <p className="metric-label">Incident feed</p>
              <h2>{incidents.length}</h2>
              <p className="metric-detail">Oil contacts on the board</p>
            </article>
            <article className="metric-card">
              <p className="metric-label">Safe buffer</p>
              <h2>2 nm</h2>
              <p className="metric-detail">Minimum stand-off</p>
            </article>
            <article className="metric-card">
              <p className="metric-label">Ports</p>
              <h2>{portOptions.length}</h2>
              <p className="metric-detail">Departure and destination options</p>
            </article>
          </div>
        </div>
      </section>

      <section className="workspace">
        <div className="workspace-topbar">
          <div>
            <p className="section-kicker">Route console</p>
            <h2>Set a leg and review the route.</h2>
          </div>

          <div className="control-row">
            <label>
              Departure
              <select value={departureId} onChange={(event) => setDepartureId(event.target.value)}>
                {portOptions.map((port) => (
                  <option key={port.id} value={port.id}>
                    {port.name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Destination
              <select value={destinationId} onChange={(event) => setDestinationId(event.target.value)}>
                {portOptions
                  .filter((port) => port.id !== departureId)
                  .map((port) => (
                    <option key={port.id} value={port.id}>
                      {port.name}
                    </option>
                  ))}
              </select>
            </label>

            <label>
              Speed
              <select value={speedKnots} onChange={(event) => setSpeedKnots(Number(event.target.value))}>
                {[10, 12, 14, 16, 18].map((speed) => (
                  <option key={speed} value={speed}>
                    {speed} knots
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="workspace-grid">
          <section className="spotlight-card">
            <div className="navigator-brief">
              <div className="spotlight-badges">
                <span className={routeAssessment.collisionRisks.length > 0 ? "badge badge-hot" : "badge"}>
                  {routeAssessment.collisionRisks.length > 0 ? "Detour advised" : "Track clear"}
                </span>
                <span className="badge">{routeAssessment.directBearing.toFixed(0)}° bearing</span>
              </div>

              <h3>Waypoint brief</h3>
              <div className="navigator-waypoints">
                {routeAssessment.routeWaypoints.map((waypoint, index) => (
                  <article className="navigator-waypoint-card" key={`${waypoint.label}-${index}`}>
                    <strong>{waypoint.label}</strong>
                    <p>
                      {formatCoordinate(waypoint.lat, "N", "S")}, {formatCoordinate(waypoint.lon, "E", "W")}
                    </p>
                  </article>
                ))}
              </div>

              <div className="signal-metrics">
                <article>
                  <span>{routeAssessment.directDistanceNm.toFixed(0)}</span>
                  <p>Direct leg nm</p>
                </article>
                <article>
                  <span>{routeAssessment.routedDistanceNm.toFixed(0)}</span>
                  <p>Adjusted leg nm</p>
                </article>
                <article>
                  <span>{etaHours.toFixed(1)}</span>
                  <p>ETA hours</p>
                </article>
              </div>

              <div className="navigator-pilot-note">
                <h4>Pilot&apos;s Note</h4>
                <p>
                  {routeAssessment.collisionRisks.length > 0
                    ? `Alter ${routeAssessment.detourSide} to the listed deviation waypoint, hold a 2 nm minimum buffer off the slick edge, then resume course to destination. ${severityTone}`
                    : `Proceed on present track from departure to destination. Maintain standard spill watch and recheck the incident board before making your final landfall approach. ${severityTone}`}
                </p>
              </div>
            </div>
          </section>

          <section className="gallery-card">
            <div className="gallery-meta">
              <p>
                {routeAssessment.collisionRisks.length} spill{routeAssessment.collisionRisks.length === 1 ? "" : "s"} on
                or near track
              </p>
              <p>Choose a contact to inspect confidence and detection age</p>
            </div>

            <div className="signal-list">
              {(routeAssessment.collisionRisks.length > 0
                ? routeAssessment.collisionRisks
                : incidents.slice(0, 6).map((incident) => ({ incident, closestNm: incident.hazardRadiusNm + 3 }))).map(
                ({ incident, closestNm }) => (
                  <button
                    key={incident.id}
                    type="button"
                    className={`signal-list-item ${
                      primaryRisk?.id === incident.id ? "is-active" : ""
                    }`}
                    onClick={() => setSelectedIncidentId(incident.id)}
                  >
                    <div>
                      <strong>{incident.name}</strong>
                      <p>{incident.confidence}</p>
                    </div>
                    <div className="signal-list-values">
                      <span>{incident.ageLabel}</span>
                      <span>{closestNm.toFixed(1)} nm off track</span>
                    </div>
                  </button>
                ),
              )}
            </div>
          </section>
        </div>
      </section>

      <section className="region-panel">
        <div className="region-copy">
          <p className="section-kicker">Spill contacts</p>
          <h2>Confidence and detection age.</h2>
        </div>

        <div className="navigator-contact-grid">
          {incidents.slice(0, 6).map((incident) => (
            <article className="region-card navigator-contact-card" key={incident.id}>
              <div className="region-row">
                <h3>{incident.name}</h3>
                <span className={incident.confidence === "High Confidence" ? "badge badge-hot" : "badge"}>
                  {incident.confidence}
                </span>
              </div>
              <p className="navigator-contact-meta">
                Detection age: {incident.ageLabel} · Commodity: {incident.commodity || "unlisted"} · Estimated hazard
                radius: {incident.hazardRadiusNm.toFixed(1)} nm
              </p>
              <p className="bibliography-description">
                {incident.location || "Location not listed"}
              </p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
