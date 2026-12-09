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
        <main className="trip-assistant-page">

            <section className="trip-assistant-section">

                <div className="trip-assistant-container">

                    {/* SECTION NUMBER */}

                    <div className="ta-section-top">
                        <span>05</span>
                        <div />
                        <span>TRIP ASSISTANT</span>
                    </div>


                    {/* PAGE HEADING */}

                    <div className="ta-heading">

                        <div>
                            <div className="ta-eyebrow">
                                <span />
                                PLACES ALONG YOUR ROUTE
                            </div>

                            <h1>
                                Trip <span>Assistant</span>
                            </h1>
                        </div>

                        <p>
                            Pick one of your saved routes and ask for
                            famous places to stop at on the way.
                        </p>

                    </div>


                    {/* CHAT APPLICATION */}

                    <div className="chat-shell">

                        {/* ROUTE SELECTOR */}

                        <div className="chat-routebar">

                            <label htmlFor="assistant-route">
                                SAVED ROUTE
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
                                    <option
                                        key={route._id}
                                        value={route._id}
                                    >
                                        {route.name || "Unnamed route"}
                                    </option>
                                ))}
                            </select>

                            <button
                                type="button"
                                className="chat-clear-btn"
                                onClick={handleClearChat}
                                disabled={messages.length === 0 || sending}
                            >
                                Clear Chat
                            </button>

                        </div>


                        {/* CHAT MESSAGES */}

                        <div
                            className="chat-messages"
                            aria-live="polite"
                        >

                            {loadingRoutes && (
                                <div className="chat-msg">
                                    <div className="chat-bubble">
                                        Loading your saved routes...
                                    </div>
                                </div>
                            )}

                            {error && (
                                <div className="chat-msg error">
                                    <div className="chat-bubble">
                                        {error}
                                    </div>
                                </div>
                            )}

                            {!loadingRoutes &&
                                !error &&
                                routes.length === 0 && (
                                    <div className="chat-msg">
                                        <div className="chat-bubble">
                                            You haven't saved any routes yet.
                                            Create and save a route first.
                                        </div>
                                    </div>
                                )}

                            {!loadingRoutes &&
                                !error &&
                                routes.length > 0 &&
                                messages.length === 0 && (
                                    <div className="chat-msg assistant">
                                        <div className="chat-bubble">
                                            Hi! Choose a saved route above,
                                            then ask me something like
                                            <em>
                                                {" "} "suggest 5 famous places on this route".
                                            </em>
                                        </div>
                                    </div>
                                )}


                            {messages.map((msg, index) => (
                                <div
                                    key={index}
                                    className={`chat-msg ${
                                        msg.role === "user"
                                            ? "user"
                                            : msg.role === "error"
                                                ? "error"
                                                : "assistant"
                                    }`}
                                >

                                    <div className="chat-bubble">
                                        {msg.text}
                                    </div>


                                    {/* PLACE RECOMMENDATIONS */}

                                    {msg.role === "assistant" &&
                                        msg.places?.length > 0 && (

                                            <div className="place-list">

                                                {msg.places.map((place, placeIndex) => (

                                                    <article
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

                                                            <h3>
                                                                {place.name || "Unnamed place"}
                                                            </h3>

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
                                                                    <span>⌖</span>
                                                                    {place.address}
                                                                </p>
                                                            )}

                                                            {place.mapsUrl && (
                                                                <div className="place-actions">
                                                                    <a
                                                                        href={place.mapsUrl}
                                                                        target="_blank"
                                                                        rel="noopener noreferrer"
                                                                    >
                                                                        View on Google Maps
                                                                        <span>↗</span>
                                                                    </a>
                                                                </div>
                                                            )}

                                                        </div>

                                                    </article>

                                                ))}

                                            </div>
                                        )}

                                </div>
                            ))}


                            {/* TYPING INDICATOR */}

                            {sending && (
                                <div className="chat-msg assistant">
                                    <div className="chat-bubble typing">
                                        <span />
                                        <span />
                                        <span />
                                    </div>
                                </div>
                            )}

                        </div>


                        {/* QUICK PROMPTS */}

                        {selectedRoute && (
                            <div className="chat-suggestions">

                                <div className="chat-suggestions-label">
                                    TRY ASKING
                                </div>

                                <div className="chat-chips">

                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleSendMessage(
                                                "Suggest 5 temples along my route"
                                            )
                                        }
                                        disabled={sending}
                                    >
                                        🛕 Temples
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleSendMessage(
                                                "Suggest 5 historical places along my route"
                                            )
                                        }
                                        disabled={sending}
                                    >
                                        🏰 Historical places
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleSendMessage(
                                                "Suggest 5 nature places along my route"
                                            )
                                        }
                                        disabled={sending}
                                    >
                                        🌳 Nature spots
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleSendMessage(
                                                "Suggest 5 museums along my route"
                                            )
                                        }
                                        disabled={sending}
                                    >
                                        🏛️ Museums
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleSendMessage(
                                                "Suggest 3 lakes along my route"
                                            )
                                        }
                                        disabled={sending}
                                    >
                                        🌊 Lakes
                                    </button>

                                </div>
                            </div>
                        )}


                        {/* MESSAGE INPUT */}

                        <form
                            className="chat-input"
                            onSubmit={(e) => {
                                e.preventDefault();
                                handleSendMessage();
                            }}
                        >

                            <input
                                type="text"
                                placeholder={
                                    selectedRoute
                                        ? "Ask about places along your route..."
                                        : "Select a route first..."
                                }
                                value={inputMessage}
                                maxLength={300}
                                onChange={(e) =>
                                    setInputMessage(e.target.value)
                                }
                                disabled={!selectedRoute || sending}
                            />

                            <button
                                type="submit"
                                disabled={
                                    !selectedRoute ||
                                    sending ||
                                    !inputMessage.trim()
                                }
                            >
                                {sending ? "Sending..." : "Send"}
                                <span>→</span>
                            </button>

                        </form>

                    </div>

                </div>

            </section>


            {/* FOOTER */}

            <footer className="ta-footer">
                <div className="ta-footer-bottom">
                    <span>© 2026 RoadWise. All rights reserved.</span>
                    <span>ROUTE SMARTER</span>
                </div>
            </footer>

        </main>
    );
}