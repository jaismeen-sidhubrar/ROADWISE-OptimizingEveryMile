
export default function LogoutModal({ onBack, onConfirm }) {
  return (
    <div
      id="logoutModal"
      className="delete-modal-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onBack();
      }}
    >
      <div className="delete-modal">
        <div className="delete-modal-content">
          <span className="delete-modal-label">LOG OUT</span>

          <h3>Log out of RoadWise?</h3>

          <p>
            Are you sure you want to log out of your RoadWise account?
          </p>
        </div>

        <div className="delete-modal-actions">
          <button
            type="button"
            className="delete-modal-back"
            id="logoutModalBack"
            onClick={onBack}
          >
            Back
          </button>

          <button
            type="button"
            className="delete-modal-confirm"
            id="logoutModalConfirm"
            onClick={onConfirm}
          >
            Log Out
          </button>
        </div>
      </div>
    </div>
  );
}
