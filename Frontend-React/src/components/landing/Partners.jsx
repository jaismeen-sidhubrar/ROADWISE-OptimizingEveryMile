
const partners = [
  "Partner 1",
  "Partner 2",
  "Partner 3",
  "Partner 4",
];

export default function Partners() {
  return (
    <section className="partners-section">
      <p>OUR PARTNERS</p>
      <h2>Driving Innovation Together</h2>

      <div className="partners-list">
        {partners.map((partner) => (
          <div className="partner-item" key={partner}>
            {partner}
          </div>
        ))}
      </div>
    </section>
  );
}
