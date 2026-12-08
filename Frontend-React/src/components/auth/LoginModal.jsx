import { loginUser } from "../../services/authService";
import { useState } from "react";

export default function LoginModal({ onClose, onSwitch }) {
    const [form, setForm] = useState({
        email: "",
        password: "",
        role: "jobseeker",
    });

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const data = await loginUser(form);

            // Connect this result to your existing AuthContext.
            // Do not store a token here if AuthContext already handles it.
            console.log("Login successful", data);

            onClose();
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

                <h2>Welcome Back</h2>
                <p>Login to your RoadWise account</p>

                <form onSubmit={handleSubmit}>
                    <label>Email</label>
                    <input
                        type="email"
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        placeholder="Enter your email"
                        required
                    />

                    <label>Password</label>
                    <input
                        type="password"
                        name="password"
                        value={form.password}
                        onChange={handleChange}
                        placeholder="Enter your password"
                        required
                    />

                    <label>Role</label>
                    <select name="role" value={form.role} onChange={handleChange}>
                        <option value="jobseeker">Jobseeker</option>
                        <option value="recruiter">Recruiter</option>
                    </select>
                    {error && <p className="form-error">{error}</p>}
                    <button type="submit" disabled={loading}>
                        {loading ? "Logging in..." : "Login"}
                    </button>
                </form>

                <p>
                    Don't have an account?{" "}
                    <button onClick={onSwitch}>Sign up</button>
                </p>
            </div>
        </div>
    );
}
