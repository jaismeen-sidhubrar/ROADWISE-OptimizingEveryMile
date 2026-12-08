
const partners = [
  { name: "Swiggy", logo: "swiggy-logo", icon: "swiggy-icon", letter: "S" },
  { name: "Zomato", logo: "zomato-logo", icon: "zomato-icon", letter: "Z" },
  { name: "Blinkit", logo: "blinkit-logo", icon: "blinkit-icon", letter: "B" },
  { name: "Delivery", logo: "delivery-logo", letter: "DEL" },
  { name: "Logistics", logo: "logistics-logo", letter: "LOG" },
];

export default function Partners() {
  return (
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
            RoadWise is designed around the challenges faced by
            modern delivery and logistics operations.
          </p>
        </div>

        <div className="partner-strip">
          {partners.map((partner) => (
            <div className="partner" key={partner.name}>
              <div className={`partner-logo ${partner.logo}`}>
                <span className={partner.icon || ""}>
                  {partner.letter}
                </span>
              </div>
              <span>{partner.name}</span>
            </div>
          ))}
        </div>

        <div className="partner-note">
          <span>*</span>
          Example ecosystem / use-case organizations.
          RoadWise is designed to support similar delivery
          and logistics workflows.
        </div>

      </div>
    </section>
  );
}
