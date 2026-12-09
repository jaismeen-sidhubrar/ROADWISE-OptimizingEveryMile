
import { useEffect, useState } from "react";
import { api, apiAll } from "../services/api";
import "../styles/my-vehicle.css";

export default function MyVehicles() {
    const [vehicles, setVehicles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    // Add vehicle form states
    const [showForm, setShowForm] = useState(false);
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState("");
    const [editingVehicle, setEditingVehicle] = useState(null);
    // Delete vehicle states
    const [deletingVehicle, setDeletingVehicle] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState("");

    const [formData, setFormData] = useState({
        name: "",
        mileage: "",
    });

    // Fetch the logged-in user's vehicles
    useEffect(() => {
        const fetchVehicles = async () => {
            try {
                setLoading(true);
                setError("");

                const data = await apiAll("/vehicles");
                setVehicles(Array.isArray(data) ? data : []);
            } catch (err) {
                setError(err.message || "Unable to load vehicles.");
            } finally {
                setLoading(false);
            }
        };

        fetchVehicles();
    }, []);

    // Open the Add Vehicle form
    const openAddForm = () => {
        setEditingVehicle(null);

        setFormData({
            name: "",
            mileage: "",
        });

        setFormError("");
        setShowForm(true);
    };

    // Open the form with existing vehicle details
    const openEditForm = (vehicle) => {
        setEditingVehicle(vehicle);

        setFormData({
            name: vehicle.name || "",
            mileage: String(vehicle.mileage ?? ""),
        });

        setFormError("");
        setShowForm(true);
    };
    // Close the Add Vehicle form
    const closeForm = () => {
        if (saving) return;

        setShowForm(false);
        setFormError("");
    };

    // Handle input changes
    const handleInputChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    // Save a new vehicle
    // Add a new vehicle or update an existing vehicle
    const handleAddVehicle = async (event) => {
        event.preventDefault();
        setFormError("");

        const name = formData.name.trim();
        const mileage = Number(formData.mileage);

        if (!name) {
            setFormError("Please enter a vehicle name.");
            return;
        }

        if (
            formData.mileage.trim() === "" ||
            !Number.isFinite(mileage) ||
            mileage < 0.1
        ) {
            setFormError("Mileage must be at least 0.1 km/l.");
            return;
        }

        try {
            setSaving(true);

            let savedVehicle;

            if (editingVehicle) {
                // Update existing vehicle
                savedVehicle = await api(
                    `/vehicles/${editingVehicle._id}`,
                    {
                        method: "PUT",
                        body: { name, mileage },
                    }
                );

                setVehicles((previous) =>
                    previous.map((vehicle) =>
                        vehicle._id === editingVehicle._id
                            ? savedVehicle
                            : vehicle
                    )
                );
            } else {
                // Create new vehicle
                savedVehicle = await api("/vehicles", {
                    method: "POST",
                    body: { name, mileage },
                });

                setVehicles((previous) => [...previous, savedVehicle]);
            }

            setShowForm(false);
            setEditingVehicle(null);

            setFormData({
                name: "",
                mileage: "",
            });

        } catch (err) {
            setFormError(err.message || "Unable to save vehicle.");
        } finally {
            setSaving(false);
        }
    };

    // Delete selected vehicle
    const handleDeleteVehicle = async () => {
        if (!deletingVehicle) return;

        try {
            setDeleting(true);
            setDeleteError("");

            await api(`/vehicles/${deletingVehicle._id}`, {
                method: "DELETE",
            });

            // Remove deleted vehicle from the UI
            setVehicles((previous) =>
                previous.filter(
                    (vehicle) => vehicle._id !== deletingVehicle._id
                )
            );

            setDeletingVehicle(null);

        } catch (err) {
            setDeleteError(
                err.message || "Unable to delete vehicle."
            );
        } finally {
            setDeleting(false);
        }
    };

    const totalDistance = vehicles.reduce(
        (sum, vehicle) => sum + Number(vehicle.totalDistance || 0),
        0
    );

    const totalFuel = vehicles.reduce(
        (sum, vehicle) => sum + Number(vehicle.totalFuel || 0),
        0
    );

    const totalCost = vehicles.reduce(
        (sum, vehicle) => sum + Number(vehicle.totalCost || 0),
        0
    );

    const averageMileage = vehicles.length
        ? vehicles.reduce(
            (sum, vehicle) => sum + Number(vehicle.mileage || 0),
            0
        ) / vehicles.length
        : 0;

    return (
        <div className="my-vehicles-page">
            <div className="vehicle-section-heading">
                <div>
                    <span className="vehicle-card-label">YOUR GARAGE</span>
                    <h3>My <span>Vehicles</span></h3>
                </div>

                <p>
                    Manage your vehicles and keep track of their
                    mileage, distance and fuel expenditure.
                </p>
            </div>

            <div style={{ marginTop: "25px" }}>
                <button
                    type="button"
                    className="vehicle-save-btn"
                    style={{ width: "auto", padding: "13px 24px" }}
                    onClick={openAddForm}
                >
                    + Add Vehicle
                </button>
            </div>

            {!loading && !error && vehicles.length > 0 && (
                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                        gap: "16px",
                        margin: "24px 0",
                    }}
                >
                    <div className="vehicle-card">
                        <p className="vehicle-card-label">Total Vehicles</p>
                        <h2>{vehicles.length}</h2>
                    </div>

                    <div className="vehicle-card">
                        <p className="vehicle-card-label">Total Distance</p>
                        <h2>{totalDistance.toLocaleString("en-IN")} km</h2>
                    </div>

                    <div className="vehicle-card">
                        <p className="vehicle-card-label">Total Fuel Consumed</p>
                        <h2>{totalFuel.toLocaleString("en-IN")} L</h2>
                    </div>

                    <div className="vehicle-card">
                        <p className="vehicle-card-label">Total Fuel Cost</p>
                        <h2>₹{totalCost.toLocaleString("en-IN")}</h2>
                    </div>

                    <div className="vehicle-card">
                        <p className="vehicle-card-label">Average Mileage</p>
                        <h2>{averageMileage.toFixed(2)} km/L</h2>
                    </div>
                </div>
            )}

            {loading && (
                <div className="vehicle-empty-state">
                    <p>Loading your vehicles...</p>
                </div>
            )}

            {!loading && error && (
                <div className="vehicle-empty-state">
                    <h3>Something went wrong</h3>
                    <p>{error}</p>
                    <button
                        className="vehicle-edit-btn"
                        onClick={() => window.location.reload()}
                    >
                        Try Again
                    </button>
                </div>
            )}

            {!loading && !error && vehicles.length === 0 && (
                <div className="vehicle-empty-state">
                    <h3>No vehicles yet</h3>
                    <p>
                        You haven't added any vehicles to your garage.
                        Your saved vehicles will appear here.
                    </p>
                </div>
            )}

            {!loading && !error && vehicles.length > 0 && (
                <div className="vehicle-list">
                    {vehicles.map((vehicle) => (
                        <div className="vehicle-card" key={vehicle._id}>
                            <div className="vehicle-card-header">
                                <div>
                                    <span className="vehicle-card-label">
                                        YOUR VEHICLE
                                    </span>
                                    <h3>{vehicle.name}</h3>
                                </div>

                                <div className="vehicle-card-actions">
                                    <button
                                        type="button"
                                        className="vehicle-edit-btn"
                                        onClick={() => openEditForm(vehicle)}
                                    >
                                        Edit
                                    </button>

                                    <button
                                        type="button"
                                        className="vehicle-delete-btn"
                                        onClick={() => {
                                            setDeleteError("");
                                            setDeletingVehicle(vehicle);
                                        }}
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>

                            <div className="vehicle-mileage">
                                <span>AVERAGE MILEAGE</span>
                                <strong>{Number(vehicle.mileage || 0).toFixed(2)}</strong>
                                <small> km/l</small>
                            </div>

                            <div className="vehicle-stats">
                                <div>
                                    <span>TOTAL DISTANCE</span>
                                    <strong>
                                        {Number(vehicle.totalDistance || 0).toFixed(1)}
                                    </strong>
                                    <small> km</small>
                                </div>

                                <div>
                                    <span>FUEL CONSUMED</span>
                                    <strong>
                                        {Number(vehicle.totalFuel || 0).toFixed(2)}
                                    </strong>
                                    <small> litres</small>
                                </div>

                                <div>
                                    <span>TOTAL EXPENDITURE</span>
                                    <strong>
                                        ₹{Number(vehicle.totalCost || 0).toFixed(2)}
                                    </strong>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
            {/* Add Vehicle Modal */}
            <div
                className={`vehicle-modal-overlay ${showForm ? "active" : ""}`}
                aria-hidden={!showForm}
            >
                {showForm && (
                    <div
                        className="vehicle-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="vehicle-form-title"
                    >
                        <button
                            type="button"
                            className="vehicle-modal-close"
                            onClick={closeForm}
                            disabled={saving}
                            aria-label="Close form"
                        >
                            ×
                        </button>

                        <div className="vehicle-modal-header">
                            <span>YOUR GARAGE</span>

                            <h3 id="vehicle-form-title">
                                {editingVehicle ? "Edit Vehicle" : "Add a Vehicle"}
                            </h3>

                            <p>
                                {editingVehicle
                                    ? "Update your vehicle details below."
                                    : "Enter your vehicle details to add it to your garage."}
                            </p>
                        </div>

                        <form onSubmit={handleAddVehicle}>
                            <div className="vehicle-form-group">
                                <label htmlFor="vehicle-name">
                                    VEHICLE NAME
                                </label>

                                <input
                                    id="vehicle-name"
                                    type="text"
                                    name="name"
                                    placeholder="e.g. Honda City"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    maxLength={60}
                                    required
                                />
                            </div>

                            <div className="vehicle-form-group">
                                <label htmlFor="vehicle-mileage">
                                    AVERAGE MILEAGE
                                </label>

                                <div className="mileage-input-wrapper">
                                    <input
                                        id="vehicle-mileage"
                                        type="number"
                                        name="mileage"
                                        placeholder="e.g. 18"
                                        value={formData.mileage}
                                        onChange={handleInputChange}
                                        min="0.1"
                                        step="any"
                                        required
                                    />

                                    <span>km/l</span>
                                </div>
                            </div>

                            {formError && (
                                <p
                                    role="alert"
                                    style={{
                                        color: "#a12d2d",
                                        fontSize: "12px",
                                        marginTop: "15px",
                                    }}
                                >
                                    {formError}
                                </p>
                            )}

                            <button
                                type="submit"
                                className="vehicle-save-btn"
                                disabled={saving}
                            >
                                {saving
                                    ? "Saving..."
                                    : editingVehicle
                                        ? "Save Changes"
                                        : "Add Vehicle"}
                            </button>
                        </form>
                    </div>
                )}
            </div>
            {/* Delete Vehicle Confirmation Modal */}
            {deletingVehicle && (
                <div className="vehicle-delete-modal-overlay">
                    <div
                        className="vehicle-delete-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="vehicle-delete-title"
                    >
                        <div className="vehicle-delete-icon">
                            !
                        </div>

                        <span className="vehicle-delete-label">
                            DELETE VEHICLE
                        </span>

                        <h3 id="vehicle-delete-title">
                            Are you sure?
                        </h3>

                        <p>
                            You are about to delete{" "}
                            <strong>{deletingVehicle.name}</strong> from your
                            garage. This action cannot be undone.
                        </p>

                        {deleteError && (
                            <p
                                role="alert"
                                style={{
                                    color: "#a12d2d",
                                    fontSize: "12px",
                                }}
                            >
                                {deleteError}
                            </p>
                        )}

                        <div className="vehicle-delete-actions">
                            <button
                                type="button"
                                className="vehicle-delete-back"
                                disabled={deleting}
                                onClick={() => {
                                    setDeletingVehicle(null);
                                    setDeleteError("");
                                }}
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                className="vehicle-delete-confirm"
                                disabled={deleting}
                                onClick={handleDeleteVehicle}
                            >
                                {deleting ? "Deleting..." : "Delete Vehicle"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
