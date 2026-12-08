import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
    updateMyProfile,
    geocodeAddress,
    deleteMyAccount,
} from "../services/profileService";
import "../styles/profile.css";
import { useNavigate } from "react-router-dom";
import ChangePassword from "../components/profile/ChangePassword";
import DeleteAccountModal from "../components/profile/DeleteAccountModal";


export default function Profile() {
    const { refreshUser, updateUser, logout } = useAuth();
    const navigate = useNavigate();

    const [user, setUser] = useState(null);

    const [form, setForm] = useState({
        name: "",
        email: "",
        phone: "",
        homeAddress: "",
        profilePic: "",
        username: "",
    });

    const [errors, setErrors] = useState({});
    const [isEditing, setIsEditing] = useState(false);

    const [preview, setPreview] = useState("");
    const [removePhoto, setRemovePhoto] = useState(false);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [apiError, setApiError] = useState("");

    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleteLoading, setDeleteLoading] = useState(false);
    const [selectedImage, setSelectedImage] = useState("");

    // Fetch actual profile data from backend
    useEffect(() => {
        let active = true;

        refreshUser()
            .then((data) => {
                if (!active) return;

                setUser(data);

                setForm({
                    name: data.name || "",
                    email: data.email || "",
                    phone: data.phone || "",
                    homeAddress: data.homeAddress || "",
                    profilePic: data.profilePic || "",
                    username: data.username || "",
                });

                setPreview(data.profilePic || "");
            })
            .catch((err) => {
                if (active) setApiError(err.message);
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [refreshUser]);

    const initials = (user?.name || "U")
        .split(" ")
        .filter(Boolean)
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

        if (!file.type.startsWith("image/")) {
            setApiError("Please select a valid image.");
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setApiError("Image size must be less than 5 MB.");
            return;
        }

        const reader = new FileReader();

        reader.onloadend = () => {
            setSelectedImage(reader.result);
            setPreview(reader.result);
            setRemovePhoto(false);
            setApiError("");
        };

        reader.onerror = () => {
            setApiError("Unable to read the selected image.");
        };

        reader.readAsDataURL(file);
    };

    // Save updated profile to backend
    const handleSave = async (e) => {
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

        setSaving(true);
        setApiError("");

        try {
            // Backend requires coordinates with a non-empty home address
            const coordinates = await geocodeAddress(
                form.homeAddress.trim()
            );

            const profileData = {
                name: form.name.trim(),
                phone: form.phone.trim(),
                homeAddress: form.homeAddress.trim(),
                ...coordinates,
            };

            if (selectedImage) {
                profileData.profilePic = selectedImage;
            }

            // Clear existing profile picture if requested
            if (removePhoto) {
                profileData.profilePic = "";
            }

            setSelectedImage("");

            const updatedData = await updateMyProfile(profileData);

            // Update local component state
            setUser(updatedData);

            setForm({
                name: updatedData.name || "",
                email: updatedData.email || "",
                phone: updatedData.phone || "",
                homeAddress: updatedData.homeAddress || "",
                profilePic: updatedData.profilePic || "",
                username: updatedData.username || "",
            });

            setPreview(updatedData.profilePic || "");

            // Update AuthContext and localStorage cache
            updateUser(updatedData);

            setRemovePhoto(false);
            setIsEditing(false);

            setSelectedImage("");
        } catch (err) {
            setApiError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handlePasswordChange = async (currentPassword, newPassword) => {
        try {
            const updatedUser = await updateMyProfile({
                currentPassword,
                newPassword,
            });

            setUser(updatedUser);
            updateUser(updatedUser);

        } catch (err) {
            throw err;
        }
    };

    const handleDeleteAccount = async (password) => {
        try {
            setDeleteLoading(true);

            await deleteMyAccount(password);

            logout();
            navigate("/");
        } catch (err) {
            setApiError(err.message);
        } finally {
            setDeleteLoading(false);
        }
    };

    const handleCancel = () => {
        setForm({
            name: user.name || "",
            email: user.email || "",
            phone: user.phone || "",
            homeAddress: user.homeAddress || "",
            profilePic: user.profilePic || "",
            username: user.username || "",
        });

        setPreview(user.profilePic || "");
        setRemovePhoto(false);
        setErrors({});
        setApiError("");
        setIsEditing(false);
    };

    if (loading) {
        return <p>Loading profile...</p>;
    }

    if (!user) {
        return <p>{apiError || "Unable to load profile."}</p>;
    }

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
                                    <img
                                        src={preview}
                                        alt="Profile preview"
                                    />
                                ) : (
                                    <span className="avatar-initials">
                                        {initials}
                                    </span>
                                )}
                            </div>

                            <button
                                type="button"
                                className="avatar-edit-btn"
                                aria-label="Edit profile picture"
                                onClick={() =>
                                    document.getElementById("profile-image").click()
                                }
                            >
                                ✎
                            </button>
                        </div>

                        <h3>{user.name}</h3>
                        <p className="avatar-username">
                            {user.username}
                        </p>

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
                                onClick={() =>
                                    document.getElementById("profile-image").click()
                                }
                            >
                                Change Photo
                            </button>

                            <button
                                type="button"
                                className="btn-secondary"
                                onClick={() => {
                                    setPreview("");
                                    setRemovePhoto(true);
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

                            {apiError && (
                                <p className="field-error" role="alert">
                                    {apiError}
                                </p>
                            )}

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
                                    className="btn-delete-account"
                                    onClick={() => setShowDeleteModal(true)}
                                >
                                    Delete Account
                                </button>

                                <div className="profile-actions-right">

                                    {isEditing && (
                                        <button
                                            type="button"
                                            className="btn-secondary"
                                            onClick={handleCancel}
                                            disabled={saving}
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
                                            disabled={saving}
                                        >
                                            {saving
                                                ? "Saving..."
                                                : "Save Changes"}
                                        </button>
                                    )}

                                </div>
                            </div>

                        </form>
                        <ChangePassword onSubmit={handlePasswordChange} />
                    </section>
                </section>
            </div>

            {showDeleteModal && (
                <DeleteAccountModal
                    onClose={() => setShowDeleteModal(false)}
                    onConfirm={handleDeleteAccount}
                    loading={deleteLoading}
                />
            )}

        </main>
    );
}