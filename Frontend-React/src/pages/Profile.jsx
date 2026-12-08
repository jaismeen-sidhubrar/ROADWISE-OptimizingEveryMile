
import { useState } from "react";

export default function Profile() {
  const [user, setUser] = useState({
    name: "",
    email: "",
    phone: "",
    profilePic: "",
    homeAddress: "",
  });

  return (
    <main className="profile-page">
      <header className="profile-header">
        <h1>My Profile</h1>
        <p>Manage your personal information and account settings.</p>
      </header>

      <section className="profile-card">
        <div className="profile-avatar">
          {user.profilePic ? (
            <img src={user.profilePic} alt="Profile" />
          ) : (
            <span>{user.name?.charAt(0)?.toUpperCase() || "U"}</span>
          )}
        </div>

        <div>
          <h2>{user.name || "Your Name"}</h2>
          <p>{user.email || "your@email.com"}</p>
        </div>
      </section>

      <section className="profile-form-card">
        <h2>Personal Information</h2>

        <form>
          <label>Full Name</label>
          <input
            value={user.name}
            onChange={(e) =>
              setUser({ ...user, name: e.target.value })
            }
          />

          <label>Email</label>
          <input value={user.email} disabled />

          <label>Phone</label>
          <input
            value={user.phone}
            onChange={(e) =>
              setUser({ ...user, phone: e.target.value })
            }
          />

          <label>Home Address</label>
          <input
            value={user.homeAddress}
            onChange={(e) =>
              setUser({ ...user, homeAddress: e.target.value })
            }
          />

          <button type="button">Save Changes</button>
        </form>
      </section>
    </main>
  );
}
