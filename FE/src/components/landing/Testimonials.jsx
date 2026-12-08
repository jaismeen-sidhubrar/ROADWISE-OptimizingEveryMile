
import { useRef, useState } from "react";

const testimonials = [
  {
    name: "Aarav Raj",
    role: "Delivery Operations",
    initials: "AR",
    image: "https://randomuser.me/api/portraits/men/32.jpg",
    route: "DELHI → GURUGRAM → NOIDA",
    message:
      "I used to decide the order of stops manually. RoadWise made it much easier to understand which locations should come next and how much distance the complete delivery run would involve.",
    large: true,
  },
  {
    name: "Neha Sharma",
    role: "Small Business Owner",
    initials: "NS",
    image: "https://randomuser.me/api/portraits/women/44.jpg",
    route: "CHANDIGARH → MOHALI → KHARAR",
    message:
      "The distance and fuel breakdown gives me a much clearer picture of what a route will actually cost before starting the trip.",
    tag: "ROUTE PLANNING",
  },
  {
    name: "Vikram Kapoor",
    role: "Fleet Coordinator",
    initials: "VK",
    image: "https://randomuser.me/api/portraits/men/46.jpg",
    route: "LUDHIANA → JALANDHAR → AMRITSAR",
    message:
      "Instead of looking at a route as just a sequence of addresses, I can understand the actual distance behind it and plan the vehicle run more confidently.",
    tag: "LOGISTICS",
  },
  {
    name: "Riya Mehta",
    role: "Local Business Owner",
    initials: "RM",
    image: "https://randomuser.me/api/portraits/women/65.jpg",
    route: "JAIPUR → AJMER → KISHANGARH",
    message:
      "Earlier I spent a lot of time figuring out the order of my stops. RoadWise gives me a much cleaner picture of the complete journey.",
    tag: "BUSINESS",
  },
];

export default function Testimonials() {
  const sliderRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const scrollToCard = (index) => {
    const slider = sliderRef.current;
    if (!slider) return;

    const card = slider.children[index];
    if (!card) return;

    slider.scrollTo({
      left: card.offsetLeft - slider.offsetLeft,
      behavior: "smooth",
    });

    setActiveIndex(index);
  };

  const moveSlider = (direction) => {
    const next = Math.max(
      0,
      Math.min(testimonials.length - 1, activeIndex + direction)
    );

    scrollToCard(next);
  };

  return (
    <section className="users-section" id="users">
      <div className="section-container">

        <div className="section-top">
          <div className="section-number">03 / USER EXPERIENCES</div>
          <div className="section-line"></div>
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
            A simple interface, clear route information and
            practical insights that make every journey easier
            to understand.
          </p>
        </div>

        <div className="testimonial-slider-wrapper">

          <button
            type="button"
            className="review-arrow review-prev"
            onClick={() => moveSlider(-1)}
            disabled={activeIndex === 0}
            aria-label="Previous testimonial"
          >
            ←
          </button>

          <div
            className="testimonial-slider"
            ref={sliderRef}
            onScroll={(e) => {
              const slider = e.currentTarget;
              const cards = Array.from(slider.children);

              let closest = 0;
              let minDistance = Infinity;

              cards.forEach((card, index) => {
                const distance = Math.abs(
                  card.offsetLeft - slider.offsetLeft - slider.scrollLeft
                );

                if (distance < minDistance) {
                  minDistance = distance;
                  closest = index;
                }
              });

              setActiveIndex(closest);
            }}
          >
            {testimonials.map((item, index) => (
              <article
                className={`testimonial-card ${item.large ? "large-card" : ""}`}
                key={item.name}
              >
                <div className="review-image">
                  <img src={item.image} alt={item.name} />
                </div>

                {item.large ? (
                  <div className="quote-mark">“</div>
                ) : (
                  <div className="testimonial-top">
                    <span className="quote-small">“</span>
                    <span className="experience-tag">{item.tag}</span>
                  </div>
                )}

                <div className="review-rating">★★★★★</div>

                <span className="review-route">{item.route}</span>

                <p className={item.large ? "testimonial-text" : ""}>
                  {item.message}
                </p>

                <div className="testimonial-user">
                  <div className={`avatar avatar-${index + 1}`}>
                    {item.initials}
                  </div>

                  <div>
                    <strong>{item.name}</strong>
                    <span>{item.role}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <button
            type="button"
            className="review-arrow review-next"
            onClick={() => moveSlider(1)}
            disabled={activeIndex === testimonials.length - 1}
            aria-label="Next testimonial"
          >
            →
          </button>

        </div>

        <div className="review-dots">
          {testimonials.map((item, index) => (
            <button
              type="button"
              key={item.name}
              className={`review-dot ${activeIndex === index ? "active" : ""}`}
              onClick={() => scrollToCard(index)}
              aria-label={`Show testimonial ${index + 1}`}
            />
          ))}
        </div>

      </div>
    </section>
  );
}
