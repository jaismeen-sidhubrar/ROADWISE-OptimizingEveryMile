
import { useState } from "react";

export default function LandingNavbar({ onSignIn, onSignUp }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="navbar" id="navbar">
      <div className="nav-container">

        <a href="#home" className="logo" onClick={closeMenu}>
          <div className="logo-mark">R</div>
          <div className="logo-text">
            ROAD<span>WISE</span>
          </div>
        </a>

        <nav className={`nav-links ${menuOpen ? "mobile-active" : ""}`}>
          <a href="#home" onClick={closeMenu}>Home</a>
          <a href="#about" onClick={closeMenu}>About</a>
          <a href="#partners" onClick={closeMenu}>Partners</a>
          <a href="#users" onClick={closeMenu}>Users</a>
          <a href="#how-it-works" onClick={closeMenu}>
            How It Works
          </a>

          {menuOpen && (
            <>
              <button className="signin-btn" onClick={() => {
                closeMenu();
                onSignIn?.();
              }}>
                Sign In
              </button>

              <button className="nav-cta" onClick={() => {
                closeMenu();
                onSignUp?.();
              }}>
                Start Planning →
              </button>
            </>
          )}
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className="signin-btn"
            onClick={onSignIn}
          >
            Sign In
          </button>

          <button
            type="button"
            className="nav-cta"
            onClick={onSignUp}
          >
            Start Planning <span>↗</span>
          </button>
        </div>

        <button
          type="button"
          className="mobile-menu"
          id="mobileMenu"
          onClick={() => setMenuOpen(prev => !prev)}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          {menuOpen ? "×" : "☰"}
        </button>

      </div>
    </header>
  );
}
