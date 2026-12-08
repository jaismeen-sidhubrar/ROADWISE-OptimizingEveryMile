
export default function HowItWorks() {
  const steps = [
    {
      number: "01",
      title: "Add locations",
      description:
        "Enter the pickup or delivery locations for your journey.",
    },
    {
      number: "02",
      title: "Build your route",
      description:
        "RoadWise evaluates the possible visiting order for your stops.",
    },
    {
      number: "03",
      title: "Check the journey",
      description:
        "See the total distance and estimated fuel requirement.",
    },
    {
      number: "04",
      title: "Plan smarter",
      description:
        "Use the route information to make your trip more efficient.",
    },
  ];

  return (
    <section className="how-section" id="how-it-works">
      <div className="section-container">

        <div className="how-heading">
          <div className="section-number">04 / HOW IT WORKS</div>

          <h2>
            From a list of stops
            <br />
            to a <span>smarter journey.</span>
          </h2>
        </div>

        <div className="route-example">

          <div className="example-info">
            <span className="example-label">EXAMPLE ROUTE</span>

            <h3>
              Chandigarh
              <br />
              delivery run
            </h3>

            <p>
              Imagine a vehicle starting in Chandigarh
              with three delivery locations across the region.

              Instead of manually deciding the order,
              RoadWise evaluates the locations and creates
              a practical route.
            </p>

            <div className="example-settings">
              <div>
                <span>VEHICLE MILEAGE</span>
                <strong>12 km/L</strong>
              </div>

              <div>
                <span>FUEL PRICE</span>
                <strong>₹90/L</strong>
              </div>
            </div>
          </div>

          <div className="example-route">

            <div className="route-map">
              <div className="map-grid"></div>

              <svg viewBox="0 0 600 450" role="img" aria-label="Example route map">
                <path
                  d="M100 350 C150 270, 210 310, 280 190 S410 120, 500 80"
                  fill="none"
                  stroke="#a8c957"
                  strokeWidth="4"
                  strokeLinecap="round"
                />

                <circle cx="100" cy="350" r="10" />
                <circle cx="280" cy="190" r="10" />
                <circle cx="500" cy="80" r="10" />
              </svg>

              <div className="map-label label-start">CHANDIGARH</div>
              <div className="map-label label-a">MOHALI</div>
              <div className="map-label label-b">PATIALA</div>
              <div className="map-label label-c">CHANDIGARH</div>
            </div>

            <div className="route-summary">
              <div className="summary-route">
                <span>CHANDIGARH</span>
                <b>→</b>
                <span>MOHALI</span>
                <b>→</b>
                <span>PATIALA</span>
                <b>→</b>
                <span>CHANDIGARH</span>
              </div>

              <div className="summary-numbers">
                <div>
                  <span>TOTAL DISTANCE</span>
                  <strong>96.4 km</strong>
                </div>

                <div>
                  <span>FUEL REQUIRED</span>
                  <strong>8.0 L</strong>
                </div>

                <div>
                  <span>EST. COST</span>
                  <strong>₹720</strong>
                </div>
              </div>
            </div>

          </div>
        </div>

        <div className="algorithm-steps">
          {steps.map((step) => (
            <div className="algorithm-step" key={step.number}>
              <div className="algorithm-step-number">{step.number}</div>

              <div>
                <h4>{step.title}</h4>
                <p>{step.description}</p>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
