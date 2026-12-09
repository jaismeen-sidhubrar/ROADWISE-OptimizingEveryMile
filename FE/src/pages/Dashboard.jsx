
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiAll } from "../services/api";

const formatNumber = (value, digits = 1) =>
    (Number(value) || 0).toLocaleString("en-IN", {
        maximumFractionDigits: digits,
    });

const formatCurrency = (value) =>
    `₹${formatNumber(value, 0)}`;

const formatDate = (value) => {
    if (!value) return "Date unavailable";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "Date unavailable";

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
};

export default function Dashboard() {
    const { user } = useAuth();

    const [vehicles, setVehicles] = useState([]);
    const [routes, setRoutes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let isActive = true;

        const loadDashboard = async () => {
            setLoading(true);
            setError("");

            try {
                const [vehicleData, routeData] = await Promise.all([
                    apiAll("/vehicles"),
                    apiAll("/routes?order=desc"),
                ]);

                if (!isActive) return;

                setVehicles(Array.isArray(vehicleData) ? vehicleData : []);
                setRoutes(Array.isArray(routeData) ? [...routeData].reverse() : []);
            } catch (err) {
                if (isActive) {
                    setError(
                        err.message || "Unable to load your dashboard right now."
                    );
                }
            } finally {
                if (isActive) setLoading(false);
            }
        };

        loadDashboard();

        return () => {
            isActive = false;
        };
    }, []);

    const stats = useMemo(() => {
        return routes.reduce(
            (total, route) => ({
                distance: total.distance + (Number(route.distanceKm) || 0),
                fuel: total.fuel + (Number(route.fuelLitres) || 0),
                cost: total.cost + (Number(route.fuelCost) || 0),
            }),
            { distance: 0, fuel: 0, cost: 0 }
        );
    }, [routes]);

    const recentRoutes = routes.slice(0, 5);

    const firstName = user?.name?.trim()?.split(/\s+/)[0] || "there";

    if (loading) {
        return (
            <main className="dashboard-page">
                <div className="dashboard-container">
                    <p className="dashboard-status">Loading your dashboard...</p>
                </div>
                <DashboardStyles />
            </main>
        );
    }

    return (
        <main className="dashboard-page">
            <DashboardStyles />

            <div className="dashboard-container">
                <section className="dashboard-heading">
                    <div>
                        <p className="dashboard-eyebrow">
                            <span className="dashboard-dot" />
                            YOUR ROADWISE OVERVIEW
                        </p>

                        <h1>
                            Welcome back, <span>{firstName}.</span>
                        </h1>

                        <p className="dashboard-subtitle">
                            Your journeys, vehicles and travel insights — all in
                            one place.
                        </p>
                    </div>

                    <Link to="/route-planner" className="dashboard-primary-btn">
                        Plan a journey <span aria-hidden="true">↗</span>
                    </Link>
                </section>

                {error && (
                    <div className="dashboard-error" role="alert">
                        <p>{error}</p>
                        <button
                            type="button"
                            onClick={() => window.location.reload()}
                        >
                            Try again
                        </button>
                    </div>
                )}

                <section className="dashboard-stats" aria-label="Travel statistics">
                    <article className="dashboard-stat-card">
                        <span className="dashboard-stat-icon" aria-hidden="true">
                            ↗
                        </span>
                        <p className="dashboard-stat-label">TOTAL JOURNEYS</p>
                        <strong>{routes.length}</strong>
                        <span className="dashboard-stat-note">
                            Saved routes
                        </span>
                    </article>

                    <article className="dashboard-stat-card">
                        <span className="dashboard-stat-icon" aria-hidden="true">
                            ⇄
                        </span>
                        <p className="dashboard-stat-label">DISTANCE COVERED</p>
                        <strong>{formatNumber(stats.distance)} <small>km</small></strong>
                        <span className="dashboard-stat-note">
                            Across saved journeys
                        </span>
                    </article>

                    <article className="dashboard-stat-card">
                        <span className="dashboard-stat-icon" aria-hidden="true">
                            ◉
                        </span>
                        <p className="dashboard-stat-label">FUEL CONSUMED</p>
                        <strong>{formatNumber(stats.fuel)} <small>L</small></strong>
                        <span className="dashboard-stat-note">
                            Estimated fuel usage
                        </span>
                    </article>

                    <article className="dashboard-stat-card">
                        <span className="dashboard-stat-icon" aria-hidden="true">
                            ₹
                        </span>
                        <p className="dashboard-stat-label">FUEL EXPENDITURE</p>
                        <strong>{formatCurrency(stats.cost)}</strong>
                        <span className="dashboard-stat-note">
                            Estimated trip cost
                        </span>
                    </article>
                </section>

                <section className="dashboard-content-grid">
                    <div className="dashboard-panel dashboard-recent-panel">
                        <div className="dashboard-panel-heading">
                            <div>
                                <p className="dashboard-section-label">YOUR ACTIVITY</p>
                                <h2>Recent journeys</h2>
                            </div>

                            <Link to="/route-history" className="dashboard-text-link">
                                View all <span aria-hidden="true">→</span>
                            </Link>
                        </div>

                        {recentRoutes.length > 0 ? (
                            <div className="dashboard-route-list">
                                {recentRoutes.map((route) => (
                                    <article
                                        className="dashboard-route-item"
                                        key={route._id || route.id}
                                    >
                                        <div className="dashboard-route-marker">
                                            ↗
                                        </div>

                                        <div className="dashboard-route-info">
                                            <h3>
                                                {route.name ||
                                                    `${route.origin?.name || "Origin"} to ${route.destination?.name || "Destination"
                                                    }`}
                                            </h3>

                                            <p>
                                                {route.origin?.name || "Origin"}{" "}
                                                <span aria-hidden="true">→</span>{" "}
                                                {route.destination?.name || "Destination"}
                                            </p>

                                            <span className="dashboard-route-date">
                                                {formatDate(route.createdAt)}
                                            </span>
                                        </div>

                                        <div className="dashboard-route-distance">
                                            <strong>
                                                {formatNumber(route.distanceKm)} km
                                            </strong>
                                            <span>
                                                {route.algorithm || "Route saved"}
                                            </span>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        ) : (
                            <div className="dashboard-empty">
                                <span aria-hidden="true">⌁</span>
                                <h3>No journeys yet</h3>
                                <p>
                                    Your saved routes will appear here once you
                                    plan and save your first journey.
                                </p>
                                <Link
                                    to="/route-planner"
                                    className="dashboard-outline-btn"
                                >
                                    Plan your first journey
                                </Link>
                            </div>
                        )}
                    </div>

                    <aside className="dashboard-side-panel">
                        <div className="dashboard-panel-heading">
                            <div>
                                <p className="dashboard-section-label">YOUR GARAGE</p>
                                <h2>My vehicles</h2>
                            </div>
                            <Link to="/my-vehicles" className="dashboard-text-link">
                                Manage <span aria-hidden="true">→</span>
                            </Link>
                        </div>

                        <div className="dashboard-vehicle-summary">
                            <strong>{vehicles.length}</strong>
                            <span>
                                {vehicles.length === 1 ? "Vehicle added" : "Vehicles added"}
                            </span>
                        </div>

                        {vehicles.length > 0 ? (
                            <div className="dashboard-vehicle-list">
                                {vehicles.slice(0, 4).map((vehicle) => (
                                    <div
                                        className="dashboard-vehicle-item"
                                        key={vehicle._id || vehicle.id}
                                    >
                                        <span className="dashboard-vehicle-icon">
                                            ▰
                                        </span>
                                        <div>
                                            <strong>{vehicle.name}</strong>
                                            <span>
                                                {formatNumber(vehicle.mileage)} km/L
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="dashboard-no-vehicles">
                                You haven't added a vehicle yet. Add one to keep
                                track of its mileage and trip statistics.
                            </p>
                        )}

                        <Link
                            to="/my-vehicles"
                            className="dashboard-dark-link"
                        >
                            {vehicles.length ? "View my vehicles" : "Add your first vehicle"}
                            <span aria-hidden="true">↗</span>
                        </Link>
                    </aside>
                </section>

                <section className="dashboard-shortcuts">
                    <div>
                        <p className="dashboard-section-label">KEEP MOVING</p>
                        <h2>What would you like to do?</h2>
                    </div>

                    <div className="dashboard-shortcut-grid">
                        <Link to="/route-planner" className="dashboard-shortcut">
                            <span aria-hidden="true">⌖</span>
                            <strong>Plan a route</strong>
                            <small>Find an efficient journey</small>
                            <span className="dashboard-shortcut-arrow">↗</span>
                        </Link>

                        <Link to="/route-history" className="dashboard-shortcut">
                            <span aria-hidden="true">◷</span>
                            <strong>Route history</strong>
                            <small>Revisit your saved journeys</small>
                            <span className="dashboard-shortcut-arrow">↗</span>
                        </Link>

                        <Link to="/trip-assistant" className="dashboard-shortcut">
                            <span aria-hidden="true">✧</span>
                            <strong>Trip assistant</strong>
                            <small>Discover places along your route</small>
                            <span className="dashboard-shortcut-arrow">↗</span>
                        </Link>

                        <Link to="/find-home" className="dashboard-shortcut">
                            <span aria-hidden="true">⌂</span>
                            <strong>Find Home</strong>
                            <small>Discover your ideal place to live</small>
                            <span className="dashboard-shortcut-arrow">↗</span>
                        </Link>
                    </div>
                </section>
            </div>
        </main>
    );
}

function DashboardStyles() {
    return (
        <style>{`
            .dashboard-page {
                min-height: 100vh;
                padding: 125px 0 80px;
                background: var(--cream, #f5f5f0);
                color: var(--black, #181916);
            }

            .dashboard-container {
                width: min(1200px, calc(100% - 50px));
                margin: 0 auto;
            }

            .dashboard-heading {
                display: flex;
                align-items: flex-end;
                justify-content: space-between;
                gap: 25px;
                margin-bottom: 42px;
            }

            .dashboard-eyebrow,
            .dashboard-section-label {
                display: flex;
                align-items: center;
                gap: 9px;
                color: var(--gray, #777970);
                font-size: 9px;
                font-weight: 700;
                letter-spacing: 1.8px;
            }

            .dashboard-dot {
                width: 7px;
                height: 7px;
                border-radius: 50%;
                background: var(--green-dark, #78982f);
            }

            .dashboard-heading h1 {
                margin-top: 17px;
                font-family: var(--heading, "Manrope", sans-serif);
                font-size: clamp(34px, 5vw, 54px);
                line-height: 1.1;
                letter-spacing: -2px;
            }

            .dashboard-heading h1 span {
                color: var(--green-dark, #78982f);
            }

            .dashboard-subtitle {
                margin-top: 13px;
                color: var(--gray, #777970);
                font-size: 13px;
            }

            .dashboard-primary-btn,
            .dashboard-dark-link {
                display: inline-flex;
                align-items: center;
                justify-content: space-between;
                gap: 25px;
                padding: 14px 18px;
                background: var(--black, #181916);
                color: white;
                font-size: 11px;
                font-weight: 700;
                transition: 0.2s ease;
            }

            .dashboard-primary-btn:hover,
            .dashboard-dark-link:hover {
                background: var(--green-dark, #78982f);
            }

            .dashboard-primary-btn span,
            .dashboard-dark-link span {
                color: var(--green, #a8c957);
            }

            .dashboard-stats {
                display: grid;
                grid-template-columns: repeat(4, minmax(0, 1fr));
                gap: 16px;
            }

            .dashboard-stat-card,
            .dashboard-panel,
            .dashboard-shortcut {
                background: white;
                border: 1px solid var(--border, #dcdcd4);
            }

            .dashboard-stat-card {
                min-height: 175px;
                padding: 22px;
            }

            .dashboard-stat-icon {
                display: grid;
                place-items: center;
                width: 34px;
                height: 34px;
                margin-bottom: 17px;
                background: var(--green-light, #dfe9c8);
                color: var(--green-dark, #78982f);
                font-size: 17px;
            }

            .dashboard-stat-label {
                color: var(--gray, #777970);
                font-size: 8px;
                font-weight: 700;
                letter-spacing: 1.2px;
            }

            .dashboard-stat-card > strong {
                display: block;
                margin-top: 5px;
                font-family: var(--heading, "Manrope", sans-serif);
                font-size: clamp(22px, 2.4vw, 30px);
                line-height: 1.3;
            }

            .dashboard-stat-card > strong small {
                font-size: 13px;
                font-weight: 600;
            }

            .dashboard-stat-note {
                display: block;
                margin-top: 4px;
                color: var(--gray, #777970);
                font-size: 10px;
            }

            .dashboard-content-grid {
                display: grid;
                grid-template-columns: minmax(0, 1.7fr) minmax(270px, 0.8fr);
                gap: 20px;
                margin-top: 24px;
            }

            .dashboard-panel {
                padding: 27px;
                min-width: 0;
            }

            .dashboard-panel-heading {
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 15px;
                margin-bottom: 22px;
            }

            .dashboard-panel-heading h2,
            .dashboard-shortcuts h2 {
                margin-top: 7px;
                font-family: var(--heading, "Manrope", sans-serif);
                font-size: 23px;
                letter-spacing: -0.6px;
            }

            .dashboard-text-link {
                color: var(--green-dark, #78982f);
                font-size: 10px;
                font-weight: 700;
                white-space: nowrap;
            }

            .dashboard-text-link span {
                margin-left: 5px;
            }

            .dashboard-route-list {
                display: flex;
                flex-direction: column;
            }

            .dashboard-route-item {
                display: flex;
                align-items: center;
                gap: 13px;
                padding: 17px 0;
                border-top: 1px solid var(--border, #dcdcd4);
            }

            .dashboard-route-marker,
            .dashboard-vehicle-icon {
                display: grid;
                place-items: center;
                flex: 0 0 36px;
                width: 36px;
                height: 36px;
                background: var(--cream, #f5f5f0);
                color: var(--green-dark, #78982f);
                font-size: 16px;
            }

            .dashboard-route-info {
                min-width: 0;
                flex: 1;
            }

            .dashboard-route-info h3 {
                overflow: hidden;
                color: var(--black, #181916);
                font-family: var(--heading, "Manrope", sans-serif);
                font-size: 13px;
                text-overflow: ellipsis;
                white-space: nowrap;
            }

            .dashboard-route-info p,
            .dashboard-route-date {
                display: block;
                margin-top: 3px;
                color: var(--gray, #777970);
                font-size: 10px;
            }

            .dashboard-route-distance {
                display: flex;
                flex-direction: column;
                align-items: flex-end;
                gap: 3px;
                text-align: right;
            }

            .dashboard-route-distance strong {
                font-size: 12px;
                white-space: nowrap;
            }

            .dashboard-route-distance span {
                color: var(--gray, #777970);
                font-size: 9px;
            }

            .dashboard-empty {
                padding: 35px 15px;
                border-top: 1px solid var(--border, #dcdcd4);
                text-align: center;
            }

            .dashboard-empty > span {
                color: var(--green-dark, #78982f);
                font-size: 30px;
            }

            .dashboard-empty h3 {
                margin-top: 8px;
                font-family: var(--heading, "Manrope", sans-serif);
                font-size: 18px;
            }

            .dashboard-empty p,
            .dashboard-no-vehicles {
                margin: 8px 0 18px;
                color: var(--gray, #777970);
                font-size: 11px;
                line-height: 1.7;
            }

            .dashboard-outline-btn {
                display: inline-block;
                padding: 11px 15px;
                border: 1px solid var(--green-dark, #78982f);
                color: var(--green-dark, #78982f);
                font-size: 10px;
                font-weight: 700;
            }

            .dashboard-vehicle-summary {
                display: flex;
                align-items: baseline;
                gap: 10px;
                padding: 12px 0 20px;
                border-bottom: 1px solid var(--border, #dcdcd4);
            }

            .dashboard-vehicle-summary strong {
                font-family: var(--heading, "Manrope", sans-serif);
                font-size: 35px;
            }

            .dashboard-vehicle-summary span {
                color: var(--gray, #777970);
                font-size: 10px;
            }

            .dashboard-vehicle-list {
                display: flex;
                flex-direction: column;
                gap: 15px;
                padding: 20px 0;
            }

            .dashboard-vehicle-item {
                display: flex;
                align-items: center;
                gap: 12px;
            }

            .dashboard-vehicle-item div {
                display: flex;
                flex-direction: column;
                gap: 2px;
            }

            .dashboard-vehicle-item strong {
                font-size: 12px;
            }

            .dashboard-vehicle-item div span {
                color: var(--gray, #777970);
                font-size: 10px;
            }

            .dashboard-dark-link {
                width: 100%;
                margin-top: 12px;
                font-size: 10px;
            }

            .dashboard-shortcuts {
                margin-top: 55px;
            }

            .dashboard-shortcut-grid {
                display: grid;
                grid-template-columns: repeat(3, minmax(0, 1fr));
                gap: 16px;
                margin-top: 22px;
            }

            .dashboard-shortcut {
                position: relative;
                display: flex;
                flex-direction: column;
                align-items: flex-start;
                min-height: 150px;
                padding: 22px;
                transition: 0.2s ease;
            }

            .dashboard-shortcut:hover {
                border-color: var(--green-dark, #78982f);
                transform: translateY(-3px);
            }

            .dashboard-shortcut > span:first-child {
                margin-bottom: 15px;
                color: var(--green-dark, #78982f);
                font-size: 23px;
            }

            .dashboard-shortcut strong {
                font-family: var(--heading, "Manrope", sans-serif);
                font-size: 14px;
            }

            .dashboard-shortcut small {
                margin-top: 4px;
                color: var(--gray, #777970);
                font-size: 10px;
            }

            .dashboard-shortcut .dashboard-shortcut-arrow {
                position: absolute;
                top: 20px;
                right: 20px;
                color: var(--green-dark, #78982f);
            }

            .dashboard-status {
                padding: 35px 0;
                color: var(--gray, #777970);
            }

            .dashboard-error {
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 15px;
                margin-bottom: 20px;
                padding: 14px 17px;
                border: 1px solid #e7c3bf;
                background: #fff1ef;
                color: #8a2a22;
                font-size: 12px;
            }

            .dashboard-error button {
                padding: 8px 12px;
                border: 1px solid #c98f89;
                background: transparent;
                color: inherit;
                cursor: pointer;
            }

            @media (max-width: 900px) {
                .dashboard-stats {
                    grid-template-columns: repeat(2, minmax(0, 1fr));
                }

                .dashboard-content-grid {
                    grid-template-columns: 1fr;
                }
            }

            @media (max-width: 600px) {
                .dashboard-page {
                    padding-top: 110px;
                }

                .dashboard-container {
                    width: calc(100% - 30px);
                }

                .dashboard-heading {
                    align-items: flex-start;
                    flex-direction: column;
                }

                .dashboard-primary-btn {
                    width: 100%;
                }

                .dashboard-stats {
                    gap: 10px;
                }

                .dashboard-stat-card {
                    min-height: 155px;
                    padding: 16px;
                }

                .dashboard-panel {
                    padding: 19px;
                }

                .dashboard-route-item {
                    align-items: flex-start;
                }

                .dashboard-route-distance {
                    padding-top: 4px;
                }

                .dashboard-shortcut-grid {
                    grid-template-columns: 1fr;
                }

                .dashboard-shortcut {
                    min-height: 130px;
                }
            }
        `}</style>
    );
}
