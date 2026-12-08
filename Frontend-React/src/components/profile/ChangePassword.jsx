
import { useState } from "react";

export default function ChangePassword({ onSubmit }) {
  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (form.newPassword.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (form.newPassword !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      await onSubmit(form.currentPassword, form.newPassword);

      setForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      setSuccess("Password changed successfully!");
    } catch (err) {
      setError(err.message || "Unable to change password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="profile-form-section">
      <div className="form-section-head">
        <h3>Change Password</h3>
        <span>ACCOUNT SECURITY</span>
      </div>

      <form onSubmit={handleSubmit}>
        {[
          ["currentPassword", "Current Password"],
          ["newPassword", "New Password"],
          ["confirmPassword", "Confirm New Password"],
        ].map(([name, label]) => (
          <div className="form-group" key={name}>
            <label>{label}</label>
            <input
              type="password"
              value={form[name]}
              onChange={(e) =>
                setForm({ ...form, [name]: e.target.value })
              }
              required
            />
          </div>
        ))}

        {error && <p className="field-error">{error}</p>}
        {success && <p className="field-success">{success}</p>}

        <button
          type="submit"
          className="profile-action-btn"
          disabled={loading}
        >
          {loading ? "Updating..." : "Update Password"}
        </button>
      </form>
    </div>
  );
}
