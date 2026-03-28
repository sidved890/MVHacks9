import { useEffect, useMemo, useState } from "react";
import {
  datasetSummary,
  regionStats,
  sarCatalog,
  type SarChip,
} from "../dataCatalog";

type FilterMode = "all" | "0" | "1";
type SortMode = "featured" | "oil" | "non-oil" | "region";

type RegionMarker = {
  code: string;
  left: string;
  top: string;
};

const regionMarkers: RegionMarker[] = [
  { code: "GBR", left: "75%", top: "59%" },
  { code: "SIN", left: "83%", top: "44%" },
  { code: "JAV", left: "79%", top: "57%" },
  { code: "EGY", left: "56%", top: "36%" },
  { code: "NOR", left: "47%", top: "16%" },
  { code: "GIB", left: "47%", top: "29%" },
  { code: "PHI", left: "88%", top: "35%" },
  { code: "BOR", left: "82%", top: "49%" },
];

function formatPercent(value: number): string {
  return `${Math.round(value * 100)}%`;
}

export default function SARDataPage() {
  const [filterMode, setFilterMode] = useState<FilterMode>("all");
  const [sortMode, setSortMode] = useState<SortMode>("featured");
  const [regionFilter, setRegionFilter] = useState<string>("all");
  const [selectedChip, setSelectedChip] = useState<SarChip | null>(sarCatalog[0] ?? null);

  const visibleCatalog = useMemo(() => {
    const nextCatalog = sarCatalog.filter((chip) => {
      const matchesLabel =
        filterMode === "all" ? true : chip.label.toString() === filterMode;
      const matchesRegion =
        regionFilter === "all" ? true : chip.regionCode === regionFilter;
      return matchesLabel && matchesRegion;
    });

    if (sortMode === "oil") {
      return [...nextCatalog].sort((left, right) => right.label - left.label);
    }
    if (sortMode === "non-oil") {
      return [...nextCatalog].sort((left, right) => left.label - right.label);
    }
    if (sortMode === "region") {
      return [...nextCatalog].sort((left, right) =>
        left.regionCode.localeCompare(right.regionCode),
      );
    }
    return nextCatalog;
  }, [filterMode, regionFilter, sortMode]);

  useEffect(() => {
    if (!selectedChip || !visibleCatalog.some((chip) => chip.id === selectedChip.id)) {
      setSelectedChip(visibleCatalog[0] ?? null);
    }
  }, [selectedChip, visibleCatalog]);

  const spotlight = selectedChip ?? visibleCatalog[0] ?? null;
  const gallery = visibleCatalog.slice(0, 12);
  const activeRegionStats =
    regionStats.find((region) => region.code === (regionFilter === "all" ? spotlight?.regionCode : regionFilter)) ??
    regionStats[0];

  return (
    <>
      {/* Header Section */}
      <section className="hero-panel" style={{ gridTemplateColumns: "1fr" }}>
        <div className="hero-copy">
          <div className="pill">Sentinel-1 SAR Imagery</div>
          <h1 style={{ maxWidth: "none" }}>Satellite Oil Spill Detection</h1>
          <p className="hero-text">
            Explore {datasetSummary.totalImages.toLocaleString()} Synthetic Aperture Radar (SAR) satellite 
            images from Sentinel-1. These images are used to train machine learning models that can detect 
            oil spills from space, enabling rapid response to environmental disasters.
          </p>

          <div className="hero-stats">
            <article className="metric-card">
              <p className="metric-label">Total Images</p>
              <h2>{datasetSummary.totalImages.toLocaleString()}</h2>
              <p className="metric-detail">SAR chips in dataset</p>
            </article>
            <article className="metric-card">
              <p className="metric-label">Oil Detected</p>
              <h2>{datasetSummary.classOneCount.toLocaleString()}</h2>
              <p className="metric-detail">Positive classifications</p>
            </article>
            <article className="metric-card">
              <p className="metric-label">Watch Zones</p>
              <h2>{datasetSummary.regionCodes.length}</h2>
              <p className="metric-detail">Geographic regions</p>
            </article>
          </div>
        </div>
      </section>

      {/* Mission Control */}
      <section className="workspace">
        <div className="workspace-topbar">
          <div>
            <p className="section-kicker">Mission Control</p>
            <h2>Inspect SAR Satellite Imagery</h2>
          </div>

          <div className="control-row">
            <label>
              Classification
              <select
                value={filterMode}
                onChange={(event) => setFilterMode(event.target.value as FilterMode)}
              >
                <option value="all">All frames</option>
                <option value="1">Oil spill detected</option>
                <option value="0">No oil / look-alike</option>
              </select>
            </label>

            <label>
              Region
              <select
                value={regionFilter}
                onChange={(event) => setRegionFilter(event.target.value)}
              >
                <option value="all">All watch zones</option>
                {datasetSummary.regionCodes.map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Sort Order
              <select
                value={sortMode}
                onChange={(event) => setSortMode(event.target.value as SortMode)}
              >
                <option value="featured">Featured mix</option>
                <option value="oil">Oil spills first</option>
                <option value="non-oil">Clear first</option>
                <option value="region">Group by region</option>
              </select>
            </label>
          </div>
        </div>

        <div className="workspace-grid">
          <section className="spotlight-card">
            {spotlight ? (
              <>
                <div className="spotlight-image-wrap">
                  <img src={spotlight.src} alt={spotlight.fileName} className="spotlight-image" />
                </div>

                <div className="spotlight-copy">
                  <div className="spotlight-badges">
                    <span className={spotlight.label === 1 ? "badge badge-hot" : "badge"}>
                      {spotlight.label === 1 ? "Oil Spill Detected" : "No Oil Detected"}
                    </span>
                    <span className="badge">Zone {spotlight.regionCode}</span>
                  </div>

                  <h3>{spotlight.fileName}</h3>
                  <p>
                    SAR frame from watch zone {spotlight.regionCode}. Grid position ({spotlight.x}, {spotlight.y}). 
                    This {spotlight.label === 1 ? "positive" : "negative"} sample helps train detection models.
                  </p>
                </div>
              </>
            ) : (
              <div className="empty-state">
                <h3>No frames match the current filters.</h3>
                <p>Broaden the zone or classification selection to view images.</p>
              </div>
            )}
          </section>

          <section className="gallery-card">
            <div className="gallery-meta">
              <p>
                Showing {gallery.length} of {visibleCatalog.length.toLocaleString()} frames
              </p>
              <p>
                {datasetSummary.classOneCount.toLocaleString()} oil spills · {datasetSummary.classZeroCount.toLocaleString()} clear
              </p>
            </div>

            <div className="gallery-grid">
              {gallery.map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  className={`gallery-tile ${spotlight?.id === chip.id ? "is-active" : ""}`}
                  onClick={() => setSelectedChip(chip)}
                >
                  <img src={chip.src} alt={chip.fileName} />
                  <div className="gallery-caption">
                    <strong>{chip.regionCode}</strong>
                    <span>{chip.label === 1 ? "Oil" : "Clear"}</span>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>
      </section>

      {/* Watch Zone Map */}
      <section className="region-panel">
        <div className="region-copy">
          <p className="section-kicker">Geographic Distribution</p>
          <h2>Global Watch Zones</h2>
        </div>

        <div className="map-layout">
          <section className="map-card">
            <div className="map-surface">
              <div className="map-gridlines" />
              {regionMarkers.map((marker) => {
                const stat = regionStats.find((region) => region.code === marker.code);
                const isActive = activeRegionStats.code === marker.code;

                return (
                  <button
                    key={marker.code}
                    type="button"
                    className={`map-marker ${isActive ? "is-active" : ""}`}
                    style={{ left: marker.left, top: marker.top }}
                    onClick={() => setRegionFilter(marker.code)}
                  >
                    <span>{marker.code}</span>
                    <strong>{stat ? formatPercent(stat.oilRatio) : "--"}</strong>
                  </button>
                );
              })}
            </div>

            <div className="map-legend">
              <p>Click any watch zone to filter the image gallery above.</p>
              <p>Percentages show oil spill detection rate per region.</p>
            </div>
          </section>

          <section className="active-region-card">
            <p className="section-kicker">Selected Zone</p>
            <h3>{activeRegionStats.code}</h3>
            <div className="active-region-metrics">
              <article>
                <span>{activeRegionStats.total.toLocaleString()}</span>
                <p>Total frames</p>
              </article>
              <article>
                <span>{activeRegionStats.oilCount.toLocaleString()}</span>
                <p>Oil detections</p>
              </article>
              <article>
                <span>{formatPercent(activeRegionStats.oilRatio)}</span>
                <p>Detection rate</p>
              </article>
            </div>
          </section>
        </div>
      </section>

      {/* About SAR */}
      <section className="strategy-panel">
        <div className="region-copy">
          <p className="section-kicker">Technology</p>
          <h2>How SAR Detection Works</h2>
        </div>

        <div className="strategy-grid">
          <article className="strategy-card">
            <h3>Synthetic Aperture Radar</h3>
            <p>
              SAR satellites emit microwave pulses that bounce off the ocean surface. Oil slicks 
              create smoother surfaces that reflect differently, appearing as dark patches in imagery.
            </p>
          </article>
          <article className="strategy-card">
            <h3>All-Weather Monitoring</h3>
            <p>
              Unlike optical satellites, SAR works day and night, through clouds and storms. This 
              enables continuous monitoring of shipping lanes and offshore drilling operations.
            </p>
          </article>
          <article className="strategy-card">
            <h3>Machine Learning</h3>
            <p>
              Neural networks trained on labeled SAR images can automatically detect potential 
              spills, alerting response teams within hours of an incident occurring.
            </p>
          </article>
        </div>
      </section>
    </>
  );
}
