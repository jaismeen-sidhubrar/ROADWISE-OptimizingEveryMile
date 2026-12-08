
import "../styles/profile.css";

export default function Profile() {
  const user = {
    name: "Your Name",
    email: "your@email.com",
    phone: "",
    homeAddress: "",
    profilePic: "",
    username: "@yourusername",
  };

  const initials = user.name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <main className="profile-page">
      <div className="container">
        {/* Page Header */}
        <section className="profile-header">
          <div className="section-top">
            <div className="profile-crumb">
              <a href="/dashboard">Dashboard</a>
              <span>/</span>
              <span>My Profile</span>
            </div>
          </div>

          <div className="profile-title-row">
            <div>
              <h1>
                Edit <span>Profile</span>
              </h1>
              <p>
                Manage your personal information and keep your
                RoadWise account up to date.
              </p>
            </div>
          </div>
        </section>

        {/* Profile Layout */}
        <section className="profile-layout">

          {/* Left: Avatar Card */}
          <aside className="profile-card avatar-card">
            <div className="avatar-frame">
              <div className="avatar-preview">
                {user.profilePic ? (
                  <img src={user.profilePic} alt="Profile" />
                ) : (
                  <span className="avatar-initials">{initials}</span>
                )}
              </div>

              <button
                type="button"
                className="avatar-edit-btn"
                aria-label="Edit profile picture"
              >
                ✎
              </button>
            </div>

            <h3>{user.name}</h3>
            <p className="avatar-username">{user.username}</p>

            <div className="avatar-actions">
              <button type="button" className="btn-primary">
                Change Photo
              </button>

              <button type="button" className="btn-secondary">
                Remove Photo
              </button>
            </div>

            <p className="avatar-hint">
              Upload a JPG, PNG or WEBP image. Maximum size: 5 MB.
            </p>

            <div className="avatar-meta">
              <div className="avatar-meta-row">
                <span>ACCOUNT</span>
                <span>Active</span>
              </div>

              <div className="avatar-meta-row">
                <span>EMAIL</span>
                <span>{user.email}</span>
              </div>
            </div>
          </aside>

          {/* Right: Profile Form */}
          <section className="profile-card">

            {/* Personal Information */}
            <div className="profile-form-section">
              <div className="form-section-head">
                <h3>Personal Information</h3>
                <span>YOUR DETAILS</span>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    defaultValue={user.name}
                    placeholder="Enter your full name"
                  />
                </div>

                <div className="form-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    defaultValue={user.email}
                    disabled
                  />
                  <p className="field-note">
                    Email address cannot be changed here.
                  </p>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Phone Number</label>
                  <input
                    type="tel"
                    defaultValue={user.phone}
                    placeholder="Enter phone number"
                  />
                </div>

                <div className="form-group">
                  <label>Home Address</label>
                  <input
                    type="text"
                    defaultValue={user.homeAddress}
                    placeholder="Enter your home address"
                  />
                </div>
              </div>
            </div>

            {/* Form Actions */}
            <div className="profile-form-actions">
              <button type="button" className="danger-link">
                Delete Account
              </button>

              <div className="profile-actions-right">
                <button type="reset" className="btn-secondary">
                  Cancel
                </button>

                <button type="button" className="btn-primary">
                  Save Changes
                </button>
              </div>
            </div>
          </section>
        </section>
      </div>
    </main>
  );
}
