import { useState } from "react";

export default function DeleteAccountModal({
  onClose,
  onConfirm,
  loading,
}) {
  const [password, setPassword] = useState("");
  return (
    <div className="signup-overlay active">
      <div className="confirm-modal">
        <div className="confirm-icon">!</div>

        <h2>Delete Account?</h2>

        <p>
          This action is permanent. Your account and associated
          information may no longer be recoverable.
        </p>

        <input
          type="password"
          placeholder="Enter your password to confirm"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <div className="confirm-modal-actions">
          <button
            type="button"
            className="btn-secondary"
            onClick={onClose}
          >
            Cancel
          </button>

          <button
            type="button"
            className="btn-danger"
            onClick={() => onConfirm(password)}
            disabled={loading || !password.trim()}
          >
            {loading ? "Deleting..." : "Delete Account"}
          </button>
        </div>
      </div>
    </div>
  );
}
