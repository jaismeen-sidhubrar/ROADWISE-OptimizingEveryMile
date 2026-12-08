import { useState } from "react";
import { Link } from "react-router-dom";
import "../index.css";

export default function Landing() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <nav className="navbar">
        <div className="nav-container">
          <Link to="/" className="logo">
            <div className="logo-mark">R</div>
            <div className="logo-text">
              ROAD <span>WISE</span>
            </div>
          </Link>

          <button
            className="mobile-menu"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation"
          >
            ☰
          </button>

          <div className={`nav-links ${menuOpen ? "mobile-active" : ""}`}>
            <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
            <a href="#partners" onClick={() => setMenuOpen(false)}>Ecosystem</a>
            <a href="#users" onClick={() => setMenuOpen(false)}>Reviews</a>
            <a href="#how" onClick={() => setMenuOpen(false)}>How it works</a>
          </div>

          <div className="nav-actions">
            <a href="#login" className="nav-login">Sign In</a>
            <a href="#signup" className="primary-btn">Get Started →</a>
          </div>
        </div>
      </nav>

      <main>
        <section className="hero">
          <div className="hero-container">
            <div className="hero-content">
              <span className="hero-label">SMARTER ROUTES. BETTER JOURNEYS.</span>
              <h1>
                Every mile
                <br />
                <span>has a purpose.</span>
              </h1>
              <p className="hero-description">
                Optimize your vehicle routes, reduce unnecessary travel,
                and understand your fuel costs before you start your journey.
              </p>

              <div className="hero-buttons">
                <a href="#signup" className="primary-btn">
                  Get Started <span>→</span>
                </a>
                <a href="#about" className="outline-btn">
                  Explore RoadWise
                </a>
              </div>

              <div className="hero-mini-info">
                <div className="mini-item">
                  <strong>01</strong>
                  <span>Add your stops</span>
                </div>
                <div className="mini-line" />
                <div className="mini-item">
                  <strong>02</strong>
                  <span>Optimize your route</span>
                </div>
                <div className="mini-line" />
                <div className="mini-item">
                  <strong>03</strong>
                  <span>Save fuel & cost</span>
                </div>
              </div>
            </div>

            <div className="hero-image-area">
              <div className="image-placeholder">
                <img
                  className="hero-main-image"
                  src="/Assets/Assets/Images/Road.png"
                  alt="RoadWise route optimization"
                />
              </div>
            </div>
          </div>
        </section>

        <section className="about-section" id="about">
          <div className="section-container">
            <div className="section-top">
              <div className="section-number">01 / ABOUT US</div>
              <div className="section-line" />
              <div className="section-small-text">
                A smarter way to think about routes.
              </div>
            </div>

            <div className="about-main">
              <div className="about-title">
                <h2>
                  We believe
                  <br />
                  <span>every mile</span>
                  <br />
                  should matter.
                </h2>
              </div>

              <div className="about-description">
                <p className="about-large">
                  RoadWise is a vehicle route and fuel cost optimization
                  platform designed to transform a simple list of stops
                  into an intelligent journey.
                </p>
                <p>
                  RoadWise evaluates the locations you provide and helps
                  arrange them into a practical and efficient journey.
                </p>
                <p>
                  Understand total distance, estimated fuel consumption,
                  and expected fuel cost before you start driving.
                </p>
                <a className="about-link" href="#how">
                  Discover how it works <span>↗</span>
                </a>
              </div>
            </div>

            <div className="about-stats">
              {[
                ["01", "Enter your locations"],
                ["02", "Get a smarter visiting order"],
                ["03", "Understand distance"],
                ["04", "Estimate fuel & cost"],
              ].map(([number, label]) => (
                <div className="about-stat" key={number}>
                  <strong>{number}</strong>
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="partners-section" id="partners">
          <div className="section-container">
            <div className="partners-heading">
              <div className="section-number">02 / ECOSYSTEM</div>
              <h2>
                Built for the world
                <br />
                of <span>last-mile delivery.</span>
              </h2>
              <p>
                Designed around the challenges faced by modern delivery
                and logistics operations.
              </p>
            </div>

            <div className="partner-strip">
              {["Swiggy", "Zomato", "Blinkit", "Delivery", "Logistics"].map(
                (partner) => (
                  <div className="partner" key={partner}>
                    <div className="partner-logo">{partner[0]}</div>
                    <span>{partner}</span>
                  </div>
                )
              )}
            </div>
          </div>
        </section>

        <section className="users-section" id="users">
          <div className="section-container">
            <div className="section-top">
              <div className="section-number">03 / USER EXPERIENCES</div>
              <div className="section-line" />
              <div className="section-small-text">
                Designed around real route-planning needs.
              </div>
            </div>

            <div className="users-heading">
              <h2>
                People plan better
                <br />
                when routes make <span>sense.</span>
              </h2>
              <p>
                A simple interface, clear route information, and practical
                insights that make every journey easier to understand.
              </p>
            </div>

            <div className="testimonial-slider">
              {[
                {
                  name: "Aarav Raj",
                  role: "Delivery Operations",
                  route: "DELHI → GURUGRAM → NOIDA",
                  quote: "RoadWise makes it easier to understand the order of stops and the distance involved.",
                },
                {
                  name: "Neha Sharma",
                  role: "Small Business Owner",
                  route: "CHANDIGARH → MOHALI → KHARAR",
                  quote: "The distance and fuel breakdown gives me a clearer picture of route costs.",
                },
                {
                  name: "Vikram Kapoor",
                  role: "Fleet Coordinator",
                  route: "LUDHIANA → JALANDHAR → AMRITSAR",
                  quote: "I can understand the distance behind a route and plan more confidently.",
                },
              ].map((review) => (
                <article className="testimonial-card" key={review.name}>
                  <div className="review-rating">★★★★★</div>
                  <span className="review-route">{review.route}</span>
                  <p>{review.quote}</p>
                  <div className="testimonial-user">
                    <strong>{review.name}</strong>
                    <span>{review.role}</span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="how-section" id="how">
          <div className="section-container">
            <div className="section-number">04 / THE PROCESS</div>
            <div className="how-heading">
              <h2>
                Planning made <span>simple.</span>
              </h2>
            </div>

            <div className="algorithm-steps">
              {[
                ["01", "Add locations", "Enter your starting point and destinations."],
                ["02", "Select vehicle", "Choose the vehicle for your journey."],
                ["03", "Optimize route", "Find an efficient order for your stops."],
                ["04", "Review results", "Understand distance and estimated fuel cost."],
              ].map(([number, heading, description]) => (
                <div className="algorithm-step" key={number}>
                  <span className="algorithm-step-number">{number}</span>
                  <div>
                    <h4>{heading}</h4>
                    <p>{description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="final-cta">
          <div className="final-cta-content">
            <span className="cta-label">YOUR NEXT JOURNEY STARTS HERE</span>
            <h2>
              Make every
              <br />
              mile <span>count.</span>
            </h2>
            <p>
              Plan smarter routes and get a clearer picture of your journey.
            </p>
            <a href="#signup" className="primary-btn cta-button">
              Get Started →
            </a>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="footer-container">
          <div className="footer-main">
            <Link to="/" className="logo">
              <div className="logo-mark">R</div>
              <div className="logo-text">ROAD <span>WISE</span></div>
            </Link>
            <p>
              Vehicle route and fuel cost optimization designed to help
              every journey make more sense.
            </p>
          </div>

          <div className="footer-column">
            <span>PRODUCT</span>
            <a href="#how">How it works</a>
            <a href="#about">About</a>
          </div>

          <div className="footer-column">
            <span>ACCOUNT</span>
            <a href="#login">Sign in</a>
            <a href="#signup">Create account</a>
          </div>

          <div className="footer-column">
            <span>ROADWISE</span>
            <Link to="/">Home</Link>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 RoadWise. All rights reserved.</span>
          <span>Built for smarter journeys.</span>
        </div>
      </footer>
    </>
  );
}