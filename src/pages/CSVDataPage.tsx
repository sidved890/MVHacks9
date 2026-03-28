import { useEffect, useMemo, useState } from "react";
import { datasetSummary, oilSpillRecords, type OilSpillRecord } from "../dataCatalog";

type FilterMode = "all" | "0" | "1";

export default function CSVDataPage() {
  const [filterMode, setFilterMode] = useState<FilterMode>("all");
  const [selectedRecord, setSelectedRecord] = useState<OilSpillRecord | null>(
    oilSpillRecords[0] ?? null,
  );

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
    .slice(0, 10);

  useEffect(() => {
    if (!selectedRecord || !visibleRecords.some((record) => record.id === selectedRecord.id)) {
      setSelectedRecord(visibleRecords[0] ?? null);
    }
  }, [selectedRecord, visibleRecords]);

  // Calculate statistics
  const stats = useMemo(() => {
    const oilRecords = oilSpillRecords.filter((r) => r.target === 1);
    const noOilRecords = oilSpillRecords.filter((r) => r.target === 0);

    const avgPeakOil = oilRecords.reduce((sum, r) => sum + r.featurePeak, 0) / oilRecords.length;
    const avgPeakNoOil = noOilRecords.reduce((sum, r) => sum + r.featurePeak, 0) / noOilRecords.length;
    const avgMeanOil = oilRecords.reduce((sum, r) => sum + r.featureMean, 0) / oilRecords.length;
    const avgMeanNoOil = noOilRecords.reduce((sum, r) => sum + r.featureMean, 0) / noOilRecords.length;

    return {
      avgPeakOil,
      avgPeakNoOil,
      avgMeanOil,
      avgMeanNoOil,
    };
  }, []);

  return (
    <>
      {/* Header Section */}
      <section className="hero-panel" style={{ gridTemplateColumns: "1fr" }}>
        <div className="hero-copy">
          <div className="pill">Signal Analysis Dataset</div>
          <h1 style={{ maxWidth: "none" }}>Oil Spill Feature Analytics</h1>
          <p className="hero-text">
            Analyze {datasetSummary.csvRows.toLocaleString()} oil spill detection records with 49 engineered 
            features. This tabular dataset provides an alternative to image-based detection, using statistical 
            signal patterns to classify potential oil spills.
          </p>

          <div className="hero-stats">
            <article className="metric-card">
              <p className="metric-label">Total Records</p>
              <h2>{datasetSummary.csvRows.toLocaleString()}</h2>
              <p className="metric-detail">Signal analysis samples</p>
            </article>
            <article className="metric-card">
              <p className="metric-label">Oil Spill</p>
              <h2>{datasetSummary.csvOilCount.toLocaleString()}</h2>
              <p className="metric-detail">Positive classifications</p>
            </article>
            <article className="metric-card">
              <p className="metric-label">No Oil</p>
              <h2>{datasetSummary.csvNoOilCount.toLocaleString()}</h2>
              <p className="metric-detail">Negative classifications</p>
            </article>
          </div>
        </div>
      </section>

      {/* Signal Explorer */}
      <section className="workspace">
        <div className="workspace-topbar">
          <div>
            <p className="section-kicker">Signal Explorer</p>
            <h2>Analyze Detection Features</h2>
          </div>

          <div className="control-row">
            <label>
              Classification
              <select
                value={filterMode}
                onChange={(event) => setFilterMode(event.target.value as FilterMode)}
              >
                <option value="all">All records</option>
                <option value="1">Oil spill detected</option>
                <option value="0">No oil detected</option>
              </select>
            </label>
          </div>
        </div>

        <div className="workspace-grid">
          <section className="spotlight-card">
            {recordSpotlight ? (
              <div className="signal-panel">
                <div className="spotlight-badges">
                  <span className={recordSpotlight.target === 1 ? "badge badge-hot" : "badge"}>
                    {recordSpotlight.target === 1 ? "Oil Spill Detected" : "No Oil Detected"}
                  </span>
                  <span className="badge">Record #{recordSpotlight.id}</span>
                </div>

                <h3>Signal Profile #{recordSpotlight.id}</h3>
                <p>
                  This record contains {recordSpotlight.features.length} engineered features extracted 
                  from sensor data. These features help machine learning models distinguish oil spills 
                  from natural phenomena like algae blooms or wave patterns.
                </p>

                <div className="signal-metrics">
                  <article>
                    <span>{recordSpotlight.features.length}</span>
                    <p>Input features</p>
                  </article>
                  <article>
                    <span>{recordSpotlight.featureMean.toFixed(1)}</span>
                    <p>Mean value</p>
                  </article>
                  <article>
                    <span>{recordSpotlight.featurePeak.toFixed(1)}</span>
                    <p>Peak value</p>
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
                <h3>No records match the current filter.</h3>
                <p>Adjust the classification filter to view records.</p>
              </div>
            )}
          </section>

          <section className="gallery-card">
            <div className="gallery-meta">
              <p>
                Showing {topRecords.length} of {visibleRecords.length.toLocaleString()} records
              </p>
              <p>Sorted by peak feature value</p>
            </div>

            <div className="signal-list">
              {topRecords.map((record) => (
                <button
                  key={record.id}
                  type="button"
                  className={`signal-list-item ${recordSpotlight?.id === record.id ? "is-active" : ""}`}
                  onClick={() => setSelectedRecord(record)}
                >
                  <div>
                    <strong>Record #{record.id}</strong>
                    <p>{record.target === 1 ? "Oil spill detected" : "No oil detected"}</p>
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
      </section>

      {/* Statistical Comparison */}
      <section className="region-panel">
        <div className="region-copy">
          <p className="section-kicker">Statistical Analysis</p>
          <h2>Oil vs Non-Oil Feature Comparison</h2>
        </div>

        <div className="map-layout">
          <section className="map-card">
            <div className="comparison-grid">
              <div className="comparison-card">
                <h4>Oil Spill Records</h4>
                <div className="comparison-stats">
                  <div className="comparison-stat">
                    <span>{stats.avgPeakOil.toFixed(1)}</span>
                    <p>Avg Peak Value</p>
                  </div>
                  <div className="comparison-stat">
                    <span>{stats.avgMeanOil.toFixed(1)}</span>
                    <p>Avg Mean Value</p>
                  </div>
                  <div className="comparison-stat">
                    <span>{datasetSummary.csvOilCount}</span>
                    <p>Total Records</p>
                  </div>
                </div>
              </div>

              <div className="comparison-card">
                <h4>Non-Oil Records</h4>
                <div className="comparison-stats">
                  <div className="comparison-stat">
                    <span>{stats.avgPeakNoOil.toFixed(1)}</span>
                    <p>Avg Peak Value</p>
                  </div>
                  <div className="comparison-stat">
                    <span>{stats.avgMeanNoOil.toFixed(1)}</span>
                    <p>Avg Mean Value</p>
                  </div>
                  <div className="comparison-stat">
                    <span>{datasetSummary.csvNoOilCount}</span>
                    <p>Total Records</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="active-region-card">
            <p className="section-kicker">Detection Rate</p>
            <h3>{Math.round((datasetSummary.csvOilCount / datasetSummary.csvRows) * 100)}%</h3>
            <p className="active-region-text">
              Of the {datasetSummary.csvRows} records in this dataset, {datasetSummary.csvOilCount} are 
              classified as potential oil spills. This imbalanced ratio reflects real-world conditions 
              where true spills are relatively rare events.
            </p>
          </section>
        </div>
      </section>

      {/* Feature Explanation */}
      <section className="strategy-panel">
        <div className="region-copy">
          <p className="section-kicker">Understanding the Data</p>
          <h2>Feature Engineering for Spill Detection</h2>
        </div>

        <div className="strategy-grid">
          <article className="strategy-card">
            <h3>Texture Features</h3>
            <p>
              Features f_1 through f_15 capture texture patterns in SAR imagery, including 
              contrast, homogeneity, and entropy measures that distinguish oil from water.
            </p>
          </article>
          <article className="strategy-card">
            <h3>Geometric Features</h3>
            <p>
              Features f_16 through f_30 measure shape properties like area, perimeter, 
              compactness, and elongation that help identify oil slick boundaries.
            </p>
          </article>
          <article className="strategy-card">
            <h3>Spectral Features</h3>
            <p>
              Features f_31 through f_49 analyze backscatter intensity distributions, 
              capturing the unique radar reflection patterns of oil on water.
            </p>
          </article>
        </div>
      </section>
    </>
  );
}
