
import { useEffect, useState } from "react";
import { apiAll } from "../services/api";
import "../styles/my-vehicle.css";

export default function MyVehicles() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
    </div>
  );
}
