
import { useEffect, useState } from "react";
import { apiAll } from "../services/api";
import "../styles/route-chat.css";

export default function TripAssistant() {
    const [routes, setRoutes] = useState([]);
    const [selectedRoute, setSelectedRoute] = useState("");
    const [loadingRoutes, setLoadingRoutes] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchRoutes = async () => {
            try {
                setLoadingRoutes(true);
                setError("");

                const data = await apiAll("/routes?order=desc");
                setRoutes(Array.isArray(data) ? data : []);
            } catch (err) {
                setError(err.message || "Could not load your saved routes.");
            } finally {
                setLoadingRoutes(false);
            }
        };

        fetchRoutes();
    }, []);

    return (
        <div className="chat-shell">
            <div className="chat-routebar">
                <label htmlFor="assistant-route">
                    SELECT YOUR ROUTE
                </label>

                <select
                    id="assistant-route"
                    value={selectedRoute}
                    onChange={(e) => setSelectedRoute(e.target.value)}
                    disabled={loadingRoutes || routes.length === 0}
                >
                    <option value="">
                        {loadingRoutes
                            ? "Loading your routes..."
                            : routes.length === 0
                                ? "No saved routes available"
                                : "Choose a saved route"}
                    </option>

                    {routes.map((route) => (
                        <option key={route._id} value={route._id}>
                            {route.name || "Unnamed route"}
                        </option>
                    ))}
                </select>
            </div>

            <div className="chat-messages">
                {loadingRoutes && (
                    <div className="chat-msg">
                        <div className="chat-bubble">
                            Loading your saved routes...
                        </div>
                    </div>
                )}

                {error && (
                    <div className="chat-msg error">
                        <div className="chat-bubble">{error}</div>
                    </div>
                )}

                {!loadingRoutes && !error && routes.length === 0 && (
                    <div className="chat-msg">
                        <div className="chat-bubble">
                            You haven't saved any routes yet. Create and save
                            a route first to use the Trip Assistant.
                        </div>
                    </div>
                )}

                {!loadingRoutes && !error && routes.length > 0 && !selectedRoute && (
                    <div className="chat-msg">
                        <div className="chat-bubble">
                            Hey! I'm your RoadWise Trip Assistant.
                            Select one of your saved routes above, and I'll
                            help you discover interesting places along the way.
                        </div>
                    </div>
                )}

                {selectedRoute && (
                    <div className="chat-msg">
                        <div className="chat-bubble">
                            Great! Your route is selected. You can now ask me
                            about places worth visiting along the way.
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
