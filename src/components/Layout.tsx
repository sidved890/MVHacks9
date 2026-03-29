import { Outlet, Link, useLocation } from "react-router-dom";

const navLinks = [
  { path: "/", label: "Home", description: "Overview and key tools" },
  { path: "/about", label: "About", description: "Team, story, and project context" },
  { path: "/navigator", label: "Navigator", description: "Route planning around spills" },
  { path: "/sar-data", label: "SAR Data", description: "Satellite image explorer" },
  { path: "/csv-data", label: "Analytics", description: "Signal-based spill records" },
  { path: "/bibliography", label: "Sources", description: "Research and references" },
];

export default function Layout() {
  const location = useLocation();
  const currentPage =
    navLinks.find((link) => link.path === location.pathname) ?? navLinks[0];

  return (
    <div className="app-shell">
      <div className="background-grid" />
      <div className="background-glow background-glow-left" />
      <div className="background-glow background-glow-right" />

      <header className="site-header">
        <nav className="site-nav">
          <Link to="/" className="site-logo">
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M2 12c.8-.7 2.5-1.8 4.3-2.1 2.3-.4 4.3.6 5.7.9 1.5.2 2.9.1 4.2-.4 1.3-.5 2.9-1.5 4.8-1.4" />
              <path d="M2 17c.8-.7 2.5-1.8 4.3-2.1 2.3-.4 4.3.6 5.7.9 1.5.2 2.9.1 4.2-.4 1.3-.5 2.9-1.5 4.8-1.4" />
              <path d="M2 7c.8-.7 2.5-1.8 4.3-2.1 2.3-.4 4.3.6 5.7.9 1.5.2 2.9.1 4.2-.4 1.3-.5 2.9-1.5 4.8-1.4" />
            </svg>
            <span>OilWatch</span>
          </Link>

          <div className="nav-links">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`nav-link ${location.pathname === link.path ? "is-active" : ""}`}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </nav>

        <div className="mobile-nav-links">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`mobile-nav-link ${location.pathname === link.path ? "is-active" : ""}`}
            >
              {link.label}
            </Link>
          ))}
        </div>
      </header>

      <main className="page">
        <section className="page-intro">
          <p className="section-kicker">Current page</p>
          <div className="page-intro-row">
            <h1>{currentPage.label}</h1>
            <p>{currentPage.description}</p>
          </div>
        </section>

        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="footer-content">
          <div className="footer-brand">
            <Link to="/" className="site-logo">
              <svg
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M2 12c.8-.7 2.5-1.8 4.3-2.1 2.3-.4 4.3.6 5.7.9 1.5.2 2.9.1 4.2-.4 1.3-.5 2.9-1.5 4.8-1.4" />
                <path d="M2 17c.8-.7 2.5-1.8 4.3-2.1 2.3-.4 4.3.6 5.7.9 1.5.2 2.9.1 4.2-.4 1.3-.5 2.9-1.5 4.8-1.4" />
                <path d="M2 7c.8-.7 2.5-1.8 4.3-2.1 2.3-.4 4.3.6 5.7.9 1.5.2 2.9.1 4.2-.4 1.3-.5 2.9-1.5 4.8-1.4" />
              </svg>
              <span>OilWatch</span>
            </Link>
            <p className="footer-tagline">
              Raising awareness about the environmental impact of oil spills through
              data visualization and satellite imagery analysis. Built for MVHacks9.
            </p>
          </div>

          <div className="footer-links">
            <div className="footer-column">
              <h4>Navigation</h4>
              {navLinks.map((link) => (
                <Link key={link.path} to={link.path}>
                  {link.label}
                </Link>
              ))}
            </div>

            <div className="footer-column">
              <h4>Data Sources</h4>
              <a href="https://www.kaggle.com/" target="_blank" rel="noopener noreferrer">
                Kaggle Datasets
              </a>
              <a href="https://sentinel.esa.int/" target="_blank" rel="noopener noreferrer">
                Sentinel-1 SAR
              </a>
              <a href="https://www.noaa.gov/" target="_blank" rel="noopener noreferrer">
                NOAA
              </a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>MVHacks9 Project. Data sourced from Sentinel-1 SAR imagery and public datasets.</p>
        </div>
      </footer>
    </div>
  );
}
