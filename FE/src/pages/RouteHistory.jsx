
import { useEffect, useState } from "react";
import { apiAll } from "../services/api";
import "../styles/route-history.css";

export default function RouteHistory() {
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [algorithmFilter, setAlgorithmFilter] = useState("all");
  const [minDistance, setMinDistance] = useState("");
  const [maxDistance, setMaxDistance] = useState("");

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

  const filteredRoutes = routes.filter((route) => {
    const matchesSearch = (route.name || "")
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesAlgorithm =
      algorithmFilter === "all" ||
      route.algorithm === algorithmFilter;

    const distance = Number(route.distanceKm || 0);

    const matchesMinDistance =
      minDistance === "" || distance >= Number(minDistance);

    const matchesMaxDistance =
      maxDistance === "" || distance <= Number(maxDistance);

    return (
      matchesSearch &&
      matchesAlgorithm &&
      matchesMinDistance &&
      matchesMaxDistance
    );
  });

  const clearFilters = () => {
    setSearchTerm("");
    setAlgorithmFilter("all");
    setMinDistance("");
    setMaxDistance("");
  };

  return (
    <div style={{ padding: "30px" }}>
      {/* PAGE HEADING */}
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

      {/* LOADING */}
      {loading && <p>Loading your routes...</p>}

      {/* ERROR */}
      {!loading && error && (
        <div>
          <p>{error}</p>
          <button onClick={fetchRoutes}>Try Again</button>
        </div>
      )}

      {/* EMPTY STATE */}
      {!loading && !error && routes.length === 0 && (
        <div style={{ textAlign: "center", padding: "50px 20px" }}>
          <h2>No routes saved yet</h2>
          <p>Your completed and saved journeys will appear here.</p>
        </div>
      )}

      {/* ROUTE HISTORY */}
      {!loading && !error && routes.length > 0 && (
        <>
          {/* SEARCH AND FILTERS */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: "15px",
              marginBottom: "25px",
            }}
          >
            <input
              type="text"
              placeholder="Search routes by name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />

            <select
              value={algorithmFilter}
              onChange={(e) => setAlgorithmFilter(e.target.value)}
            >
              <option value="all">All Algorithms</option>
              <option value="nearest-neighbour">Nearest Neighbour</option>
              <option value="2-opt">2-Opt</option>
            </select>

            <input
              type="number"
              min="0"
              placeholder="Minimum distance (km)"
              value={minDistance}
              onChange={(e) => setMinDistance(e.target.value)}
            />

            <input
              type="number"
              min="0"
              placeholder="Maximum distance (km)"
              value={maxDistance}
              onChange={(e) => setMaxDistance(e.target.value)}
            />
          </div>

          {/* FILTER SUMMARY */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "12px",
              marginBottom: "20px",
            }}
          >
            <p>
              Showing {filteredRoutes.length} of {routes.length} saved routes
            </p>

            <button onClick={clearFilters}>
              Clear Filters
            </button>
          </div>

          {/* ROUTE CARDS */}
          {filteredRoutes.length > 0 && (
            <div style={{ display: "grid", gap: "20px" }}>
              {filteredRoutes.map((route) => (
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
          )}

          {/* NO FILTER RESULTS */}
          {filteredRoutes.length === 0 && (
            <p style={{ textAlign: "center", padding: "30px" }}>
              No routes match your filters. Try changing or clearing them.
            </p>
          )}
        </>
      )}
    </div>
  );
}
