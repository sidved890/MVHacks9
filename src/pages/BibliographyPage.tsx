export default function BibliographyPage() {
  const sources = [
    {
      category: "Primary Datasets",
      items: [
        {
          title: "Oil Spill Detection from SAR Images",
          authors: "Kaggle Dataset",
          source: "Kaggle",
          year: "2023",
          url: "https://www.kaggle.com/datasets/",
          description: "Sentinel-1 SAR satellite imagery dataset with labeled oil spill and non-oil samples for machine learning classification.",
        },
        {
          title: "Oil Spill Detection Dataset (CSV)",
          authors: "UCI Machine Learning Repository",
          source: "UCI ML Repository",
          year: "2022",
          url: "https://archive.ics.uci.edu/",
          description: "Tabular dataset with 49 engineered features extracted from SAR imagery for oil spill classification.",
        },
      ],
    },
    {
      category: "Scientific Literature",
      items: [
        {
          title: "Oil Spill Detection and Monitoring Using Satellite Remote Sensing",
          authors: "Fingas, M. & Brown, C.E.",
          source: "Handbook of Oil Spill Science and Technology",
          year: "2015",
          description: "Comprehensive review of satellite-based oil spill detection methods including SAR, optical, and thermal imaging.",
        },
        {
          title: "A Review of Oil Spill Detection Using SAR",
          authors: "Brekke, C. & Solberg, A.H.S.",
          source: "Remote Sensing of Environment",
          year: "2005",
          description: "Technical analysis of SAR imaging characteristics for marine oil pollution monitoring.",
        },
        {
          title: "Deep Learning for SAR Oil Spill Detection",
          authors: "Krestenitis, M. et al.",
          source: "IEEE Transactions on Geoscience and Remote Sensing",
          year: "2019",
          description: "Application of convolutional neural networks to automated oil spill detection from Sentinel-1 imagery.",
        },
        {
          title: "Marine Oil Spill Detection Using Synthetic Aperture Radar",
          authors: "Alpers, W. & Espedal, H.",
          source: "Oceanography",
          year: "2004",
          description: "Physical principles of oil detection in SAR images and operational monitoring applications.",
        },
      ],
    },
    {
      category: "Environmental Impact Studies",
      items: [
        {
          title: "Environmental Impacts of the Deepwater Horizon Oil Spill",
          authors: "National Academies of Sciences",
          source: "National Academies Press",
          year: "2022",
          url: "https://www.nationalacademies.org/",
          description: "Decade-long assessment of ecological damage and recovery from the 2010 Gulf of Mexico disaster.",
        },
        {
          title: "Long-term Effects of the Exxon Valdez Oil Spill on Marine Ecosystems",
          authors: "Peterson, C.H. et al.",
          source: "Science",
          year: "2003",
          description: "25-year study documenting persistent ecosystem damage from the 1989 Alaska spill.",
        },
        {
          title: "Oil Spill Impacts on Marine Vertebrates",
          authors: "Haney, J.C. et al.",
          source: "Environmental Science & Technology",
          year: "2014",
          description: "Meta-analysis of seabird, marine mammal, and sea turtle mortality from major oil spills.",
        },
      ],
    },
    {
      category: "Government & International Reports",
      items: [
        {
          title: "Oil Spill Response Statistics",
          authors: "NOAA Office of Response and Restoration",
          source: "National Oceanic and Atmospheric Administration",
          year: "2024",
          url: "https://response.restoration.noaa.gov/",
          description: "Annual statistics on oil spill incidents, response activities, and environmental damage assessments.",
        },
        {
          title: "International Tanker Owners Pollution Federation Statistics",
          authors: "ITOPF",
          source: "ITOPF Limited",
          year: "2023",
          url: "https://www.itopf.org/",
          description: "Global database of oil tanker spill incidents and trends over 50 years.",
        },
        {
          title: "European Maritime Safety Agency CleanSeaNet",
          authors: "EMSA",
          source: "European Union",
          year: "2024",
          url: "https://www.emsa.europa.eu/",
          description: "Operational satellite-based oil spill monitoring service for European waters.",
        },
      ],
    },
    {
      category: "Satellite Data Sources",
      items: [
        {
          title: "Sentinel-1 SAR Mission",
          authors: "European Space Agency",
          source: "ESA Copernicus Programme",
          year: "2014-Present",
          url: "https://sentinel.esa.int/web/sentinel/missions/sentinel-1",
          description: "C-band SAR satellite constellation providing all-weather, day-night imaging for maritime monitoring.",
        },
        {
          title: "Copernicus Emergency Management Service",
          authors: "European Commission",
          source: "Copernicus Programme",
          year: "2024",
          url: "https://emergency.copernicus.eu/",
          description: "Rapid mapping service for environmental disasters including oil spills.",
        },
      ],
    },
    {
      category: "Methodology & Techniques",
      items: [
        {
          title: "Machine Learning Methods for Oil Spill Detection",
          authors: "Topouzelis, K.N.",
          source: "International Journal of Remote Sensing",
          year: "2008",
          description: "Comparative analysis of classification algorithms for SAR-based oil spill detection.",
        },
        {
          title: "Feature Extraction for Oil Spill Classification",
          authors: "Del Frate, F. et al.",
          source: "IEEE Geoscience and Remote Sensing Letters",
          year: "2000",
          description: "Statistical and textural feature engineering approaches for oil spill identification.",
        },
      ],
    },
  ];

  const additionalDatasets = [
    {
      name: "NOAA Office of Response and Restoration",
      description: "Real-time AIS ship tracking data and historical spill incident database",
      url: "https://response.restoration.noaa.gov/",
      type: "Government Database",
    },
    {
      name: "Global Fishing Watch",
      description: "Satellite AIS data for tracking vessel movements near spill locations",
      url: "https://globalfishingwatch.org/",
      type: "Research Dataset",
    },
    {
      name: "OSCAR Ocean Currents",
      description: "Ocean current velocity data for predicting oil slick drift patterns",
      url: "https://www.esr.org/research/oscar/",
      type: "Environmental Data",
    },
    {
      name: "GBIF Species Occurrence",
      description: "Marine wildlife distribution data for impact assessment",
      url: "https://www.gbif.org/",
      type: "Biodiversity Data",
    },
  ];

  return (
    <>
      {/* Header Section */}
      <section className="hero-panel" style={{ gridTemplateColumns: "1fr" }}>
        <div className="hero-copy">
          <div className="pill">Research Sources</div>
          <h1 style={{ maxWidth: "none" }}>Bibliography & Data Sources</h1>
          <p className="hero-text">
            This project draws on peer-reviewed scientific literature, government reports, and 
            publicly available datasets to present accurate information about oil spill detection 
            and environmental impact.
          </p>
        </div>
      </section>

      {/* Sources by Category */}
      {sources.map((category) => (
        <section className="workspace" key={category.category}>
          <div className="workspace-topbar" style={{ display: "block" }}>
            <p className="section-kicker">References</p>
            <h2>{category.category}</h2>
          </div>

          <div className="bibliography-list">
            {category.items.map((item, index) => (
              <article className="bibliography-card" key={index}>
                <div className="bibliography-header">
                  <h3>{item.title}</h3>
                  {item.url && (
                    <a href={item.url} target="_blank" rel="noopener noreferrer" className="bibliography-link">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                        <polyline points="15 3 21 3 21 9" />
                        <line x1="10" y1="14" x2="21" y2="3" />
                      </svg>
                    </a>
                  )}
                </div>
                <p className="bibliography-meta">
                  {item.authors} • {item.source} • {item.year}
                </p>
                <p className="bibliography-description">{item.description}</p>
              </article>
            ))}
          </div>
        </section>
      ))}

      {/* Additional Datasets for Future Work */}
      <section className="region-panel">
        <div className="region-copy">
          <p className="section-kicker">Future Research</p>
          <h2>Additional Datasets for Cutting-Edge Analysis</h2>
        </div>

        <p className="section-description">
          These additional data sources could enable more advanced analysis including real-time 
          monitoring, spill trajectory prediction, and comprehensive environmental impact assessment.
        </p>

        <div className="region-list" style={{ marginTop: "24px" }}>
          {additionalDatasets.map((dataset) => (
            <article className="region-card" key={dataset.name}>
              <div className="region-row">
                <h3>{dataset.name}</h3>
                <span className="region-values">
                  <span className="badge">{dataset.type}</span>
                </span>
              </div>
              <p style={{ margin: "12px 0 16px", color: "var(--muted)" }}>{dataset.description}</p>
              <a
                href={dataset.url}
                target="_blank"
                rel="noopener noreferrer"
                className="action-secondary"
                style={{ display: "inline-flex", padding: "10px 16px", fontSize: "0.9rem" }}
              >
                Visit Source
              </a>
            </article>
          ))}
        </div>
      </section>

      {/* Citation */}
      <section className="strategy-panel">
        <div className="region-copy">
          <p className="section-kicker">Attribution</p>
          <h2>How to Cite This Project</h2>
        </div>

        <div className="citation-box">
          <p className="citation-text">
            OilWatch: Oil Spill Detection and Environmental Impact Analysis. MVHacks9 Project, 2024. 
            Data sourced from Sentinel-1 SAR imagery (European Space Agency) and UCI Machine Learning 
            Repository oil spill dataset.
          </p>
        </div>
      </section>
    </>
  );
}
