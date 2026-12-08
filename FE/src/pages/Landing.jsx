
import { useState } from "react";

import LandingNavbar from "../components/LandingNavbar";

import Hero from "../components/landing/Hero";
import About from "../components/landing/About";
import Partners from "../components/landing/Partners";
import Testimonials from "../components/landing/Testimonials";
import HowItWorks from "../components/landing/HowItWorks";
import FinalCTA from "../components/landing/FinalCTA";
import Footer from "../components/landing/Footer";

import LoginModal from "../components/auth/LoginModal";
import SignupModal from "../components/auth/SignupModal";

export default function Landing() {
  const [authMode, setAuthMode] = useState(null);

  const openLogin = () => setAuthMode("login");
  const openSignup = () => setAuthMode("signup");
  const closeAuth = () => setAuthMode(null);

  return (
    <>
      <LandingNavbar
        onSignIn={openLogin}
        onSignUp={openSignup}
      />

      <main>
        <Hero onGetStarted={openSignup} />

        <About />

        <Partners />

        <Testimonials />

        <HowItWorks />

        <FinalCTA onGetStarted={openSignup} />
      </main>

      <Footer
        onSignIn={openLogin}
        onSignUp={openSignup}
      />

      {authMode === "login" && (
        <LoginModal
          onClose={closeAuth}
          onSwitch={openSignup}
        />
      )}

      {authMode === "signup" && (
        <SignupModal
          onClose={closeAuth}
          onSwitch={openLogin}
        />
      )}
    </>
  );
}
