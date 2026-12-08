
export default function About() {
  const stats = [
    { number: "01", text: <>Enter your<br />locations</> },
    { number: "02", text: <>Get a smarter<br />visiting order</> },
    { number: "03", text: <>Understand<br />distance</> },
    { number: "04", text: <>Estimate fuel<br />& cost</> },
  ];

  return (
    <section className="about-section" id="about">
      <div className="section-container">

        <div className="section-top">
          <div className="section-number">01 / ABOUT US</div>
          <div className="section-line"></div>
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
              RoadWise is a vehicle route and fuel cost
              optimization platform designed to transform
              a simple list of stops into an intelligent journey.
            </p>

            <p>
              When a vehicle has multiple pickup or delivery
              locations, the order in which those stops are
              visited can significantly affect the total distance
              travelled.
            </p>

            <p>
              RoadWise evaluates the locations you provide and
              helps arrange them into a practical and efficient
              journey, giving you a clearer view of the route
              before you start driving.
            </p>

            <p>
              The result is more than just a route. It provides
              a clear picture of total distance, estimated fuel
              consumption and expected fuel cost.
            </p>

            <a href="#how-it-works" className="about-link">
              Explore how it works <span>↗</span>
            </a>
          </div>

        </div>

        <div className="about-stats">
          {stats.map((stat) => (
            <div className="about-stat" key={stat.number}>
              <strong>{stat.number}</strong>
              <span>{stat.text}</span>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
