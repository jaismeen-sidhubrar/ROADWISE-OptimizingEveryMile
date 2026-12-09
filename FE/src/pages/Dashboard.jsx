import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiAll } from "../services/api";

const formatNumber = (value, digits = 2) =>
    (Number(value) || 0).toLocaleString("en-IN", {
        maximumFractionDigits: digits,
    });

export default function Dashboard() {
    const { user } = useAuth();

    const [routes, setRoutes] = useState([]);
    const [loading, setLoading] = useState(true);

    const firstName =
        user?.name?.trim()?.split(/\s+/)[0] ||
        user?.username ||
        "there";

    useEffect(() => {
        let active = true;

        const loadDashboard = async () => {
            try {
                const data = await apiAll("/routes?order=desc");

                if (!active) return;

                setRoutes(
                    Array.isArray(data) ? [...data].reverse() : []
                );
            } catch (error) {
                console.error("Dashboard loading error:", error);
            } finally {
                if (active) setLoading(false);
            }
        };

        loadDashboard();

        return () => {
            active = false;
        };
    }, []);

    const stats = useMemo(
        () =>
            routes.reduce(
                (total, route) => ({
                    distance:
                        total.distance +
                        (Number(route.distanceKm) || 0),
                    fuel:
                        total.fuel +
                        (Number(route.fuelLitres) || 0),
                }),
                { distance: 0, fuel: 0 }
            ),
        [routes]
    );

    return (
        <main className="rw-dashboard">

            {/* HERO */}

            <section className="rw-hero">
                <div className="rw-hero-container">

                    <div className="rw-hero-content">

                        <div className="rw-eyebrow">
                            <span />
                            YOUR ROADWISE DASHBOARD
                        </div>

                        <h1>
                            Welcome
                            <br />
                            <span>{firstName}</span>
                        </h1>

                        <p className="rw-hero-description">
                            Welcome to your personalized RoadWise dashboard.
                            Plan efficient routes, reduce unnecessary travel,
                            and keep track of your journeys in one place.
                        </p>

                        <div className="rw-hero-buttons">

                            <Link
                                to="/route-planner"
                                className="rw-primary-btn"
                            >
                                Find Route
                                <span>→</span>
                            </Link>

                            <Link
                                to="/find-home"
                                className="rw-outline-btn"
                            >
                                Find Home
                            </Link>

                        </div>

                        {/* PERSONALIZED STATISTICS */}

                        <div className="rw-mini-stats">

                            <div className="rw-mini-stat">
                                <strong>
                                    {loading ? "—" : routes.length}
                                </strong>
                                <span>
                                    Routes
                                    <br />
                                    Planned
                                </span>
                            </div>

                            <div className="rw-mini-divider" />

                            <div className="rw-mini-stat">
                                <strong>
                                    {loading
                                        ? "—"
                                        : `${formatNumber(stats.distance)} km`}
                                </strong>
                                <span>
                                    Total
                                    <br />
                                    Distance
                                </span>
                            </div>

                            <div className="rw-mini-divider" />

                            <div className="rw-mini-stat">
                                <strong>
                                    {loading
                                        ? "—"
                                        : `${formatNumber(stats.fuel)} L`}
                                </strong>
                                <span>
                                    Fuel
                                    <br />
                                    Used
                                </span>
                            </div>

                        </div>
                    </div>

                    {/* ROAD IMAGE */}

                    <div className="rw-hero-image-area">
                        <img
                            src="/Assets/Images/Road.png"
                            alt="Aerial view of a winding road through a forest"
                            className="rw-hero-image"
                        />

                        <div className="rw-image-label">
                            OPTIMIZING EVERY MILE
                        </div>
                    </div>

                </div>
            </section>


            {/* YOUR OVERVIEW */}

            <section className="rw-overview">
                <div className="rw-section-container">

                    <div className="rw-section-top">
                        <span>01 / YOUR OVERVIEW</span>
                        <div />
                        <p>Your journeys at a glance.</p>
                    </div>

                    <div className="rw-about-main">

                        <div className="rw-about-title">
                            <h2>
                                Plan smarter.
                                <br />
                                <span>Travel better.</span>
                                <br />
                                Every mile.
                            </h2>
                        </div>

                        <div className="rw-about-description">

                            <p className="rw-about-large">
                                RoadWise gives you one place to plan,
                                manage and review your routes.
                            </p>

                            <p>
                                Add your stops and find an efficient
                                route that can help reduce unnecessary
                                distance and fuel consumption.
                            </p>

                            <p>
                                Your previous routes can be accessed
                                from Route History, while your personal
                                information can be managed from your
                                Profile.
                            </p>

                            <Link
                                to="/route-planner"
                                className="rw-about-link"
                            >
                                Plan a new route
                                <span>↗</span>
                            </Link>

                        </div>

                    </div>

                    <div className="rw-overview-stats">

                        <div className="rw-overview-stat">
                            <strong>
                                {loading ? "—" : routes.length}
                            </strong>
                            <span>Routes Planned</span>
                        </div>

                        <div className="rw-overview-stat">
                            <strong>
                                {loading
                                    ? "—"
                                    : `${formatNumber(stats.distance)} km`}
                            </strong>
                            <span>Total Distance</span>
                        </div>

                        <div className="rw-overview-stat">
                            <strong>
                                {loading
                                    ? "—"
                                    : `${formatNumber(stats.fuel)} L`}
                            </strong>
                            <span>Fuel Used</span>
                        </div>

                        <div className="rw-overview-stat">
                            <strong>✓</strong>
                            <span>RoadWise Active</span>
                        </div>

                    </div>
                </div>
            </section>


            {/* QUICK ACTION */}

            <section className="rw-quick-action">
                <div className="rw-section-container">

                    <div className="rw-section-top">
                        <span>02 / QUICK ACTION</span>
                        <div />
                        <p>Ready for your next journey?</p>
                    </div>

                    <div className="rw-about-main">

                        <div className="rw-about-title">
                            <h2>
                                Your next
                                <br />
                                <span>route starts here.</span>
                            </h2>
                        </div>

                        <div className="rw-about-description">

                            <p className="rw-about-large">
                                Add your destinations and let RoadWise
                                help you find a practical and efficient
                                journey.
                            </p>

                            <Link
                                to="/route-planner"
                                className="rw-primary-btn"
                            >
                                Find Route
                                <span>→</span>
                            </Link>

                        </div>

                    </div>
                </div>
            </section>


            {/* FOOTER */}

            <footer className="rw-footer">

                <div className="rw-footer-main">

                    <div className="rw-footer-brand">

                        <Link to="/dashboard" className="rw-footer-logo">
                            <span>R</span>
                            ROAD<span>WISE</span>
                        </Link>

                        <p>
                            Vehicle route and fuel cost optimization
                            designed to help every journey make more sense.
                        </p>

                    </div>

                    <div className="rw-footer-column">
                        <strong>PRODUCT</strong>
                        <Link to="/route-planner">Find Route</Link>
                        <Link to="/route-history">Route History</Link>
                        <Link to="/find-home">Find Home</Link>
                    </div>

                    <div className="rw-footer-column">
                        <strong>ACCOUNT</strong>
                        <Link to="/profile">Profile</Link>
                        <Link to="/my-vehicles">My Vehicles</Link>
                    </div>

                    <div className="rw-footer-column">
                        <strong>ROADWISE</strong>
                        <Link to="/dashboard">Home</Link>
                        <Link to="/route-planner">Start Planning</Link>
                        <Link to="/trip-assistant">Trip Assistant</Link>
                    </div>

                </div>

                <div className="rw-footer-bottom">
                    <span>© 2026 RoadWise. All rights reserved.</span>
                    <span>Built for smarter journeys.</span>
                </div>

            </footer>

            <DashboardStyles />

        </main>
    );
}


/* DASHBOARD STYLES */

function DashboardStyles() {
    return (
        <style>{`

            .rw-dashboard {
                min-height: 100vh;
                background: #f5f5f0;
                color: #181916;
                font-family: "DM Sans", sans-serif;
            }

            /* HERO */

            .rw-hero {
                padding: 125px 0 85px;
            }

            .rw-hero-container {
                width: min(1280px, calc(100% - 60px));
                margin: auto;
                display: grid;
                grid-template-columns: 1fr 1fr;
                align-items: center;
                gap: 65px;
            }

            .rw-eyebrow {
                display: flex;
                align-items: center;
                gap: 10px;
                color: #777970;
                font-size: 9px;
                font-weight: 700;
                letter-spacing: 2px;
                margin-bottom: 35px;
            }

            .rw-eyebrow span {
                width: 8px;
                height: 8px;
                background: #78982f;
                border-radius: 50%;
            }

            .rw-hero-content h1 {
                font-family: "Manrope", sans-serif;
                font-size: clamp(55px, 6.5vw, 78px);
                font-weight: 800;
                line-height: 1.03;
                letter-spacing: -4px;
            }

            .rw-hero-content h1 span {
                color: #78982f;
            }

            .rw-hero-description {
                max-width: 620px;
                margin-top: 27px;
                color: #777970;
                font-size: 15px;
                line-height: 2;
            }

            .rw-hero-buttons {
                display: flex;
                align-items: center;
                gap: 15px;
                margin-top: 30px;
                flex-wrap: wrap;
            }

            .rw-primary-btn,
            .rw-outline-btn {
                display: inline-flex;
                align-items: center;
                justify-content: space-between;
                gap: 28px;
                min-height: 55px;
                padding: 0 23px;
                font-size: 12px;
                font-weight: 700;
                transition: .25s ease;
            }

            .rw-primary-btn {
                background: #181916;
                color: white;
            }

            .rw-primary-btn span {
                color: #a8c957;
                font-size: 18px;
            }

            .rw-primary-btn:hover {
                background: #78982f;
            }

            .rw-outline-btn {
                border: 1px solid #c9c9c0;
                color: #181916;
            }

            .rw-outline-btn:hover {
                border-color: #78982f;
                color: #78982f;
            }

            /* THREE GREEN STATISTICS */

            .rw-mini-stats {
                display: flex;
                align-items: center;
                gap: 0;
                margin-top: 40px;
                max-width: 440px;
            }

            .rw-mini-stat {
                display: flex;
                flex-direction: row;
                align-items: center;
                gap: 9px;
                flex: 1;
                min-width: 0;
            }

            .rw-mini-stat strong {
                color: #78982f;
                font-family: "Manrope", sans-serif;
                font-size: 15px;
                line-height: 1.2;
                font-weight: 800;
                white-space: nowrap;
            }

            .rw-mini-stat span {
                color: #777970;
                font-size: 10px;
                line-height: 1.5;
            }

            .rw-mini-divider {
                width: 1px;
                height: 38px;
                flex-shrink: 0;
                background: #dcdcd4;
                margin: 0 13px;
            }

            /* TALL ARCH IMAGE */

            .rw-hero-image-area {
                position: relative;
                width: 100%;
                max-width: 480px;
                height: 545px;
                justify-self: end;
                overflow: hidden;
                border-radius: 240px 240px 28px 28px;
            }

            .rw-hero-image {
                display: block;
                width: 100%;
                height: 100%;
                object-fit: cover;
                object-position: center;
            }

            .rw-image-label {
                position: absolute;
                bottom: 25px;
                left: 25px;
                padding: 14px 18px;
                background: #181916;
                color: white;
                font-size: 9px;
                font-weight: 700;
                letter-spacing: 1.7px;
            }

            /* COMMON SECTIONS */

            .rw-section-container {
                width: min(1280px, calc(100% - 60px));
                margin: auto;
            }

            .rw-overview,
            .rw-quick-action {
                padding: 55px 0 90px;
            }

            .rw-section-top {
                display: flex;
                align-items: center;
                gap: 25px;
                margin-bottom: 65px;
            }

            .rw-section-top > span {
                color: #777970;
                font-size: 10px;
                font-weight: 700;
                letter-spacing: 2px;
                white-space: nowrap;
            }

            .rw-section-top > div {
                height: 1px;
                flex: 1;
                background: #dcdcd4;
            }

            .rw-section-top p {
                color: #777970;
                font-size: 11px;
                white-space: nowrap;
            }

            .rw-about-main {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 80px;
                align-items: start;
            }

            .rw-about-title h2 {
                font-family: "Manrope", sans-serif;
                font-size: clamp(38px, 5vw, 58px);
                font-weight: 800;
                line-height: 1.2;
                letter-spacing: -2.5px;
            }

            .rw-about-title h2 span {
                color: #78982f;
            }

            .rw-about-description {
                max-width: 520px;
            }

            .rw-about-description p {
                margin-bottom: 20px;
                color: #777970;
                font-size: 13px;
                line-height: 2;
            }

            .rw-about-description .rw-about-large {
                color: #181916;
                font-family: "Manrope", sans-serif;
                font-size: 20px;
                font-weight: 600;
                line-height: 1.7;
            }

            .rw-about-link {
                display: inline-flex;
                align-items: center;
                gap: 20px;
                margin-top: 12px;
                padding-bottom: 7px;
                border-bottom: 1px solid #78982f;
                color: #78982f;
                font-size: 12px;
                font-weight: 700;
            }

            .rw-about-link span {
                font-size: 17px;
            }

            /* OVERVIEW NUMBERS */

            .rw-overview-stats {
                display: grid;
                grid-template-columns: repeat(4, 1fr);
                margin-top: 75px;
                padding-top: 30px;
                border-top: 1px solid #dcdcd4;
            }

            .rw-overview-stat {
                display: flex;
                flex-direction: column;
                gap: 8px;
                padding-left: 25px;
                border-left: 1px solid #dcdcd4;
            }

            .rw-overview-stat:first-child {
                padding-left: 0;
                border: none;
            }

            .rw-overview-stat strong {
                font-family: "Manrope", sans-serif;
                font-size: 28px;
                font-weight: 800;
            }

            .rw-overview-stat span {
                color: #777970;
                font-size: 11px;
                line-height: 1.7;
            }

            /* QUICK ACTION */

            .rw-quick-action {
                background: #ecece5;
            }

            /* FOOTER */

            .rw-footer {
                padding: 65px max(30px, calc((100% - 1280px) / 2)) 25px;
                background: #181916;
                color: white;
            }

            .rw-footer-main {
                display: grid;
                grid-template-columns: 2fr 1fr 1fr 1fr;
                gap: 45px;
                padding-bottom: 55px;
            }

            .rw-footer-logo {
                display: inline-flex;
                align-items: center;
                gap: 10px;
                font-family: "Manrope", sans-serif;
                font-size: 15px;
                font-weight: 800;
                letter-spacing: 1.5px;
            }

            .rw-footer-logo > span:first-child {
                display: grid;
                place-items: center;
                width: 36px;
                height: 36px;
                border-radius: 50%;
                background: white;
                color: #78982f;
            }

            .rw-footer-logo > span:last-child {
                color: #a8c957;
            }

            .rw-footer-brand p {
                max-width: 300px;
                margin-top: 20px;
                color: #b5b6ae;
                font-size: 11px;
                line-height: 1.9;
            }

            .rw-footer-column {
                display: flex;
                flex-direction: column;
                align-items: flex-start;
                gap: 14px;
            }

            .rw-footer-column strong {
                margin-bottom: 5px;
                color: #a8c957;
                font-size: 10px;
                letter-spacing: 1.5px;
            }

            .rw-footer-column a {
                color: #c5c5bd;
                font-size: 11px;
                transition: .2s;
            }

            .rw-footer-column a:hover {
                color: white;
            }

            .rw-footer-bottom {
                display: flex;
                justify-content: space-between;
                gap: 15px;
                padding-top: 22px;
                border-top: 1px solid #3a3b34;
                color: #a5a69d;
                font-size: 10px;
            }

            /* RESPONSIVE */

            @media (max-width: 900px) {
                .rw-hero-container {
                    gap: 30px;
                }

                .rw-hero-image-area {
                    height: 430px;
                    border-radius: 190px 190px 25px 25px;
                }

                .rw-about-main {
                    gap: 35px;
                }

                .rw-footer-main {
                    grid-template-columns: repeat(2, 1fr);
                }
            }

            @media (max-width: 650px) {

                .rw-hero {
                    padding: 110px 0 60px;
                }

                .rw-hero-container {
                    width: calc(100% - 36px);
                    grid-template-columns: 1fr;
                }

                .rw-hero-content h1 {
                    font-size: 57px;
                    letter-spacing: -3px;
                }

                .rw-hero-description {
                    font-size: 13px;
                }

                .rw-hero-image-area {
                    width: 100%;
                    max-width: 100%;
                    height: 430px;
                    border-radius: 180px 180px 22px 22px;
                }

                .rw-mini-stats {
                    max-width: 100%;
                    gap: 0;
                }

                .rw-mini-stat {
                    gap: 5px;
                }

                .rw-mini-stat strong {
                    font-size: 13px;
                }

                .rw-mini-stat span {
                    font-size: 9px;
                }

                .rw-mini-divider {
                    margin: 0 8px;
                }

                .rw-section-container {
                    width: calc(100% - 36px);
                }

                .rw-section-top {
                    gap: 12px;
                    margin-bottom: 40px;
                }

                .rw-section-top > span {
                    font-size: 8px;
                    letter-spacing: 1px;
                }

                .rw-section-top p {
                    font-size: 9px;
                }

                .rw-about-main {
                    grid-template-columns: 1fr;
                    gap: 30px;
                }

                .rw-about-title h2 {
                    font-size: 43px;
                }

                .rw-overview-stats {
                    grid-template-columns: repeat(2, 1fr);
                    gap: 25px;
                }

                .rw-overview-stat:nth-child(3) {
                    padding-left: 0;
                    border-left: none;
                }

                .rw-footer {
                    padding: 45px 22px 20px;
                }

                .rw-footer-main {
                    grid-template-columns: 1fr 1fr;
                    gap: 35px 20px;
                }

                .rw-footer-brand {
                    grid-column: 1 / -1;
                }

                .rw-footer-bottom {
                    flex-direction: column;
                }
            }

        `}</style>
    );
}