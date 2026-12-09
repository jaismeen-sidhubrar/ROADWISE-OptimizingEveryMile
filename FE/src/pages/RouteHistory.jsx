
import { useEffect, useState } from "react";
import { apiAll } from "../services/api";
import "../styles/route-history.css";

export default function RouteHistory() {
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchRoutes();
  }, []);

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

  return (
    <div style={{ padding: "30px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "15px",
          marginBottom: "30px",
        }}
      >
        <div>
          <h1>Route History</h1>
          <p>Explore all your previously saved journeys.</p>
        </div>

        <button onClick={fetchRoutes}>
          Refresh History
        </button>
      </div>

      {loading && <p>Loading your routes...</p>}

      {!loading && error && (
        <div>
          <p>{error}</p>
          <button onClick={fetchRoutes}>Try Again</button>
        </div>
      )}

      {!loading && !error && routes.length === 0 && (
        <div style={{ textAlign: "center", padding: "50px 20px" }}>
          <h2>No routes saved yet</h2>
          <p>Your completed and saved journeys will appear here.</p>
        </div>
      )}

      {!loading && !error && routes.length > 0 && (
        <>
          <p>
            Showing {routes.length} saved route
            {routes.length !== 1 ? "s" : ""}
          </p>

          <div style={{ display: "grid", gap: "20px" }}>
            {routes.map((route) => (
              <div
                key={route._id}
                style={{
                  padding: "22px",
                  border: "1px solid #ddd",
                  borderRadius: "8px",
                  background: "#fff",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: "12px",
                  }}
                >
                  <h3>{route.name || "Untitled Route"}</h3>

                  <span>
                    {route.createdAt
                      ? new Date(route.createdAt).toLocaleDateString(
                          "en-IN",
                          {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          }
                        )
                      : "Date unavailable"}
                  </span>
                </div>

                <p>
                  <strong>From:</strong>{" "}
                  {route.origin?.name || "Unknown origin"}
                </p>

                <p>
                  <strong>To:</strong>{" "}
                  {route.destination?.name || "Unknown destination"}
                </p>

                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "25px",
                    marginTop: "15px",
                  }}
                >
                  <p>
                    <strong>Distance:</strong>{" "}
                    {Number(route.distanceKm || 0).toFixed(2)} km
                  </p>

                  <p>
                    <strong>Fuel:</strong>{" "}
                    {Number(route.fuelLitres || 0).toFixed(2)} L
                  </p>

                  <p>
                    <strong>Fuel Cost:</strong>{" "}
                    ₹{Number(route.fuelCost || 0).toFixed(2)}
                  </p>
                </div>

                <p>
                  <strong>Algorithm:</strong>{" "}
                  {route.algorithm || "Not specified"}
                </p>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
