
const testimonials = [
  {
    name: "Alex Morgan",
    role: "Regular User",
    message:
      "RoadWise makes planning daily journeys much easier. The route suggestions save time.",
  },
  {
    name: "Sarah Wilson",
    role: "Vehicle Owner",
    message:
      "Having route planning and vehicle management in one place is incredibly useful.",
  },
  {
    name: "David Miller",
    role: "Frequent Traveller",
    message:
      "The interface is simple and the fuel cost estimates help me plan better.",
  },
];

export default function Testimonials() {
  return (
    <section className="testimonials-section" id="testimonials">
      <p className="section-label">TESTIMONIALS</p>
      <h2>What Our Users Say</h2>

      <div className="testimonial-grid">
        {testimonials.map((item) => (
          <article className="testimonial-card" key={item.name}>
            <p>"{item.message}"</p>
            <h3>{item.name}</h3>
            <span>{item.role}</span>
          </article>
        ))}
      </div>
    </section>
  );
}
