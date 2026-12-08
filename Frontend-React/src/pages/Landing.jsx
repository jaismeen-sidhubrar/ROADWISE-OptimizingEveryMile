import { useState } from "react";
import LandingNavbar from "../components/LandingNavbar";
import Hero from "../components/landing/Hero";
import About from "../components/landing/About";
import Partners from "../components/landing/Partners";
import Testimonials from "../components/landing/Testimonials";
import HowItWorks from "../components/landing/HowItWorks";
import Footer from "../components/landing/Footer";

export default function Landing() {
  const [authMode, setAuthMode] = useState(null);

  return (
    <>
      <LandingNavbar
        onSignIn={() => setAuthMode("login")}
        onSignUp={() => setAuthMode("signup")}
      />

      <main>
        <Hero onGetStarted={() => setAuthMode("signup")} />
        <About />
        <Partners />
        <HowItWorks />
        <Testimonials />
      </main>

      <Footer />

      {authMode && (
        <div className="auth-placeholder">
          <button onClick={() => setAuthMode(null)}>Close</button>
          <p>{authMode === "login" ? "Login" : "Signup"} will appear here.</p>
        </div>
      )}
    </>
  );
}
