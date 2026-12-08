import { validateSignup } from "../../utils/validation";
import { useState } from "react";
import { signupUser } from "../../services/authService";

export default function SignupModal({ onClose, onSwitch }) {
    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
    });
    const [errors, setErrors] = useState({});

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm({ ...form, [name]: value });

        setErrors((prev) => ({
            ...prev,
            [name]: "",
        }));

        setError("");
    };

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();

        const validationErrors = validateSignup(form);

        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        setLoading(true);
        setError("");

        try {
            const { confirmPassword, ...userData } = form;
            await signupUser(userData);
            onSwitch();
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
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

                    {error && <p className="form-error">{error}</p>}
                    <button type="submit" disabled={loading}>
                        {loading ? "Creating Account..." : "Create Account"}
                    </button>
                </form>


                <p>
                    Already have an account?{" "}
                    <button onClick={onSwitch}>Login</button>
                </p>
            </div>
        </div>
    );
}
