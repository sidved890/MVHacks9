import { Link } from "react-router-dom";
import MapView from "../components/MapView";
import { datasetSummary, heroMosaic } from "../dataCatalog";

const impactStats = [
  { value: "4.5M", label: "Gallons spilled annually", detail: "Average global marine oil spills per year" },
  { value: "30+", label: "Years to recover", detail: "Time for ecosystems to fully heal" },
  { value: "100K+", label: "Wildlife deaths", detail: "Per major spill incident" },
];

const quickActions = [
  {
    title: "Meet the team",
    description: "Read the project story, motivation, and what comes next.",
    to: "/about",
    action: "Open About",
  },
  {
    title: "Plan a route",
    description: "Check a vessel leg against current spill incidents.",
    to: "/navigator",
    action: "Open Navigator",
  },
  {
    title: "Browse SAR data",
    description: "Inspect labeled satellite tiles and compare samples.",
    to: "/sar-data",
    action: "Open SAR Data",
  },
  {
    title: "Review analytics",
    description: "Look through feature-based spill records.",
    to: "/csv-data",
    action: "Open Analytics",
  },
];

const environmentalHarms = [
  {
    title: "Marine Ecosystem Destruction",
    description: "Oil coats and suffocates marine life, from microscopic plankton to massive whales. The toxic compounds disrupt entire food chains, causing population collapses that take decades to recover.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
        <path d="M2 12h20" />
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
      </svg>
    ),
  },
  {
    title: "Seabird Devastation",
    description: "Oil destroys the waterproofing of bird feathers, leading to hypothermia. Birds attempting to clean themselves ingest toxic oil, causing organ damage, reproductive failure, and death.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M16 7h.01" />
        <path d="M3.4 18H12a8 8 0 0 0 8-8V7a4 4 0 0 0-7.28-2.3L2 20" />
        <path d="m20 7 2 .5-2 .5" />
        <path d="M10 18v3" />
        <path d="M14 17.75V21" />
        <path d="M7 18a6 6 0 0 0 3.84-10.61" />
      </svg>
    ),
  },
  {
    title: "Coastal Habitat Loss",
    description: "Mangroves, coral reefs, and wetlands suffer long-term contamination. These critical nursery habitats for fish and shellfish become toxic wastelands, collapsing commercial fisheries.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M8 3v4l-4 2v8" />
        <path d="M12 3v4l-4 2v8" />
        <path d="M16 3v4l-4 2v8" />
        <path d="M20 3v4l-4 2v8" />
        <path d="M4 21h16" />
      </svg>
    ),
  },
  {
    title: "Human Health Risks",
    description: "Coastal communities face contaminated seafood, polluted drinking water, and toxic air. Cleanup workers experience respiratory issues, neurological damage, and increased cancer rates.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
      </svg>
    ),
  },
  {
    title: "Economic Devastation",
    description: "Fishing industries collapse, tourism suffers, and property values plummet. The Deepwater Horizon spill cost over $65 billion in damages, cleanup, and legal settlements.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <line x1="12" x2="12" y1="2" y2="22" />
        <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
      </svg>
    ),
  },
  {
    title: "Long-term Contamination",
    description: "Oil persists in sediments and groundwater for decades. Chronic low-level exposure causes ongoing reproductive problems, developmental issues, and genetic damage in wildlife.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    ),
  },
];

const majorSpills = [
  { name: "Deepwater Horizon", year: "2010", location: "Gulf of Mexico", amount: "210 million gallons" },
  { name: "Ixtoc I", year: "1979", location: "Gulf of Mexico", amount: "140 million gallons" },
  { name: "Atlantic Empress", year: "1979", location: "Trinidad & Tobago", amount: "90 million gallons" },
  { name: "Fergana Valley", year: "1992", location: "Uzbekistan", amount: "88 million gallons" },
];

export default function HomePage() {
  return (
    <>
      {/* Hero Section */}
      <section className="hero-panel">
        <div className="hero-copy">
          <div className="pill">Environmental Crisis</div>
          <h1>The Hidden Toll of Oil Spills</h1>
          <p className="hero-text">
            Every year, millions of gallons of oil contaminate our oceans, devastating marine 
            ecosystems, killing wildlife, and poisoning coastal communities. Understanding 
            the data behind these disasters is the first step toward prevention.
          </p>

          <div className="hero-actions">
            <Link to="/navigator" className="action-primary">
              Launch Navigator
            </Link>
            <Link to="/sar-data" className="action-primary">
              Explore SAR Data
            </Link>
            <Link to="/csv-data" className="action-secondary">
              View Spill Analytics
            </Link>
          </div>

          <div className="hero-stats">
            {impactStats.map((stat) => (
              <article className="metric-card" key={stat.label}>
                <p className="metric-label">{stat.label}</p>
                <h2>{stat.value}</h2>
                <p className="metric-detail">{stat.detail}</p>
              </article>
            ))}
          </div>
        </div>

        <aside className="hero-visual">
          <div className="visual-header">
            <p className="section-kicker">SAR Detection Samples</p>
            <span>{heroMosaic.length} satellite tiles</span>
          </div>

          <div className="mosaic-grid">
            {heroMosaic.slice(0, 4).map((chip) => (
              <Link
                key={chip.id}
                to="/sar-data"
                className="mosaic-tile"
              >
                <img src={chip.src} alt={chip.fileName} />
                <div className="tile-overlay">
                  <span>{chip.labelName}</span>
                  <strong>{chip.regionCode}</strong>
                </div>
              </Link>
            ))}
          </div>
        </aside>
      </section>

      {/* Environmental Harms Section */}
      <section className="insight-band" style={{ display: "block" }}>
        <div className="insight-copy" style={{ maxWidth: "none", marginBottom: "24px" }}>
          <p className="section-kicker">Quick Start</p>
          <h2>Pick where you want to begin.</h2>
        </div>

        <div className="quick-actions-grid quick-actions-grid--four">
          {quickActions.map((action) => (
            <article className="harm-card quick-action-card" key={action.title}>
              <h3>{action.title}</h3>
              <p>{action.description}</p>
              <Link to={action.to} className="action-secondary quick-action-link">
                {action.action}
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="insight-band" style={{ display: "block" }}>
        <div className="insight-copy" style={{ maxWidth: "none", marginBottom: "24px" }}>
          <p className="section-kicker">Environmental Impact</p>
          <h2>How Oil Spills Devastate Our Planet</h2>
        </div>

        <div className="harms-grid">
          {environmentalHarms.map((harm) => (
            <article className="harm-card" key={harm.title}>
              <div className="harm-icon">{harm.icon}</div>
              <h3>{harm.title}</h3>
              <p>{harm.description}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Major Spills Timeline */}
      <section className="workspace">
        <div className="workspace-topbar" style={{ display: "block" }}>
          <p className="section-kicker">Historical Context</p>
          <h2>Largest Oil Spills in History</h2>
        </div>

        <div className="spills-timeline">
          {majorSpills.map((spill, index) => (
            <article className="spill-card" key={spill.name}>
              <div className="spill-rank">{index + 1}</div>
              <div className="spill-info">
                <h3>{spill.name}</h3>
                <p className="spill-meta">{spill.year} - {spill.location}</p>
                <p className="spill-amount">{spill.amount}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Dataset Preview */}
      <section className="region-panel">
        <div className="region-copy">
          <p className="section-kicker">Our Research Data</p>
          <h2>Analyze Real Satellite Detection Data</h2>
        </div>

        <div className="map-layout">
          <div className="map-card">
            <div className="dataset-preview">
              <div className="dataset-stat">
                <span>{datasetSummary.totalImages.toLocaleString()}</span>
                <p>SAR Satellite Images</p>
              </div>
              <div className="dataset-stat">
                <span>{datasetSummary.classOneCount.toLocaleString()}</span>
                <p>Oil Spill Detections</p>
              </div>
              <div className="dataset-stat">
                <span>{datasetSummary.regionCodes.length}</span>
                <p>Global Watch Zones</p>
              </div>
              <div className="dataset-stat">
                <span>{datasetSummary.csvRows.toLocaleString()}</span>
                <p>Signal Analysis Records</p>
              </div>
            </div>
            <p className="map-legend-text">
              Our dataset combines Sentinel-1 SAR satellite imagery with signal analysis 
              records, enabling machine learning models to detect potential oil spills 
              from space with high accuracy.
            </p>
          </div>

          <div className="active-region-card">
            <p className="section-kicker">Get Started</p>
            <h3>Explore the Data</h3>
            <div className="cta-buttons">
              <Link to="/sar-data" className="action-primary" style={{ display: "block", textAlign: "center" }}>
                SAR Satellite Imagery
              </Link>
              <Link to="/navigator" className="action-secondary" style={{ display: "block", textAlign: "center", marginTop: "12px" }}>
                Cerulean Navigator
              </Link>
              <Link to="/csv-data" className="action-secondary" style={{ display: "block", textAlign: "center", marginTop: "12px" }}>
                Signal Analytics
              </Link>
              <Link to="/bibliography" className="action-secondary" style={{ display: "block", textAlign: "center", marginTop: "12px" }}>
                Research Sources
              </Link>
            </div>
          </div>
        </div>
      </section>

      <MapView />

      {/* Call to Action */}
      <section className="strategy-panel">
        <div className="region-copy">
          <p className="section-kicker">Take Action</p>
          <h2>What Can Be Done?</h2>
        </div>

        <div className="strategy-grid">
          <article className="strategy-card">
            <h3>Early Detection</h3>
            <p>
              Satellite monitoring using SAR technology enables rapid detection of oil spills, 
              allowing response teams to act before contamination spreads to sensitive areas.
            </p>
          </article>
          <article className="strategy-card">
            <h3>Rapid Response</h3>
            <p>
              Deploying containment booms, skimmers, and dispersants within the first 24-48 hours 
              can dramatically reduce environmental damage and cleanup costs.
            </p>
          </article>
          <article className="strategy-card">
            <h3>Prevention</h3>
            <p>
              Stricter regulations, improved vessel maintenance, and advanced monitoring systems 
              can prevent spills before they happen, protecting both ecosystems and economies.
            </p>
          </article>
        </div>
      </section>
    </>
  );
}
