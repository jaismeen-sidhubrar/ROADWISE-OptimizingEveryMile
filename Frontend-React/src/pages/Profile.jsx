
import { useState } from "react";
import "../styles/profile.css";

export default function Profile() {
    const [user, setUser] = useState({
        name: "Your Name",
        email: "your@email.com",
        phone: "",
        homeAddress: "",
        profilePic: "",
        username: "@yourusername",
    });

    const [form, setForm] = useState({ ...user });
    const [errors, setErrors] = useState({});
    const [isEditing, setIsEditing] = useState(false);

    const [imageFile, setImageFile] = useState(null);
    const [preview, setPreview] = useState(user.profilePic);

    const initials = user.name
        .split(" ")
        .map((word) => word[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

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
    };

    const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) return;

    if (file.size > 5 * 1024 * 1024) {
        alert("Image size must be less than 5 MB");
        return;
    }

    setImageFile(file);
    setPreview(URL.createObjectURL(file));
};

    const handleSave = (e) => {
        e.preventDefault();

        const newErrors = {};

        if (!form.name.trim()) {
            newErrors.name = "Name is required";
        }

        if (!/^\d{10}$/.test(form.phone)) {
            newErrors.phone = "Enter a valid 10-digit phone number";
        }

        if (!form.homeAddress.trim()) {
            newErrors.homeAddress = "Home address is required";
        }

        setErrors(newErrors);

        if (Object.keys(newErrors).length > 0) return;

        setUser(form);
        setIsEditing(false);
    };

    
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
                                {preview ? (
                                    <img src={preview} alt="Profile preview" />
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

                            <input
                                type="file"
                                accept="image/*"
                                id="profile-image"
                                hidden
                                onChange={handleImageChange}
                            />

                            <button
                                type="button"
                                className="btn-primary"
                                onClick={() => document.getElementById("profile-image").click()}
                            >
                                Change Photo
                            </button>

                            <button
                                type="button"
                                className="btn-secondary"
                                onClick={() => {
                                    setPreview("");
                                    setImageFile(null);
                                }}
                            >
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

                        <form onSubmit={handleSave} noValidate>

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
                                            name="name"
                                            value={form.name}
                                            onChange={handleChange}
                                            placeholder="Enter your full name"
                                            disabled={!isEditing}
                                        />
                                        {errors.name && (
                                            <p className="field-error">
                                                {errors.name}
                                            </p>
                                        )}
                                    </div>

                                    <div className="form-group">
                                        <label>Email Address</label>
                                        <input
                                            type="email"
                                            name="email"
                                            value={form.email}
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
                                            name="phone"
                                            value={form.phone}
                                            onChange={handleChange}
                                            placeholder="Enter phone number"
                                            disabled={!isEditing}
                                        />
                                        {errors.phone && (
                                            <p className="field-error">
                                                {errors.phone}
                                            </p>
                                        )}
                                    </div>

                                    <div className="form-group">
                                        <label>Home Address</label>
                                        <input
                                            type="text"
                                            name="homeAddress"
                                            value={form.homeAddress}
                                            onChange={handleChange}
                                            placeholder="Enter your home address"
                                            disabled={!isEditing}
                                        />
                                        {errors.homeAddress && (
                                            <p className="field-error">
                                                {errors.homeAddress}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Form Actions */}
                            <div className="profile-form-actions">
                                <button
                                    type="button"
                                    className="danger-link"
                                >
                                    Delete Account
                                </button>

                                <div className="profile-actions-right">

                                    {isEditing && (
                                        <button
                                            type="button"
                                            className="btn-secondary"
                                            onClick={() => {
                                                setForm(user);
                                                setErrors({});
                                                setIsEditing(false);
                                            }}
                                        >
                                            Cancel
                                        </button>
                                    )}

                                    {!isEditing && (
                                        <button
                                            type="button"
                                            className="btn-secondary"
                                            onClick={() => setIsEditing(true)}
                                        >
                                            Edit Profile
                                        </button>
                                    )}

                                    {isEditing && (
                                        <button
                                            type="submit"
                                            className="btn-primary"
                                        >
                                            Save Changes
                                        </button>
                                    )}

                                </div>
                            </div>

                        </form>
                    </section>
                </section>
            </div>
        </main>
    );
}
