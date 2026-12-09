
import { useCallback, useEffect, useRef, useState } from "react";
import L from "leaflet";
import { Link } from "react-router-dom";
import { api } from "../services/api";
import "../styles/find-home.css";

const DEFAULT_MILEAGE = 15;
const DEFAULT_FUEL_PRICE = 100;

function haversineKm(a, b) {
    if (
        !a || !b ||
        !Number.isFinite(Number(a.lat)) ||
        !Number.isFinite(Number(a.lng)) ||
        !Number.isFinite(Number(b.lat)) ||
        !Number.isFinite(Number(b.lng))
    ) {
        return 0;
    }

    const R = 6371;
    const toRad = (value) => (value * Math.PI) / 180;

    const dLat = toRad(Number(b.lat) - Number(a.lat));
    const dLng = toRad(Number(b.lng) - Number(a.lng));

    const value =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(Number(a.lat))) *
        Math.cos(toRad(Number(b.lat))) *
        Math.sin(dLng / 2) ** 2;

    return 2 * R * Math.asin(Math.sqrt(Math.min(1, value)));
}

function formatTime(minutes) {
    if (minutes == null) return "—";

    const total = Math.round(minutes);

    if (total < 60) return `${total} min`;

    return `${Math.floor(total / 60)} h ${total % 60} min`;
}

async function fetchRoadRoutes(from, to) {
    const url =
        `https://router.project-osrm.org/route/v1/driving/` +
        `${from.lng},${from.lat};${to.lng},${to.lat}` +
        `?alternatives=true&overview=full&geometries=geojson`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);

    try {
        const response = await fetch(url, { signal: controller.signal });

        if (!response.ok) {
            throw new Error("Routing service error");
        }

        const data = await response.json();

        if (!response.ok) {
    throw new Error("Unable to contact the road-routing service.");
}

if (!data?.routes?.length) {
    throw new Error("No road routes were found for this journey.");
}

        if (data.code !== "Ok" || !data.routes?.length) {
            throw new Error("No road route found");
        }

        return data.routes.map((route) => ({
            distanceKm: route.distance / 1000,
            durationMin: route.duration / 60,
            coords: route.geometry.coordinates.map(([lng, lat]) => [
                lat,
                lng,
            ]),
        }));
    } finally {
        clearTimeout(timer);
    }
}

export default function FindHome() {
    const [homeUser, setHomeUser] = useState(null);
    const [vehicles, setVehicles] = useState([]);
    const [selectedMileage, setSelectedMileage] = useState(
        String(DEFAULT_MILEAGE)
    );
    const [fuelPrice, setFuelPrice] = useState(String(DEFAULT_FUEL_PRICE));
    const [status, setStatus] = useState({
        message: "Checking your saved home address…",
        type: "info",
    });
    const [loading, setLoading] = useState(true);
    const [locating, setLocating] = useState(false);
    const [routeData, setRouteData] = useState(null);

    const mapElementRef = useRef(null);
    const mapRef = useRef(null);
    const routeLayerRef = useRef(null);
    const currentPositionRef = useRef(null);
    const startedRef = useRef(false);

    const showStatus = useCallback((message, type = "info") => {
        setStatus({ message, type });
    }, []);

    // Load the logged-in user's home address and vehicles.
    useEffect(() => {

        if (startedRef.current) return;
        startedRef.current = true;

        async function initializePage() {
            try {
                const user = await api("/auth/me");
                setHomeUser(user);

                const hasHome =
                    user.homeAddress &&
                    user.homeLat != null &&
                    user.homeLng != null;

                if (!hasHome) {
                    showStatus(
                        "Add your home address on the Profile page, then come back here.",
                        "warn"
                    );
                    setLoading(false);
                    return;
                }

                try {
                    const vehicleList = await api("/vehicles");
                    const safeVehicles = Array.isArray(vehicleList) ? vehicleList : [];

setVehicles(safeVehicles);

if (safeVehicles.length > 0) {
    const mileage = Number(safeVehicles[0].mileage);

    setSelectedMileage(
        Number.isFinite(mileage) && mileage > 0
            ? mileage
            : DEFAULT_MILEAGE
    );
} else {
    setSelectedMileage(DEFAULT_MILEAGE);
}
                } catch {
                    // Keep the original default mileage if vehicles cannot load.
                }

                setLoading(false);
                showStatus("Home address found. Getting your location…");
            } catch (error) {
                showStatus(error.message, "error");
                setLoading(false);
            }
        }

        initializePage();
    }, [showStatus]);

    // Get the current browser location and calculate the route home.
    const locateAndRoute = useCallback(() => {
        if (!("geolocation" in navigator)) {
            showStatus(
                "Your browser doesn't support location access.",
                "error"
            );
            return;
        }

        if (
    homeUser?.homeLat == null ||
    homeUser?.homeLng == null ||
    !Number.isFinite(Number(homeUser.homeLat)) ||
    !Number.isFinite(Number(homeUser.homeLng))
){
            showStatus("Please save your home address first.", "warn");
            return;
        }

        setLocating(true);
        showStatus("Getting your live location…");

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const currentPosition = {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude,
                };

                currentPositionRef.current = currentPosition;

                showStatus(
                    "Location found. Finding the shortest route home…"
                );

                const home = {
                    lat: Number(homeUser.homeLat),
                    lng: Number(homeUser.homeLng),
                };

                if (haversineKm(currentPosition, home) < 0.1) {
                    setRouteData({
                        best: null,
                        alternatives: [],
                        approximate: false,
                        home,
                    });
                    showStatus("You're already at home. 🏡");
                    setLocating(false);
                    return;
                }

                let options;
                let approximate = false;

                try {
                    options = await fetchRoadRoutes(currentPosition, home);
                } catch {
                    approximate = true;
                    options = [
                        {
                            distanceKm: haversineKm(currentPosition, home),
                            durationMin: null,
                            coords: [
                                [currentPosition.lat, currentPosition.lng],
                                [home.lat, home.lng],
                            ],
                        },
                    ];
                }

                // Preserve CE1 logic: recommend the shortest road route.
                options.sort((a, b) => {
    const distanceA = Number(a.distanceKm);
    const distanceB = Number(b.distanceKm);

    return distanceA - distanceB;
});

                setRouteData({
                    best: options[0],
                    alternatives: options.slice(1),
                    approximate,
                    home,
                });

                showStatus(
                    approximate
                        ? "Road routing is unavailable right now, so this is a straight-line estimate."
                        : options.length > 1
                          ? `Showing the shortest of ${options.length} road routes home.`
                          : "Showing the best road route home.",
                    approximate ? "warn" : "info"
                );

                setLocating(false);
            },
            (error) => {
    let message = "Unable to access your current location.";

    if (error.code === 1) {
        message = "Location permission denied. Please allow location access in your browser.";
    } else if (error.code === 2) {
        message = "Your current location could not be determined.";
    } else if (error.code === 3) {
        message = "Location request timed out. Please try again.";
    }

    setStatus({ type: "error", text: message });
    setLocating(false);
    setLoading(false);
},{
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
    }
        );
    }, [homeUser, showStatus]);

    // Automatically locate the user after their saved home is loaded.
    useEffect(() => {
        if (homeUser?.homeAddress && homeUser?.homeLat != null &&
            homeUser?.homeLng != null && !loading) {
            locateAndRoute();
        }
    }, [homeUser, loading, locateAndRoute]);

    // Create and update the Leaflet map.
    useEffect(() => {
        if (!routeData || !mapElementRef.current) return;

        if (!mapRef.current) {
            mapRef.current = L.map(mapElementRef.current);

            L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
                maxZoom: 19,
                attribution: "&copy; OpenStreetMap contributors",
            }).addTo(mapRef.current);

            routeLayerRef.current = L.layerGroup().addTo(mapRef.current);
        }

        const map = mapRef.current;
        const layer = routeLayerRef.current;
        const { home, best, alternatives } = routeData;
        const currentPosition = currentPositionRef.current;

        layer.clearLayers();

        alternatives.forEach((alternative) => {
            L.polyline(alternative.coords, {
                color: "#9aa0a6",
                weight: 4,
                opacity: 0.6,
                dashArray: "6 8",
            }).addTo(layer);
        });

        if (best) {
            L.polyline(best.coords, {
                color: "#6f9a1f",
                weight: 6,
                opacity: 0.95,
            }).addTo(layer);
        }

        L.marker([home.lat, home.lng])
            .bindTooltip("Home")
            .addTo(layer);

        if (currentPosition) {
            L.circleMarker(
                [currentPosition.lat, currentPosition.lng],
                {
                    radius: 9,
                    color: "#ffffff",
                    weight: 3,
                    fillColor: "#2563eb",
                    fillOpacity: 1,
                }
            )
                .bindTooltip("You are here")
                .addTo(layer);
        }

        const points = best
            ? best.coords
            : [[home.lat, home.lng]];

        if (points.length > 1) {
            map.fitBounds(L.latLngBounds(points), {
                padding: [40, 40],
            });
        } else {
            map.setView(points[0], 15);
        }

        requestAnimationFrame(() => {
    if (mapRef.current) {
        mapRef.current.invalidateSize();
    }
});
    }, [routeData]);

    // Remove the Leaflet map when the React page unmounts.
    useEffect(() => {
        return () => {
    if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
    }

    routeLayerRef.current = null;
};
    }, []);

    const safeMileage = Number(selectedMileage);
const safeFuelPrice = Number(fuelPrice);

const mileage =
    Number.isFinite(safeMileage) && safeMileage > 0
        ? safeMileage
        : DEFAULT_MILEAGE;

const price =
    Number.isFinite(safeFuelPrice) && safeFuelPrice > 0
        ? safeFuelPrice
        : DEFAULT_FUEL_PRICE;

const litres = routeData?.best
    ? routeData.best.distanceKm / mileage
    : 0;

const fuelCost = litres * price;

    return (
        <main>
            <section className="hero" id="findHome">
                <div className="hero-container">
                    <div className="hero-content">
                        <div className="eyebrow">
                            <span className="eyebrow-dot"></span>
                            FIND HOME
                        </div>

                        <h1>
                            Take me
                            <br />
                            <span>home.</span>
                        </h1>

                        <p className="hero-description">
                            {homeUser?.homeAddress
                                ? `Heading to: ${homeUser.homeAddress}`
                                : loading
                                  ? "Checking your saved home address…"
                                  : "You haven't saved a home address yet."}
                        </p>

                        <div className="hero-buttons">
                            <button
                                type="button"
                                className="primary-btn"
                                onClick={locateAndRoute}
                                disabled={loading || locating || !homeUser?.homeAddress}
                            >
                                {locating
                                    ? "Finding route…"
                                    : "Refresh my location"}
                                <span>→</span>
                            </button>

                            <Link to="/profile" className="outline-btn">
                                Edit home address
                            </Link>
                        </div>
                    </div>

                    <div className="hero-image-area">
                        <div className="image-placeholder">
                            <img
                                src="/Assets/Images/Road.png"
                                alt="RoadWise Route Optimization"
                                className="hero-main-image"
                            />
                        </div>
                    </div>
                </div>
            </section>

            <section className="about-section" id="homeRouteSection">
                <div className="section-container">
                    <div
                        className={`home-status ${status.type}`}
                        role="status"
                    >
                        {status.message}
                    </div>

                    <div className="home-controls">
                        <div className="home-field">
                            <label htmlFor="homeVehicle">VEHICLE</label>
                            <select
                                id="homeVehicle"
                                value={selectedMileage}
                                onChange={(event) =>
                                    setSelectedMileage(event.target.value)
                                }
                            >
                                <option value={DEFAULT_MILEAGE}>
                                    Default (15 km/l)
                                </option>

                                {vehicles.map((vehicle) => (
                                    <option
                                        key={vehicle._id}
                                        value={vehicle.mileage}
                                    >
                                        {vehicle.name} ({vehicle.mileage} km/l)
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="home-field">
                            <label htmlFor="homeFuelPrice">
                                FUEL PRICE (per litre)
                            </label>
                            <input
                                type="number"
                                id="homeFuelPrice"
                                value={fuelPrice}
                                min="1"
                                step="0.5"
                                onChange={(event) =>
                                    setFuelPrice(event.target.value)
                                }
                            />
                        </div>
                    </div>

                    {routeData?.best && (
                        <div className="home-stats">
                            <div className="home-stat">
                                <span>
                                    {routeData.best.distanceKm.toFixed(2)} km
                                </span>
                                <small>Distance</small>
                            </div>

                            <div className="home-stat">
                                <span>
                                    {formatTime(routeData.best.durationMin)}
                                </span>
                                <small>Travel time</small>
                            </div>

                            <div className="home-stat">
                                <span>{litres.toFixed(2)} L</span>
                                <small>Fuel needed</small>
                            </div>

                            <div className="home-stat">
                                <span>₹{(fuelCost * price).toFixed(2)}</span>
                                <small>Fuel cost</small>
                            </div>
                        </div>
                    )}

                    <div
                        id="homeMap"
                        ref={mapElementRef}
                        aria-label="Map showing your route home"
                    ></div>
                </div>
            </section>
        </main>
    );
}
