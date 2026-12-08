
export default function Hero({ onGetStarted }) {
  return (
    <section className="hero" id="home">
      <div className="hero-container">

        <div className="hero-content">
          <div className="eyebrow">
            <span className="eyebrow-dot"></span>
            SMART ROUTE OPTIMIZATION
          </div>

          <h1>
            Optimizing
            <br />
            <span>Every Mile</span>
            <br />
          </h1>

          <p className="hero-description">
            RoadWise helps you plan efficient multi-stop routes,
            reduce unnecessary travel, estimate fuel consumption,
            and understand the cost of every journey.
          </p>

          <div className="hero-buttons">
            <button
              type="button"
              className="primary-btn"
              onClick={onGetStarted}
            >
              Sign In <span>→</span>
            </button>

            <a href="#about" className="outline-btn">
              Explore RoadWise
            </a>
          </div>

          <div className="hero-mini-info">
            <div className="mini-item">
              <strong>01</strong>
              <span>Add your<br />stops</span>
            </div>

            <div className="mini-line"></div>

            <div className="mini-item">
              <strong>02</strong>
              <span>Optimize<br />your route</span>
            </div>

            <div className="mini-line"></div>

            <div className="mini-item">
              <strong>03</strong>
              <span>Save fuel<br />& cost</span>
            </div>
          </div>
        </div>

        <div className="hero-image-area">
          <div className="image-placeholder">
            <img
              src="/Assets/Images/Road.png"
              alt="RoadWise Route Optimization"
              className="hero-main-image"
            />
          </div>
        </div>

      </div>
    </section>
  );
}
