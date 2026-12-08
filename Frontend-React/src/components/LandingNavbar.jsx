
import { useState } from "react";

export default function LandingNavbar({ onSignIn, onSignUp }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const links = [
    ["Home", "#home"],
    ["About", "#about"],
    ["Services", "#services"],
    ["Testimonials", "#testimonials"],
  ];

  return (
    <header className="landing-navbar">
      <a href="#home" className="landing-logo">
        <img src="/Assets/Images/logo.png" alt="RoadWise" />
        <span>RoadWise</span>
      </a>

      <button
        className="mobile-menu-btn"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle navigation"
      >
        ☰
      </button>

      <nav className={menuOpen ? "nav-links open" : "nav-links"}>
        {links.map(([label, href]) => (
          <a key={href} href={href} onClick={() => setMenuOpen(false)}>
            {label}
          </a>
        ))}
      </nav>

      <div className="nav-actions">
        <button onClick={onSignIn}>Login</button>
        <button onClick={onSignUp}>Get Started</button>
      </div>
    </header>
  );
}
