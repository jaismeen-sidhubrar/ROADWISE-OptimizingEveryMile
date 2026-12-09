
import { useEffect, useState } from "react";
import { api, apiAll } from "../services/api";
import "../styles/route-chat.css";

export default function TripAssistant() {
    const [routes, setRoutes] = useState([]);
    const [selectedRoute, setSelectedRoute] = useState("");
    const [loadingRoutes, setLoadingRoutes] = useState(true);
    const [error, setError] = useState("");
    const [messages, setMessages] = useState([]);
    const [inputMessage, setInputMessage] = useState("");
    const [sending, setSending] = useState(false);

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

    const handleSendMessage = async (messageText = inputMessage) => {
        const message = messageText.trim();

        if (!message || !selectedRoute || sending) return;

        setMessages((prev) => [
            ...prev,
            { role: "user", text: message },
        ]);

        setInputMessage("");
        setSending(true);
        setError("");

        try {
            const data = await api("/chatbot/places", {
                method: "POST",
                body: {
                    routeId: selectedRoute,
                    message,
                },
            });

            setMessages((prev) => [
                ...prev,
                {
                    role: "assistant",
                    text: data.reply || "I couldn't find any suggestions.",
                    places: Array.isArray(data.places) ? data.places : [],
                },
            ]);
        } catch (err) {
            setMessages((prev) => [
                ...prev,
                {
                    role: "error",
                    text: err.message || "Something went wrong. Please try again.",
                },
            ]);
        } finally {
            setSending(false);
        }
    };

    const handleClearChat = () => {
        if (sending) return;
        setMessages([]);
        setInputMessage("");
        setError("");
    };

    return (
        <div className="chat-shell">
            <div className="chat-routebar">
                <label htmlFor="assistant-route">
                    SELECT YOUR ROUTE
                </label>

                <select
                    id="assistant-route"
                    value={selectedRoute}
                    onChange={(e) => {
                        setSelectedRoute(e.target.value);
                        setMessages([]);
                        setInputMessage("");
                        setError("");
                    }}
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

                <button
                    type="button"
                    onClick={handleClearChat}
                    disabled={messages.length === 0 || sending}
                    style={{
                        padding: "11px 16px",
                        border: "1px solid var(--border)",
                        background: "var(--white)",
                        cursor: "pointer",
                        fontFamily: "inherit",
                        whiteSpace: "nowrap",
                    }}
                >
                    Clear Chat
                </button>
            </div>

            <div className="chat-messages">
                {loadingRoutes && (
                    <div className="chat-msg">
                        <div className="chat-bubble">Loading your saved routes...</div>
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
                            You haven't saved any routes yet. Create and save a route first.
                        </div>
                    </div>
                )}

                {!loadingRoutes && !error && routes.length > 0 && messages.length === 0 && (
                    <div className="chat-msg">
                        <div className="chat-bubble">
                            Hey! I'm your RoadWise Trip Assistant. Select a route and ask me
                            about interesting places along the way!
                        </div>
                    </div>
                )}


                {messages.map((msg, index) => (
                    <div
                        key={index}
                        className={`chat-msg ${msg.role === "user"
                            ? "user"
                            : msg.role === "error"
                                ? "error"
                                : ""
                            }`}
                    >
                        <div className="chat-bubble">{msg.text}</div>

                        {msg.role === "assistant" && msg.places?.length > 0 && (
                            <div className="place-list">
                                {msg.places.map((place, placeIndex) => (
                                    <div
                                        className="place-card"
                                        key={place.placeId || placeIndex}
                                    >
                                        {place.image ? (
                                            <img
                                                src={place.image}
                                                alt={place.name || "Suggested place"}
                                                className="place-img"
                                            />
                                        ) : (
                                            <div className="place-img placeholder">
                                                📍
                                            </div>
                                        )}

                                        <div className="place-body">
                                            <span className="place-order">
                                                STOP {placeIndex + 1}
                                            </span>

                                            <h4>{place.name || "Unnamed place"}</h4>

                                            {place.type && (
                                                <span className="place-desc">
                                                    {place.type}
                                                </span>
                                            )}

                                            {place.summary && (
                                                <p className="place-summary">
                                                    {place.summary}
                                                </p>
                                            )}

                                            {place.address && (
                                                <p className="place-address">
                                                    {place.address}
                                                </p>
                                            )}

                                            <div className="place-actions">
                                                {place.mapsUrl && (
                                                    <a
                                                        href={place.mapsUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                    >
                                                        View on Google Maps ↗
                                                    </a>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ))}


                {sending && (
                    <div className="chat-msg">
                        <div className="chat-bubble typing">
                            <span></span>
                            <span></span>
                            <span></span>
                        </div>
                    </div>
                )}
            </div>


            {selectedRoute && (
                <div className="chat-chips">
                    <button
                        onClick={() => handleSendMessage("Suggest 5 temples along my route")}
                        disabled={sending}
                    >
                        🛕 Temples
                    </button>

                    <button
                        onClick={() => handleSendMessage("Suggest 5 historical places along my route")}
                        disabled={sending}
                    >
                        🏰 Historical places
                    </button>

                    <button
                        onClick={() => handleSendMessage("Suggest 5 nature places along my route")}
                        disabled={sending}
                    >
                        🌳 Nature spots
                    </button>

                    <button
                        onClick={() => handleSendMessage("Suggest 5 museums along my route")}
                        disabled={sending}
                    >
                        🏛️ Museums
                    </button>

                    <button
                        onClick={() => handleSendMessage("Suggest 3 lakes along my route")}
                        disabled={sending}
                    >
                        🌊 Lakes
                    </button>
                </div>
            )}


            <div className="chat-input">
                <input
                    type="text"
                    placeholder={
                        selectedRoute
                            ? "Ask about places along your route..."
                            : "Select a route first..."
                    }
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") handleSendMessage();
                    }}
                    disabled={!selectedRoute || sending}
                />

                <button
                    onClick={() => handleSendMessage()}
                    disabled={!selectedRoute || sending || !inputMessage.trim()}
                >
                    {sending ? "Sending..." : "Send"}
                </button>
            </div>
        </div>
    );
}
