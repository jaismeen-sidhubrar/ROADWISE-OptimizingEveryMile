
const steps = [
  {
    number: "01",
    title: "Add Your Vehicle",
    description: "Enter your vehicle details to get started.",
  },
  {
    number: "02",
    title: "Plan Your Route",
    description: "Choose your destination and explore route options.",
  },
  {
    number: "03",
    title: "Optimize Your Journey",
    description: "Compare routes and estimated fuel costs.",
  },
];

export default function HowItWorks() {
  return (
    <section className="how-it-works" id="services">
      <p className="section-label">HOW IT WORKS</p>
      <h2>Three Simple Steps</h2>

      <div className="steps-grid">
        {steps.map((step) => (
          <article className="step-card" key={step.number}>
            <span>{step.number}</span>
            <h3>{step.title}</h3>
            <p>{step.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
