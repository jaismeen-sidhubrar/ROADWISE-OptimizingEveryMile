
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { validateSignup } from "../../utils/validation";
import { signupUser } from "../../services/authService";
import { useAuth } from "../../context/AuthContext";

export default function SignupModal({ onClose, onSwitch }) {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validateSignup(form);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    setError("");
    setErrors({});

    try {
      const { confirmPassword, ...userData } = form;

      const data = await signupUser(userData);

      login(data);
      onClose();
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Unable to create account. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="auth-overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="auth-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="signup-title"
      >
        <button
          type="button"
          className="auth-close"
          onClick={onClose}
          aria-label="Close signup"
        >
          ×
        </button>

        <div className="auth-logo">
          <div className="logo-mark">R</div>
          <span>ROAD<span>WISE</span></span>
        </div>

        <span className="auth-eyebrow">GET STARTED</span>

        <h2 id="signup-title">Create Account</h2>

        <p className="auth-subtitle">
          Join RoadWise today
        </p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="auth-field">
            <label htmlFor="signup-name">Full Name</label>

            <input
              id="signup-name"
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Enter your full name"
              autoComplete="name"
              required
            />

            {errors.name && (
              <p className="form-error">{errors.name}</p>
            )}
          </div>

          <div className="auth-field">
            <label htmlFor="signup-email">Email Address</label>

            <input
              id="signup-email"
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Enter your email"
              autoComplete="email"
              required
            />

            {errors.email && (
              <p className="form-error">{errors.email}</p>
            )}
          </div>

          <div className="auth-field">
            <label htmlFor="signup-password">Password</label>

            <input
              id="signup-password"
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Create a password"
              autoComplete="new-password"
              required
            />

            {errors.password && (
              <p className="form-error">{errors.password}</p>
            )}
          </div>

          <div className="auth-field">
            <label htmlFor="signup-confirm-password">
              Confirm Password
            </label>

            <input
              id="signup-confirm-password"
              type="password"
              name="confirmPassword"
              value={form.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm your password"
              autoComplete="new-password"
              required
            />

            {errors.confirmPassword && (
              <p className="form-error">
                {errors.confirmPassword}
              </p>
            )}
          </div>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading ? "Creating Account..." : "Create Account"}
            {!loading && <span>→</span>}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account?

          <button type="button" onClick={onSwitch}>
            Login
          </button>
        </p>
      </div>
    </div>
  );
}
