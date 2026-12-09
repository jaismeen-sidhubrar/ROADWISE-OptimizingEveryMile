import Footer from "../components/landing/Footer";
import { useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { api, apiAll } from "../services/api";
import "../styles/route-history.css";

/* =====================================================
   MAP COORDINATE HELPERS
===================================================== */

function getCoordinates(point) {
    if (!point) return null;

    const candidates = [
        point,
        point.location,
        point.coordinates,
        point.geometry?.coordinates
    ];

    for (const item of candidates) {
        if (!item) continue;

        let lat;
        let lng;

        if (Array.isArray(item)) {
            // GeoJSON coordinate order: [longitude, latitude]
            [lng, lat] = item;
        } else {
            lat = item.latitude ?? item.lat;
            lng = item.longitude ?? item.lng ?? item.lon;
        }

        lat = Number(lat);
        lng = Number(lng);

        if (
            Number.isFinite(lat) &&
            Number.isFinite(lng) &&
            Math.abs(lat) <= 90 &&
            Math.abs(lng) <= 180
        ) {
            return {
                lat,
                lng,
                name: point.name || item.name || "Route stop"
            };
        }
    }

    return null;
}

function getRoutePoints(route) {
    const optimized = Array.isArray(route.optimizedRoute)
        ? route.optimizedRoute
        : [];

    const source = optimized.length
        ? optimized
        : [route.origin, route.destination].filter(Boolean);

    const points = source
        .map(getCoordinates)
        .filter(Boolean);

    // Remove consecutive duplicate coordinates.
    return points.filter((point, index) => {
        if (index === 0) return true;

        return (
            point.lat !== points[index - 1].lat ||
            point.lng !== points[index - 1].lng
        );
    });
}

/* =====================================================
   ROUTE MAP
===================================================== */

function RouteMap({ route }) {
    const mapElement = useRef(null);

    const points = useMemo(
        () => getRoutePoints(route),
        [route]
    );

    const pointsSignature = JSON.stringify(points);

    useEffect(() => {
        if (!mapElement.current || points.length === 0) return;

        const map = L.map(mapElement.current, {
            scrollWheelZoom: false,
            zoomControl: true
        });

        L.tileLayer(
            "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
            {
                attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
                maxZoom: 19
            }
        ).addTo(map);

        const coordinates = points.map(
            point => [point.lat, point.lng]
        );

        const routeLine = L.polyline(coordinates, {
            color: "#789832",
            weight: 5,
            opacity: 0.9,
            dashArray: "9 8",
            lineCap: "round"
        }).addTo(map);

        points.forEach((point, index) => {
            const marker = L.divIcon({
                className: "roadwise-map-marker",
                html: `<div class="roadwise-marker-pin">${index + 1}</div>`,
                iconSize: [32, 42],
                iconAnchor: [16, 40],
                popupAnchor: [0, -38]
            });

            L.marker([point.lat, point.lng], {
                icon: marker
            })
                .addTo(map)
                .bindPopup(
                    `<strong>${index + 1}. ${String(point.name).replace(/[&<>"']/g, "")}</strong>`
                );
        });

        if (points.length === 1) {
            map.setView(coordinates[0], 12);
        } else {
            map.fitBounds(routeLine.getBounds(), {
                padding: [35, 35],
                maxZoom: 12
            });
        }

        return () => {
            map.remove();
        };
    }, [pointsSignature]);

    if (points.length === 0) {
        return (
            <div className="route-map-unavailable">
                <div className="map-unavailable-icon">⌖</div>
                <h3>Map coordinates unavailable</h3>
                <p>
                    Location coordinates were not saved with this journey.
                </p>
            </div>
        );
    }

    return (
        <div
            ref={mapElement}
            className="route-history-map"
            aria-label={`Map showing ${route.name || "saved route"}`}
        />
    );
}

/* =====================================================
   MAIN ROUTE HISTORY PAGE
===================================================== */

export default function RouteHistory() {
    const [routes, setRoutes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [searchTerm, setSearchTerm] = useState("");
    const [minDistance, setMinDistance] = useState("");
    const [maxDistance, setMaxDistance] = useState("");

    const [editingRoute, setEditingRoute] = useState(null);
    const [editedName, setEditedName] = useState("");
    const [saving, setSaving] = useState(false);
    const [editError, setEditError] = useState("");

    const [deletingRoute, setDeletingRoute] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState("");

    /* FETCH ROUTES */

    const fetchRoutes = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await apiAll("/routes?order=desc");

            setRoutes(Array.isArray(data) ? data : []);
        } catch (err) {
            setError(err.message || "Failed to load route history.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRoutes();
    }, []);

    /* SEARCH AND DISTANCE FILTERS */

    const filteredRoutes = useMemo(() => {
        return routes.filter(route => {
            const search = searchTerm.toLowerCase().trim();

            const searchableText = [
                route.name,
                route.origin?.name,
                route.destination?.name
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            const matchesSearch = searchableText.includes(search);

            const distance = Number(route.distanceKm || 0);

            const matchesMin =
                minDistance === "" ||
                distance >= Number(minDistance);

            const matchesMax =
                maxDistance === "" ||
                distance <= Number(maxDistance);

            return matchesSearch && matchesMin && matchesMax;
        });
    }, [routes, searchTerm, minDistance, maxDistance]);

    const clearFilters = () => {
        setSearchTerm("");
        setMinDistance("");
        setMaxDistance("");
    };

    /* EDIT ROUTE */

    const openEditModal = route => {
        setEditingRoute(route);
        setEditedName(route.name || "");
        setEditError("");
    };

    const closeEditModal = () => {
        if (saving) return;

        setEditingRoute(null);
        setEditedName("");
        setEditError("");
    };

    const handleEditRoute = async e => {
        e.preventDefault();

        if (!editedName.trim()) {
            setEditError("Route name cannot be empty.");
            return;
        }

        try {
            setSaving(true);
            setEditError("");

            const updatedRoute = await api(
                `/routes/${editingRoute._id}`,
                {
                    method: "PUT",
                    body: {
                        name: editedName.trim()
                    }
                }
            );

            setRoutes(previous =>
                previous.map(route =>
                    route._id === editingRoute._id
                        ? updatedRoute
                        : route
                )
            );

            setEditingRoute(null);
            setEditedName("");
        } catch (err) {
            setEditError(err.message || "Failed to update route.");
        } finally {
            setSaving(false);
        }
    };

    /* DELETE ROUTE */

    const openDeleteModal = route => {
        setDeletingRoute(route);
        setDeleteError("");
    };

    const closeDeleteModal = () => {
        if (deleting) return;

        setDeletingRoute(null);
        setDeleteError("");
    };

    const handleDeleteRoute = async () => {
        if (!deletingRoute) return;

        try {
            setDeleting(true);
            setDeleteError("");

            await api(`/routes/${deletingRoute._id}`, {
                method: "DELETE"
            });

            setRoutes(previous =>
                previous.filter(
                    route => route._id !== deletingRoute._id
                )
            );

            setDeletingRoute(null);
        } catch (err) {
            setDeleteError(err.message || "Failed to delete route.");
        } finally {
            setDeleting(false);
        }
    };

    /* FORMATTING */

    const formatDate = date => {
        if (!date) return "Date unavailable";

        const parsed = new Date(date);

        if (Number.isNaN(parsed.getTime())) {
            return "Date unavailable";
        }

        return parsed.toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    const getDestinationCount = route => {
        const points = getRoutePoints(route);

        return points.length > 1
            ? points.length - 1
            : points.length;
    };

    /* =================================================
       RENDER
    ================================================= */

    return (
        <>
            <main className="route-history-page">

                {/* PAGE HEADER */}

                <section className="rh-header">

                    <div className="rh-header-top">
                        <span className="rh-section-number">03</span>

                        <div className="rh-header-line" />

                        <span className="rh-header-caption">
                            YOUR JOURNEYS
                        </span>
                    </div>

                    <div className="rh-heading-row">
                        <div>
                            <div className="rh-eyebrow">
                                <span />
                                SAVED ROUTES
                            </div>

                            <h1>
                                Route <span>History</span>
                            </h1>
                        </div>

                        <p>
                            Your previously saved journeys and optimized routes.
                        </p>
                    </div>

                </section>

                {/* SEARCH AND FILTERS */}

                {!loading && !error && routes.length > 0 && (
                    <section className="rh-toolbar">

                        <div className="rh-search">
                            <span>⌕</span>

                            <input
                                type="text"
                                placeholder="Search your saved journeys..."
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                            />
                        </div>

                        <div className="rh-distance-filters">

                            <input
                                type="number"
                                min="0"
                                placeholder="Min distance (km)"
                                value={minDistance}
                                onChange={e => setMinDistance(e.target.value)}
                            />

                            <input
                                type="number"
                                min="0"
                                placeholder="Max distance (km)"
                                value={maxDistance}
                                onChange={e => setMaxDistance(e.target.value)}
                            />

                        </div>

                        <button
                            className="rh-refresh-btn"
                            onClick={fetchRoutes}
                            disabled={loading}
                        >
                            ↻ Refresh
                        </button>

                    </section>
                )}

                {/* ROUTE COUNT */}

                {!loading && !error && routes.length > 0 && (
                    <div className="rh-results-bar">

                        <p>
                            SHOWING
                            <strong> {filteredRoutes.length} </strong>
                            OF
                            <strong> {routes.length} </strong>
                            SAVED JOURNEYS
                        </p>

                        <button
                            className="rh-clear-btn"
                            onClick={clearFilters}
                        >
                            Clear filters ↗
                        </button>

                    </div>
                )}

                {/* LOADING */}

                {loading && (
                    <div className="rh-state">
                        <div className="rh-loader" />
                        <p>Loading your journeys...</p>
                    </div>
                )}

                {/* ERROR */}

                {!loading && error && (
                    <div className="rh-state rh-error">
                        <h2>Unable to load your journeys</h2>
                        <p>{error}</p>

                        <button onClick={fetchRoutes}>
                            Try Again
                        </button>
                    </div>
                )}

                {/* EMPTY STATE */}

                {!loading && !error && routes.length === 0 && (
                    <div className="rh-empty">
                        <span>↗</span>
                        <p className="rh-eyebrow">YOUR NEXT JOURNEY</p>
                        <h2>No saved routes yet.</h2>
                        <p>
                            Your optimized and saved journeys will appear here.
                        </p>
                    </div>
                )}

                {/* NO FILTER RESULTS */}

                {!loading &&
                    !error &&
                    routes.length > 0 &&
                    filteredRoutes.length === 0 && (
                        <div className="rh-empty">
                            <h2>No matching journeys.</h2>
                            <p>Try changing your search or distance filters.</p>

                            <button
                                className="rh-clear-btn"
                                onClick={clearFilters}
                            >
                                Clear filters
                            </button>
                        </div>
                    )}

                {/* SAVED JOURNEYS */}

                {!loading && !error && filteredRoutes.length > 0 && (
                    <section className="rh-routes-list">

                        {filteredRoutes.map((route, index) => (
                            <article
                                className="rh-route-card"
                                key={route._id}
                            >

                                {/* LEFT INFORMATION PANEL */}

                                <div className="rh-route-info">

                                    <span className="rh-route-number">
                                        SAVED JOURNEY {String(index + 1).padStart(2, "0")}
                                    </span>

                                    <h2>
                                        {route.origin?.name || "Starting point"}

                                        <span className="rh-route-arrow"> → </span>

                                        {route.destination?.name || "Destination"}
                                    </h2>

                                    <p className="rh-saved-date">
                                        Saved on {formatDate(route.createdAt)}
                                    </p>

                                    <div className="rh-info-divider" />

                                    <div className="rh-info-row">
                                        <span>START</span>
                                        <strong>
                                            {route.origin?.name || "Unavailable"}
                                        </strong>
                                    </div>

                                    <div className="rh-info-divider" />

                                    <div className="rh-info-row">
                                        <span>DESTINATIONS</span>
                                        <strong>
                                            {getDestinationCount(route)}
                                        </strong>
                                    </div>

                                    <div className="rh-info-divider" />

                                    <div className="rh-info-row">
                                        <span>TOTAL DISTANCE</span>
                                        <strong>
                                            {Number(route.distanceKm || 0).toFixed(2)} km
                                        </strong>
                                    </div>

                                    <div className="rh-info-divider" />

                                    <div className="rh-info-row">
                                        <span>FUEL CONSUMED</span>
                                        <strong>
                                            {Number(route.fuelLitres || 0).toFixed(2)} L
                                        </strong>
                                    </div>

                                    <div className="rh-info-divider" />

                                    <div className="rh-info-row">
                                        <span>ESTIMATED FUEL COST</span>
                                        <strong>
                                            ₹{Number(route.fuelCost || 0).toFixed(2)}
                                        </strong>
                                    </div>

                                    <div className="rh-info-divider" />

                                    <div className="rh-info-row">
                                        <span>ALGORITHM</span>
                                        <strong>
                                            {route.algorithm || "Not specified"}
                                        </strong>
                                    </div>

                                    {/* ACTIONS */}

                                    <div className="rh-route-actions">

                                        <button
                                            className="edit-route-btn"
                                            onClick={() => openEditModal(route)}
                                        >
                                            Edit Route Name
                                        </button>

                                        <button
                                            className="delete-route-btn"
                                            onClick={() => openDeleteModal(route)}
                                        >
                                            Delete Route
                                        </button>

                                    </div>

                                </div>

                                {/* RIGHT MAP PANEL */}

                                <div className="rh-map-panel">

                                    <RouteMap route={route} />

                                    <div className="rh-map-label">
                                        OPTIMIZED JOURNEY
                                    </div>

                                </div>

                            </article>
                        ))}

                    </section>
                )}

                {/* EDIT ROUTE MODAL */}

                {editingRoute && (
                    <div
                        className="edit-modal-overlay"
                        onClick={closeEditModal}
                    >
                        <div
                            className="edit-modal"
                            onClick={e => e.stopPropagation()}
                        >

                            <span className="edit-modal-label">
                                UPDATE JOURNEY
                            </span>

                            <h2>Edit Route Name</h2>

                            <p>
                                Give your saved journey a new name.
                            </p>

                            <form onSubmit={handleEditRoute}>

                                <input
                                    type="text"
                                    value={editedName}
                                    onChange={e => setEditedName(e.target.value)}
                                    placeholder="Enter route name"
                                    maxLength={100}
                                    autoFocus
                                />

                                {editError && (
                                    <p className="rh-modal-error">
                                        {editError}
                                    </p>
                                )}

                                <div className="edit-modal-actions">

                                    <button
                                        type="button"
                                        onClick={closeEditModal}
                                        disabled={saving}
                                        className="edit-modal-back"
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        disabled={saving}
                                        className="edit-modal-save"
                                    >
                                        {saving ? "Saving..." : "Save Changes"}
                                    </button>

                                </div>

                            </form>

                        </div>
                    </div>
                )}

                {/* DELETE ROUTE MODAL */}

                {deletingRoute && (
                    <div
                        className="delete-modal-overlay"
                        onClick={closeDeleteModal}
                    >
                        <div
                            className="delete-modal"
                            onClick={e => e.stopPropagation()}
                        >

                            <div className="delete-modal-icon">!</div>

                            <span className="delete-modal-label">
                                CONFIRM DELETION
                            </span>

                            <div className="delete-modal-content">

                                <h3>Delete this route?</h3>

                                <p>
                                    Are you sure you want to permanently delete{" "}
                                    <strong>
                                        {deletingRoute.name || "Untitled Route"}
                                    </strong>
                                    ? This action cannot be undone.
                                </p>

                            </div>

                            {deleteError && (
                                <p className="rh-modal-error">
                                    {deleteError}
                                </p>
                            )}

                            <div className="delete-modal-actions">

                                <button
                                    className="delete-modal-back"
                                    onClick={closeDeleteModal}
                                    disabled={deleting}
                                >
                                    Cancel
                                </button>

                                <button
                                    className="delete-modal-confirm"
                                    onClick={handleDeleteRoute}
                                    disabled={deleting}
                                >
                                    {deleting ? "Deleting..." : "Delete Route"}
                                </button>

                            </div>


                        </div>

                    </div>
                )}

            </main>

            <Footer />
        </>
    );
}