
import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import LogoutModal from "./LogoutModal";

const LINKS = [
  { to: "/dashboard", label: "Home" },
  { to: "/trip-assistant", label: "Trip Assistant" },
  { to: "/route-planner", label: "Find Route" },
  { to: "/route-history", label: "Route History" },
  { to: "/my-vehicles", label: "My Vehicles" },
  { to: "/profile", label: "Profile" },
];

export default function Navbar() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showLogout, setShowLogout] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);

    onScroll();
    window.addEventListener("scroll", onScroll);

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const closeMenu = () => setMenuOpen(false);

  const confirmLogout = () => {
    logout();
    setShowLogout(false);
    navigate("/", { replace: true });
  };

  return (
    <>
      <header
        className={`navbar${scrolled ? " scrolled" : ""}`}
        id="navbar"
      >
        <div className="nav-container">

          <Link to="/dashboard" className="logo">
            <div className="logo-mark">R</div>

            <div className="logo-text">
              ROAD<span>WISE</span>
            </div>
          </Link>

          <nav className={`nav-links${menuOpen ? " mobile-active" : ""}`}>
            {LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={closeMenu}
              >
                {link.label}
              </NavLink>
            ))}

            <a
              href="#"
              id="logoutBtn"
              onClick={(e) => {
                e.preventDefault();
                closeMenu();
                setShowLogout(true);
              }}
            >
              Log Out
            </a>
          </nav>

          <button
            className="mobile-menu"
            id="mobileMenu"
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
      </header>

      {showLogout && (
        <LogoutModal
          onBack={() => setShowLogout(false)}
          onConfirm={confirmLogout}
        />
      )}
    </>
  );
}
