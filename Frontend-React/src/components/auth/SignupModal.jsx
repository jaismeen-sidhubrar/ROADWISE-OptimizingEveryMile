import { validateSignup } from "../../utils/validation";
import { useState } from "react";

export default function SignupModal({ onClose, onSwitch }) {
    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
    });
    const [errors, setErrors] = useState({});

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const validationErrors = validateSignup(form);

        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        setErrors({});
        // Continue to signup API integration.
    };

    return (
        <div className="auth-overlay">
            <div className="auth-modal">
                <button className="auth-close" onClick={onClose}>×</button>

                <h2>Create Account</h2>
                <p>Join RoadWise today</p>


                <form onSubmit={handleSubmit}>
                    <label>Full Name</label>
                    <input
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        placeholder="Enter your name"
                        required
                    />
                    {errors.name && (
                        <p className="form-error">{errors.name}</p>
                    )}

                    <label>Email</label>
                    <input
                        type="email"
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        placeholder="Enter your email"
                        required
                    />
                    {errors.email && (
                        <p className="form-error">{errors.email}</p>
                    )}

                    <label>Password</label>
                    <input
                        type="password"
                        name="password"
                        value={form.password}
                        onChange={handleChange}
                        placeholder="Create a password"
                        required
                    />
                    {errors.password && (
                        <p className="form-error">{errors.password}</p>
                    )}

                    <label>Confirm Password</label>
                    <input
                        type="password"
                        name="confirmPassword"
                        value={form.confirmPassword}
                        onChange={handleChange}
                        placeholder="Confirm password"
                        required
                    />
                    {errors.confirmPassword && (
                        <p className="form-error">{errors.confirmPassword}</p>
                    )}

                    <button type="submit">Create Account</button>
                </form>


                <p>
                    Already have an account?{" "}
                    <button onClick={onSwitch}>Login</button>
                </p>
            </div>
        </div>
    );
}
