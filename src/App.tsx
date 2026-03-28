import { useEffect, useMemo, useState } from "react";
import {
  datasetSummary,
  heroMosaic,
  oilSpillRecords,
  regionStats,
  sarCatalog,
  type OilSpillRecord,
  type SarChip,
} from "./dataCatalog";

type FilterMode = "all" | "0" | "1";
type SortMode = "featured" | "oil" | "non-oil" | "region";
type DataMode = "imagery" | "signals";

type RegionMarker = {
  code: string;
  left: string;
  top: string;
};

const statCards = [
  {
    label: "Surveillance frames",
    value: datasetSummary.totalImages.toLocaleString(),
    detail: "SAR chips available to the detector interface",
  },
  {
    label: "Alert likelihood",
    value: `${Math.round(
      (datasetSummary.classOneCount / datasetSummary.totalImages) * 100,
    )}%`,
    detail: "Oil-positive share across the reference set",
  },
  {
    label: "Watch zones",
    value: datasetSummary.regionCodes.length.toString(),
    detail: "Regional clusters inferred from the SAR filenames",
  },
];

const storyPoints = [
  "Move from raw satellite chips to an actual response-oriented detection console.",
  "Use visual evidence, watch zones, and alert ratios to guide operator attention.",
  "Tie the detector to conservation actions so the interface supports intervention.",
];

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

const conservationStrategies = [
  {
    title: "Rapid containment",
    detail:
      "Escalate booms, vessels, and first-response teams around high-confidence oil-positive zones before slicks spread into sensitive waters.",
  },
  {
    title: "Habitat shielding",
    detail:
      "Use repeated detections near reef, mangrove, or spawning corridors to prioritize protective barriers and ecological monitoring.",
  },
  {
    title: "Adaptive patrol planning",
    detail:
      "Redirect aerial and marine surveillance toward persistent hotspots where the detector sees the highest alert density over time.",
  },
];

function formatPercent(value: number): string {
  return `${Math.round(value * 100)}%`;
}

function App() {
  const [dataMode, setDataMode] = useState<DataMode>("imagery");
  const [filterMode, setFilterMode] = useState<FilterMode>("all");
  const [sortMode, setSortMode] = useState<SortMode>("featured");
  const [regionFilter, setRegionFilter] = useState<string>("all");
  const [selectedChip, setSelectedChip] = useState<SarChip | null>(heroMosaic[0] ?? null);
  const [selectedRecord, setSelectedRecord] = useState<OilSpillRecord | null>(
    oilSpillRecords[0] ?? null,
  );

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
  const visibleRecords = useMemo(() => {
    if (filterMode === "all") {
      return oilSpillRecords;
    }

    return oilSpillRecords.filter((record) => record.target.toString() === filterMode);
  }, [filterMode]);

  const recordSpotlight =
    selectedRecord && visibleRecords.some((record) => record.id === selectedRecord.id)
      ? selectedRecord
      : visibleRecords[0] ?? null;
  const topRecords = [...visibleRecords]
    .sort((left, right) => right.featurePeak - left.featurePeak)
    .slice(0, 8);

  useEffect(() => {
    if (!selectedRecord || !visibleRecords.some((record) => record.id === selectedRecord.id)) {
      setSelectedRecord(visibleRecords[0] ?? null);
    }
  }, [selectedRecord, visibleRecords]);

  return (
    <div className="app-shell">
      <div className="background-grid" />
      <div className="background-glow background-glow-left" />
      <div className="background-glow background-glow-right" />

      <main className="page">
        <section className="hero-panel">
          <div className="hero-copy">
            <div className="pill">Marine Oil Spill Detector</div>
            <h1>Detect hotspots, map watch zones, and guide conservation response.</h1>
            <p className="hero-text">
              This product uses Sentinel-1 SAR imagery as operational evidence for spotting
              likely oil events, reviewing risk by region, and connecting detections to
              real response strategies.
            </p>

            <div className="hero-actions">
              <a href="#mission" className="action-primary">
                Open mission view
              </a>
              <a href="#strategies" className="action-secondary">
                View conservation plan
              </a>
            </div>

            <div className="mode-toggle" aria-label="Data mode toggle">
              <button
                type="button"
                className={dataMode === "imagery" ? "mode-chip is-active" : "mode-chip"}
                onClick={() => setDataMode("imagery")}
              >
                SAR imagery mode
              </button>
              <button
                type="button"
                className={dataMode === "signals" ? "mode-chip is-active" : "mode-chip"}
                onClick={() => setDataMode("signals")}
              >
                Oil spill signals CSV
              </button>
            </div>

            <div className="hero-stats">
              {statCards.map((card) => (
                <article className="metric-card" key={card.label}>
                  <p className="metric-label">{card.label}</p>
                  <h2>{card.value}</h2>
                  <p className="metric-detail">{card.detail}</p>
                </article>
              ))}
            </div>
          </div>

          <aside className="hero-visual">
            <div className="visual-header">
              <p className="section-kicker">Recent detections</p>
              <span>{heroMosaic.length} mission tiles</span>
            </div>

            <div className="mosaic-grid">
              {heroMosaic.map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  className={`mosaic-tile ${
                    spotlight?.id === chip.id ? "is-selected" : ""
                  }`}
                  onClick={() => {
                    setSelectedChip(chip);
                    setRegionFilter(chip.regionCode);
                  }}
                >
                  <img src={chip.src} alt={chip.fileName} />
                  <div className="tile-overlay">
                    <span>{chip.labelName}</span>
                    <strong>{chip.regionCode}</strong>
                  </div>
                </button>
              ))}
            </div>
          </aside>
        </section>

        <section className="insight-band">
          <div className="insight-copy">
            <p className="section-kicker">Mission framing</p>
            <h2>The detector should help decide what to inspect and what to protect.</h2>
          </div>

          <div className="story-list">
            {storyPoints.map((point) => (
              <article className="story-card" key={point}>
                <span />
                <p>{point}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="workspace" id="mission">
          <div className="workspace-topbar">
            <div>
              <p className="section-kicker">Mission control</p>
              <h2>
                {dataMode === "imagery"
                  ? "Inspect candidate spills and focus the detector on the right zone."
                  : "Review structured spill signals as a second path into the detector."}
              </h2>
            </div>

            <div className="control-row">
              <label>
                Class
                <select
                  value={filterMode}
                  onChange={(event) => setFilterMode(event.target.value as FilterMode)}
                >
                  <option value="all">All frames</option>
                  <option value="1">Likely oil events</option>
                  <option value="0">Clear or look-alike</option>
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
                Order
                <select
                  value={sortMode}
                  onChange={(event) => setSortMode(event.target.value as SortMode)}
                >
                  <option value="featured">Featured mix</option>
                  <option value="oil">Alert-first</option>
                  <option value="non-oil">Control-first</option>
                  <option value="region">Group by region</option>
                </select>
              </label>
            </div>
          </div>

          {dataMode === "imagery" ? (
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
                          {spotlight.label === 1 ? "Potential spill" : "Control frame"}
                        </span>
                        <span className="badge">Zone {spotlight.regionCode}</span>
                      </div>

                      <h3>{spotlight.fileName}</h3>
                      <p>
                        Selected SAR frame from watch zone {spotlight.regionCode}. Grid position x{" "}
                        {spotlight.x}, y {spotlight.y} is now surfaced for analyst review and
                        response prioritization.
                      </p>
                    </div>
                  </>
                ) : (
                  <div className="empty-state">
                    <h3>No frames match the current filters.</h3>
                    <p>Broaden the zone or class selection to repopulate the detector feed.</p>
                  </div>
                )}
              </section>

              <section className="gallery-card">
                <div className="gallery-meta">
                  <p>
                    Showing {gallery.length} of {visibleCatalog.length.toLocaleString()} mission frames
                  </p>
                  <p>
                    {datasetSummary.classOneCount.toLocaleString()} likely oil ·{" "}
                    {datasetSummary.classZeroCount.toLocaleString()} control/look-alike
                  </p>
                </div>

                <div className="gallery-grid">
                  {gallery.map((chip) => (
                    <button
                      key={chip.id}
                      type="button"
                      className={`gallery-tile ${
                        spotlight?.id === chip.id ? "is-active" : ""
                      }`}
                      onClick={() => setSelectedChip(chip)}
                    >
                      <img src={chip.src} alt={chip.fileName} />
                      <div className="gallery-caption">
                        <strong>{chip.regionCode}</strong>
                        <span>{chip.label === 1 ? "Alert" : "Control"}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            </div>
          ) : (
            <div className="workspace-grid">
              <section className="spotlight-card">
                {recordSpotlight ? (
                  <div className="signal-panel">
                    <div className="spotlight-badges">
                      <span className={recordSpotlight.target === 1 ? "badge badge-hot" : "badge"}>
                        {recordSpotlight.target === 1 ? "Potential spill" : "Low spill likelihood"}
                      </span>
                      <span className="badge">CSV row {recordSpotlight.id}</span>
                    </div>

                    <h3>Signal profile {recordSpotlight.id}</h3>
                    <p>
                      This row comes from the tabular oil-spill dataset and gives the detector a
                      non-image route into classification based on engineered signal features.
                    </p>

                    <div className="signal-metrics">
                      <article>
                        <span>{recordSpotlight.features.length}</span>
                        <p>Input features</p>
                      </article>
                      <article>
                        <span>{recordSpotlight.featureMean.toFixed(1)}</span>
                        <p>Mean feature value</p>
                      </article>
                      <article>
                        <span>{recordSpotlight.featurePeak.toFixed(1)}</span>
                        <p>Peak feature value</p>
                      </article>
                    </div>

                    <div className="feature-bars">
                      {recordSpotlight.features.slice(0, 10).map((value, index) => (
                        <div className="feature-bar-row" key={`${recordSpotlight.id}-${index}`}>
                          <span>{`f_${index + 1}`}</span>
                          <div className="feature-bar-track">
                            <div
                              className="feature-bar-fill"
                              style={{
                                width: `${Math.min(
                                  (value / Math.max(recordSpotlight.featurePeak, 1)) * 100,
                                  100,
                                )}%`,
                              }}
                            />
                          </div>
                          <strong>{value.toFixed(2)}</strong>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="empty-state">
                    <h3>No signal rows match the current filters.</h3>
                    <p>Adjust the class filter to bring the CSV-based detector view back.</p>
                  </div>
                )}
              </section>

              <section className="gallery-card">
                <div className="gallery-meta">
                  <p>
                    Showing {topRecords.length} of {visibleRecords.length.toLocaleString()} CSV rows
                  </p>
                  <p>
                    {datasetSummary.csvOilCount.toLocaleString()} spill rows ·{" "}
                    {datasetSummary.csvNoOilCount.toLocaleString()} non-spill rows
                  </p>
                </div>

                <div className="signal-list">
                  {topRecords.map((record) => (
                    <button
                      key={record.id}
                      type="button"
                      className={`signal-list-item ${
                        recordSpotlight?.id === record.id ? "is-active" : ""
                      }`}
                      onClick={() => setSelectedRecord(record)}
                    >
                      <div>
                        <strong>Row {record.id}</strong>
                        <p>{record.target === 1 ? "Potential spill" : "Low spill likelihood"}</p>
                      </div>
                      <div className="signal-list-values">
                        <span>peak {record.featurePeak.toFixed(0)}</span>
                        <span>mean {record.featureMean.toFixed(1)}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            </div>
          )}
        </section>

        <section className="region-panel" id="regions">
          <div className="region-copy">
            <p className="section-kicker">Watch-zone map</p>
            <h2>Map likely detector activity and compare alert ratios by zone.</h2>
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
                <p>Approximate operational map using region-code clusters found in the SAR archive.</p>
                <p>Click any watch zone to filter the detector feed above.</p>
              </div>
            </section>

            <section className="active-region-card">
              <p className="section-kicker">Active zone</p>
              <h3>{activeRegionStats.code}</h3>
              <div className="active-region-metrics">
                <article>
                  <span>{activeRegionStats.total.toLocaleString()}</span>
                  <p>Total frames</p>
                </article>
                <article>
                  <span>{activeRegionStats.oilCount.toLocaleString()}</span>
                  <p>Alert frames</p>
                </article>
                <article>
                  <span>{formatPercent(activeRegionStats.oilRatio)}</span>
                  <p>Alert ratio</p>
                </article>
              </div>
              <p className="active-region-text">
                {activeRegionStats.oilRatio > 0.45
                  ? "This zone should be treated as a high-priority surveillance corridor with likely intervention needs."
                  : "This zone is valuable for comparing potential slicks against cleaner or look-alike water patterns."}
              </p>
            </section>
          </div>

          <div className="region-list">
            {regionStats.slice(0, 8).map((region) => (
              <article className="region-card" key={region.code}>
                <div className="region-row">
                  <div>
                    <h3>{region.code}</h3>
                    <p>{region.total.toLocaleString()} frames</p>
                  </div>
                  <div className="region-values">
                    <span>{formatPercent(region.oilRatio)} alert ratio</span>
                  </div>
                </div>

                <div className="ratio-bar" aria-hidden="true">
                  <span style={{ width: `${Math.max(region.oilRatio * 100, 6)}%` }} />
                </div>

                <div className="region-meta">
                  <p>{region.oilCount.toLocaleString()} likely oil</p>
                  <p>{region.noOilCount.toLocaleString()} control frames</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="strategy-panel" id="strategies">
          <div className="region-copy">
            <p className="section-kicker">Conservation strategy</p>
            <h2>Detection matters most when it guides marine protection decisions.</h2>
          </div>

          <div className="strategy-grid">
            {conservationStrategies.map((strategy) => (
              <article className="strategy-card" key={strategy.title}>
                <h3>{strategy.title}</h3>
                <p>{strategy.detail}</p>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
