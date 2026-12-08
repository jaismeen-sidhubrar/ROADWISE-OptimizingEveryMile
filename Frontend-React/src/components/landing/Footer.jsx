
export default function Footer() {
  return (
    <footer className="landing-footer">
      <div>
        <h2>RoadWise</h2>
        <p>Optimizing Every Mile.</p>
      </div>

      <div className="footer-links">
        <a href="#home">Home</a>
        <a href="#about">About</a>
        <a href="#services">Services</a>
        <a href="#testimonials">Testimonials</a>
      </div>

      <p>© {new Date().getFullYear()} RoadWise. All rights reserved.</p>
    </footer>
  );
}
