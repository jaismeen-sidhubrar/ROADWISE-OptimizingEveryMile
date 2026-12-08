
export default function FinalCTA({ onGetStarted }) {
  return (
    <section className="final-cta">
      <div className="cta-decoration"></div>

      <div className="final-cta-content">
        <span className="cta-label">
          READY TO MOVE SMARTER?
        </span>

        <h2>
          Your route.
          <br />
          <span>Our solution.</span>
        </h2>

        <p>
          Add your stops and let RoadWise find an efficient
          journey for you.
        </p>

        <button
          type="button"
          className="primary-btn cta-button"
          onClick={onGetStarted}
        >
          Start Planning <span>→</span>
        </button>
      </div>
    </section>
  );
}
