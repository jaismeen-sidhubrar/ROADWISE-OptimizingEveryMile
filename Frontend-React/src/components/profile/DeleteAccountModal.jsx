
export default function DeleteAccountModal({
  onClose,
  onConfirm,
  loading,
}) {
  return (
    <div className="signup-overlay">
      <div className="confirm-modal">
        <div className="confirm-icon">!</div>

        <h2>Delete Account?</h2>

        <p>
          This action is permanent. Your account and associated
          information may no longer be recoverable.
        </p>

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
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? "Deleting..." : "Delete Account"}
          </button>
        </div>
      </div>
    </div>
  );
}
