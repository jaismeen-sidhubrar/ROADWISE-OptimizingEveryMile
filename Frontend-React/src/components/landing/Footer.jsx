
export default function Footer({ onSignIn, onSignUp }) {
  return (
    <footer className="footer">
      <div className="footer-container">

        <div className="footer-main">
          <a href="#home" className="logo footer-logo">
            <div className="logo-mark">R</div>

            <div className="logo-text">
              ROAD<span>WISE</span>
            </div>
          </a>

          <p>
            Vehicle route and fuel cost optimization
            designed to help every journey make more sense.
          </p>

          <div className="footer-socials">
            <a href="#home" aria-label="LinkedIn">in</a>
            <a href="#home" aria-label="X">X</a>
            <a href="#home" aria-label="Google">G</a>
          </div>
        </div>

        <div className="footer-column">
          <span>PRODUCT</span>

          <a href="#how-it-works">Route Planner</a>

          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              onSignIn?.();
            }}
          >
            Saved Plans
          </a>

          <a href="#how-it-works">How It Works</a>
        </div>

        <div className="footer-column">
          <span>COMPANY</span>

          <a href="#about">About</a>
          <a href="#partners">Ecosystem</a>
          <a href="#users">User Experiences</a>
        </div>

        <div className="footer-column">
          <span>GET STARTED</span>

          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              onSignIn?.();
            }}
          >
            Sign In
          </a>

          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              onSignUp?.();
            }}
          >
            Start Planning
          </a>

          <a href="mailto:roadwise@email.com">
            contact : roadwise@email.com
          </a>
        </div>

      </div>

      <div className="footer-bottom">
        <span>
          © {new Date().getFullYear()} RoadWise. All rights reserved.
        </span>

        <span>
          Built to optimize every mile.
        </span>
      </div>
    </footer>
  );
}
