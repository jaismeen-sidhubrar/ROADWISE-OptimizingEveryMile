
export default function Hero({ onGetStarted }) {
  return (
    <section className="hero-section" id="home">
      <div className="hero-content">
        <p className="hero-tagline">SMARTER JOURNEYS START HERE</p>

        <h1>
          Optimizing Every <span>Mile</span>
        </h1>

        <p>
          Plan smarter routes, monitor your vehicles, and optimize fuel
          expenses with RoadWise.
        </p>

        <div className="hero-actions">
          <button onClick={onGetStarted}>Get Started</button>
          <a href="#about">Explore More</a>
        </div>
      </div>

      <div className="hero-image">
        <img src="/Assets/Images/landing.png" alt="RoadWise route planning" />
      </div>
    </section>
  );
}
