const sections = [
  {
    title: "Inspiration",
    body:
      "This project grew out of our interest in environmental risk, public communication, and practical technology. Learning through speech and debate pushed us to look closely at biodiversity collapse, ecosystem fragility, and how quickly damage can spread when environmental systems are ignored. That made oil spills feel like more than isolated incidents. They became a clear example of how environmental harm, public policy, and human responsibility all collide.",
  },
  {
    title: "What it does",
    body:
      "OilWatch is a public-facing platform for understanding oil spill risk through multiple views. It includes SAR satellite imagery, spill analytics from structured records, an incident map, and a navigator tool for safer maritime route planning around active hazards.",
  },
  {
    title: "How we built it",
    body:
      "We built OilWatch as a React and TypeScript web app. We combined Sentinel-1 SAR image data, CSV-based spill records, and incident-based mapping to create separate but connected tools. The site was designed to make the data easier to explore for both technical and non-technical users.",
  },
  {
    title: "Challenges we ran into",
    body:
      "One challenge was making very different datasets feel coherent in one product. Satellite imagery, structured feature data, and incident mapping all work differently, so we had to think carefully about navigation, page structure, and how much detail to show without overwhelming the user.",
  },
  {
    title: "Accomplishments that we're proud of",
    body:
      "We are proud that OilWatch became more than a simple dataset viewer. It turned into a multi-part platform with route planning, map-based incident review, SAR image exploration, and analytics pages that each serve a different user need while still fitting into one project.",
  },
  {
    title: "What we learned",
    body:
      "We learned that good environmental technology is not only about model accuracy. It is also about communication, usability, and trust. Working on this project reinforced how important it is to present climate and biodiversity risks in ways that people can actually understand and act on.",
  },
  {
    title: "What's next for OilWatch",
    body:
      "Next, we want to connect OilWatch to live spill feeds, stronger geospatial mapping, better route overlays, and more realistic forecasting tools. We also want to improve how the site supports decision-making for mariners, researchers, and environmental responders.",
  },
];

const competitors = [
  {
    name: "SkyTruth Cerulean",
    description:
      "A satellite-based system for tracking ocean oil pollution and linking slicks to likely sources.",
  },
  {
    name: "EMSA CleanSeaNet",
    description:
      "A near-real-time European satellite service used by coastal authorities for oil spill and vessel detection.",
  },
  {
    name: "KSAT Oil Spill Detection Service",
    description:
      "A commercial satellite monitoring service focused on global operational oil spill detection.",
  },
  {
    name: "Miros Oil Spill Detection",
    description:
      "A real-time detection platform for offshore monitoring and coordinated response workflows.",
  },
];

export default function AboutPage() {
  return (
    <>
      <section className="hero-panel" style={{ gridTemplateColumns: "1fr" }}>
        <div className="hero-copy">
          <div className="pill">About Us</div>
          <h1 style={{ maxWidth: "none" }}>OilWatch was created by Aahan Shah, Avaneesh Dammanagari, and Siddharth Vedam.</h1>
          <p className="hero-text">
            We built this project to make oil spill risk easier to understand through mapping,
            satellite imagery, analytics, and route-planning tools.
          </p>
        </div>
      </section>

      <section className="workspace">
        <div className="workspace-topbar" style={{ display: "block" }}>
          <p className="section-kicker">Project Story</p>
          <h2>How OilWatch came together</h2>
        </div>

        <div className="about-grid">
          {sections.map((section) => (
            <article className="bibliography-card about-card" key={section.title}>
              <h3>{section.title}</h3>
              <p>{section.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="region-panel">
        <div className="region-copy">
          <p className="section-kicker">Competitors</p>
          <h2>Other platforms in the oil spill monitoring space</h2>
        </div>

        <div className="region-list" style={{ marginTop: "24px" }}>
          {competitors.map((competitor) => (
            <article className="region-card about-card" key={competitor.name}>
              <h3>{competitor.name}</h3>
              <p>{competitor.description}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
