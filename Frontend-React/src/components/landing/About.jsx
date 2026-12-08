
export default function About() {
  return (
    <section className="about-section" id="about">
      <div className="about-image">
        <img src="/Assets/Images/Road.png" alt="RoadWise route visualization" />
      </div>

      <div className="about-content">
        <p className="section-label">ABOUT ROADWISE</p>
        <h2>Make Every Journey Count</h2>

        <p>
          RoadWise helps users plan efficient routes, manage vehicles,
          and understand fuel costs through intelligent route optimization.
        </p>

        <p>
          Our goal is to make everyday travel more efficient by bringing
          route planning and vehicle management together.
        </p>

        <a href="#services">Discover More</a>
      </div>
    </section>
  );
}
