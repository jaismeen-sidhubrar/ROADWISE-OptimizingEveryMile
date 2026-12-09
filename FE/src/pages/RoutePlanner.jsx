import { useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../services/api";
import "../styles/route_planner.css";

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function distanceBetween(a, b) {
  const rad = (v) => (v * Math.PI) / 180;
  const dLat = rad(b.latitude - a.latitude);
  const dLng = rad(b.longitude - a.longitude);
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

function nearestNeighbour(points) {
    if (!Array.isArray(points) || points.length < 2) {
        return [...(points || [])];
    }

    const remaining = [...points.slice(1)];
    const route = [points[0]];

    while (remaining.length > 0) {
        const current = route[route.length - 1];
        let nearestIndex = 0;
        let nearestDistance = Infinity;

        remaining.forEach((point, index) => {
            const distance = distanceBetween(current, point);

            if (distance < nearestDistance) {
                nearestDistance = distance;
                nearestIndex = index;
            }
        });

        route.push(remaining.splice(nearestIndex, 1)[0]);
    }

    return route;
}

function routeDistance(route) {
  return route.slice(0, -1).reduce((sum, point, i) => sum + distanceBetween(point, route[i + 1]), 0);
}

function reverseSegment(route, start, end) {
  const copy = [...route];
  while (start < end) {
    [copy[start], copy[end]] = [copy[end], copy[start]];
    start++;
    end--;
  }
  return copy;
}

function twoOpt(route) {
    if (!Array.isArray(route) || route.length < 4) {
        return [...(route || [])];
    }

    let bestRoute = [...route];
    let improved = true;
    let iterations = 0;
    const maxIterations = 100;

    while (improved && iterations < maxIterations) {
        improved = false;
        iterations++;

        for (let i = 1; i < bestRoute.length - 2; i++) {
            for (let k = i + 1; k < bestRoute.length - 1; k++) {
                const candidate = [
                    ...bestRoute.slice(0, i),
                    ...bestRoute.slice(i, k + 1).reverse(),
                    ...bestRoute.slice(k + 1),
                ];

                if (routeDistance(candidate) < routeDistance(bestRoute)) {
                    bestRoute = candidate;
                    improved = true;
                }
            }
        }
    }

    return bestRoute;
}

function longestRoute(points) {
    if (!Array.isArray(points) || points.length < 2) {
        return [...(points || [])];
    }

    const remaining = [...points.slice(1)];
    const route = [points[0]];

    while (remaining.length > 0) {
        const current = route[route.length - 1];
        let farthestIndex = 0;
        let farthestDistance = -1;

        remaining.forEach((point, index) => {
            const distance = distanceBetween(current, point);

            if (distance > farthestDistance) {
                farthestDistance = distance;
                farthestIndex = index;
            }
        });

        route.push(remaining.splice(farthestIndex, 1)[0]);
    }

    return route;
}


function buildJourney(route, mileage, fuelPrice, speed) {
  const legs = route.slice(0, -1).map((from, i) => {
    const to = route[i + 1];
    const distance = distanceBetween(from, to);
    const time = distance / speed;
    const fuel = distance / mileage;
    return { from: from.address, to: to.address, distance, time, fuel, cost: fuel * fuelPrice };
  });
  const totalDistance = legs.reduce((sum, leg) => sum + leg.distance, 0);
  const totalFuel = totalDistance / mileage;
  const totalTime = totalDistance / speed;
  return { legs, totalDistance, totalFuel, totalTime, totalCost: totalFuel * fuelPrice };
}

async function geocodeAddress(address) {
    const controller = new AbortController();

    const timeoutId = setTimeout(() => {
        controller.abort();
    }, 10000);

    try {
        const response = await fetch(
            `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(address.trim())}`,
            {
                signal: controller.signal,
                headers: {
                    Accept: "application/json",
                },
            }
        );

        if (!response.ok) {
            throw new Error("Unable to contact the geocoding service.");
        }

        const data = await response.json();

        if (!data?.length) {
            throw new Error(`Location not found: ${address}`);
        }

        return {
            address,
            latitude: Number(data[0].lat),
            longitude: Number(data[0].lon),
        };
    } catch (error) {
        if (error.name === "AbortError") {
            throw new Error("Address search timed out. Please try again.");
        }

        throw error;
    } finally {
        clearTimeout(timeoutId);
    }
}

function formatTime(hours) {
  const minutes = Math.round(hours * 60);
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!h) return `${m} min`;
  return m ? `${h} hr ${m} min` : `${h} hr`;
}

function formatCurrency(value) {
  return `₹${Number(value).toFixed(2)}`;
}

export default function RoutePlanner() {
  const [searchParams] = useSearchParams();
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const [addresses, setAddresses] = useState(["", ""]);
  const [vehicles, setVehicles] = useState([]);
  const [vehicleId, setVehicleId] = useState("");
  const [mileage, setMileage] = useState("");
  const [fuelPrice, setFuelPrice] = useState("");
  const [averageSpeed, setAverageSpeed] = useState("40");
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("Converting addresses into coordinates.");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("error");
  const [vehicleError, setVehicleError] = useState(false);
  const [results, setResults] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [saving, setSaving] = useState(false);
  const editId = searchParams.get("edit");
  const [saveAsNew, setSaveAsNew] = useState(false);

  const selectedVehicle = vehicles.find((vehicle) => String(vehicle.id) === vehicleId);
  const selectedMileage = vehicleId === "other" ? Number(mileage) : Number(selectedVehicle?.mileage || mileage);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const data = await api("/vehicles");
        if (!active) return;
        setVehicles(Array.isArray(data) ? data : []);
        if (editId) {
          const route = await api(`/routes/${encodeURIComponent(editId)}`);
          if (!active) return;
          const stops = Array.isArray(route.originalAddresses) && route.originalAddresses.length >= 2
            ? route.originalAddresses
            : [route.origin?.name, ...(route.waypoints || []).map((stop) => stop.name), route.destination?.name].filter(Boolean);
          if (stops.length >= 2) setAddresses(stops);
          if (route.fuelPrice != null) setFuelPrice(String(route.fuelPrice));
          if (route.averageSpeed != null) setAverageSpeed(String(route.averageSpeed));
          const existingVehicle = (Array.isArray(data) ? data : []).find((v) => String(v.id) === String(route.vehicleId));
          if (existingVehicle) {
            setVehicleId(String(existingVehicle.id));
            setMileage(String(existingVehicle.mileage));
          } else if (!route.vehicleId) {
            setVehicleId("other");
            setMileage(String(route.vehicleMileage || route.fuelEfficiency || ""));
          }
          setMessage(`Editing saved route: ${route.name}. Calculate the route again, then save your changes.`);
          setMessageType("success");
        }
      } catch (error) {
        if (active) setMessage(error.message || "Could not load vehicles.");
      }
    }
    load();
    return () => { active = false; };
  }, [editId]);

  useEffect(() => {
    if (vehicleId === "other") return;
    if (selectedVehicle) setMileage(String(selectedVehicle.mileage));
  }, [vehicleId, selectedVehicle?.mileage]);

  useEffect(() => () => {
    if (mapInstance.current) {
      mapInstance.current.remove();
      mapInstance.current = null;
    }
  }, []);

  useEffect(() => {
    if (!results || !mapRef.current) return;
    if (mapInstance.current) mapInstance.current.remove();
    const map = L.map(mapRef.current).setView([results.options[selectedIndex].route[0].latitude, results.options[selectedIndex].route[0].longitude], 7);
    mapInstance.current = map;
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "&copy; OpenStreetMap contributors" }).addTo(map);
    const route = results.options[selectedIndex].route;
    const points = route.map((point) => [point.latitude, point.longitude]);
    L.polyline(points, { color: "#547b32", weight: 5 }).addTo(map);
    route.forEach((point, index) => {
      L.marker([point.latitude, point.longitude]).addTo(map).bindPopup(`${index + 1}. ${point.address}`);
    });
    map.fitBounds(points, { padding: [30, 30] });
    setTimeout(() => map.invalidateSize(), 100);
    return () => {
      map.remove();
      if (mapInstance.current === map) mapInstance.current = null;
    };
  }, [results, selectedIndex]);

  function updateAddress(index, value) {
    setAddresses((current) => current.map((address, i) => i === index ? value : address));
  }

async function findRoute() {
    setMessage("");

    const stops = addresses.map((address) => address.trim());

    // Validate empty addresses
    if (stops.some((address) => !address)) {
        setMessage("Please fill in every stop address before finding a route.");
        setMessageType("error");
        return;
    }

    // Validate minimum stops
    if (stops.length < 2) {
        setMessage("Please enter at least two addresses.");
        setMessageType("error");
        return;
    }

    // Validate duplicate addresses
    const normalizedStops = stops.map((stop) => stop.toLowerCase());

    if (new Set(normalizedStops).size !== normalizedStops.length) {
        setMessage("Duplicate stop addresses are not allowed. Please remove repeated stops.");
        setMessageType("error");
        return;
    }

    const price = Number(fuelPrice);
    const speed = Number(averageSpeed);

    if (!vehicleId) {
        setVehicleError(true);
        return;
    }

    if (!(price > 0) || !(selectedMileage > 0) || !(speed > 0)) {
        setMessage("Please enter valid trip details.");
        setMessageType("error");
        return;
    }

    setVehicleError(false);
    setLoading(true);
    setResults(null);

    try {
        const locations = [];

        for (let i = 0; i < stops.length; i++) {
            setLoadingMessage(`Finding location ${i + 1} of ${stops.length}...`);
            locations.push(await geocodeAddress(stops[i]));

            if (i < stops.length - 1) {
                await delay(1000);
            }
        }

        setLoadingMessage("Calculating your route options...");

        const nearest = nearestNeighbour(locations);
        const optimized = twoOpt(nearest);
        const longest = longestRoute(locations);

        const options = [
            { algorithm: "Nearest Neighbour", route: nearest, journey: buildJourney(nearest, selectedMileage, price, speed) },
            { algorithm: "2-Opt Heuristic", route: optimized, journey: buildJourney(optimized, selectedMileage, price, speed) },
            { algorithm: "Longest Route", route: longest, journey: buildJourney(longest, selectedMileage, price, speed) },
        ];

        const diff = Math.abs(
            options[0].journey.totalDistance - options[1].journey.totalDistance
        );

        if (!Number.isFinite(Number(fuelPrice)) || Number(fuelPrice) <= 0) {
    setMessage("Please enter a valid fuel price.");
    setMessageType("error");
    return;
}

if (!Number.isFinite(Number(selectedMileage)) || Number(selectedMileage) <= 0) {
    setMessage("Please select a vehicle with valid mileage.");
    setMessageType("error");
    return;
}

        const best = diff < 0.001
            ? (options[0].journey.totalFuel <= options[1].journey.totalFuel ? 0 : 1)
            : (options[0].journey.totalDistance < options[1].journey.totalDistance ? 0 : 1);

        setResults({
            options,
            originalAddresses: stops,
            mileage: selectedMileage,
            fuelPrice: price,
            averageSpeed: speed,
            bestIndex: best,
        });

        setSelectedIndex(best);
        setMessage("Route options calculated successfully.");
        setMessageType("success");

    } catch (error) {
        setMessage(error.message || "Unable to find one or more addresses.");
        setMessageType("error");

    } finally {
        setLoading(false);
    }
}

  async function saveSelectedRoute(option) {
    if (!results || !option) return;
    setSaving(true);
    const journey = option.journey;
    const stops = option.route.map((stop) => ({ name: stop.address, lat: stop.latitude, lng: stop.longitude }));
    const payload = {
      name: `${stops[0].name} → ${stops[stops.length - 1].name}`,
      algorithm:
    option.algorithm === "2-Opt Heuristic"
        ? "2-opt"
        : option.algorithm === "Longest Route"
            ? "nearest-neighbour"
            : "nearest-neighbour",
      algorithmName: option.algorithm,
      origin: stops[0], destination: stops[stops.length - 1], waypoints: stops.slice(1, -1),
      vehicleMileage: results.mileage,
      vehicleId: vehicleId === "other" ? null : vehicleId,
      vehicleName: vehicleId === "other" ? "Other Vehicle" : (selectedVehicle?.name || "Unknown Vehicle"),
      originalAddresses: results.originalAddresses, optimizedRoute: option.route, legs: journey.legs,
      totalDistance: journey.totalDistance, totalTime: journey.totalTime, totalFuel: journey.totalFuel,
      totalCost: journey.totalCost, fuelPrice: String(results.fuelPrice), fuelEfficiency: String(results.mileage),
      averageSpeed: String(results.averageSpeed),
      longestRoute: results.options[2].route,
      longestRouteTotalDistance: results.options[2].journey.totalDistance,
      longestRouteTotalTime: results.options[2].journey.totalTime,
      longestRouteTotalFuel: results.options[2].journey.totalFuel,
      longestRouteTotalCost: results.options[2].journey.totalCost,
    };
    try {
      if (editId && !saveAsNew) {
        await api(`/routes/${encodeURIComponent(editId)}`, { method: "PUT", body: payload });
      } else {
        await api("/routes", { method: "POST", body: payload });
        if (vehicleId === "other") {
          await api("/other-vehicles", { method: "POST", body: { mileage: results.mileage, totalDistance: journey.totalDistance, totalFuel: journey.totalFuel, totalCost: journey.totalCost } });
        } else if (vehicleId) {
          await api(`/vehicles/${vehicleId}/stats`, { method: "PATCH", body: { distance: journey.totalDistance, fuel: journey.totalFuel, cost: journey.totalCost } });
        }
      }
      setMessage(editId && !saveAsNew ? "Route updated successfully." : "Your travel has been saved successfully!");
      setMessageType("success");
    }
    catch (error) {
    setMessage(error.message || "Unable to save the route. Please try again.");
    setMessageType("error");
} finally {
    setSaving(false);
}
  }

  const bestOption = useMemo(() => results?.options[results.bestIndex], [results]);

  return (
    <main>
      <section className="hero" id="route">
        <div className="hero-container">
          <div className="hero-content reveal show" style={{ maxWidth: 850 }}>
            <div className="eyebrow"><span className="eyebrow-dot" /> SMART ROUTE PLANNER</div>
            <h1>Find your<br /><span>best route.</span></h1>
            <p className="hero-description">Add your destinations and RoadWise will compare efficient route options and show you the journey that best fits your trip.</p>
          </div>
          <div className="hero-image-area reveal show"><div className="image-placeholder"><img src="/Assets/Images/Road.png" alt="RoadWise Route Optimization" className="hero-main-image" /></div></div>
        </div>
      </section>

      <section className="about-section" id="route-input">
        <div className="section-container">
          <div className="section-top"><div className="section-number">01 / YOUR JOURNEY</div><div className="section-line" /><div className="section-small-text">Add your stops</div></div>
          <div className="about-main">
            <div className="about-description">
              <p className="about-large">Where are you going?</p>
              <p>Enter at least two addresses. The first address will be treated as your starting point.</p>
              {message && <p className={`page-message ${messageType}`} role="status">{message}</p>}
              {editId && <p className="page-message success">Editing saved route. Change your stops or trip details, then calculate and save.</p>}
              <div id="addressContainer">
                {addresses.map((address, index) => (
                  <div className="form-group" key={index}>
                    <label>{index === 0 ? "STARTING ADDRESS" : `DESTINATION ${String(index + 1).padStart(2, "0")}`}</label>
                    <input className="address-input" value={address} onChange={(event) => updateAddress(index, event.target.value)} placeholder={index === 0 ? "Enter starting address" : "Enter destination address"} required />
                    {addresses.length > 2 && index > 1 && <button type="button" className="outline-btn" onClick={() => setAddresses((current) => current.filter((_, i) => i !== index))}>Remove</button>}
                  </div>
                ))}
              </div>
              <button type="button" className="outline-btn" style={{ marginTop: 20 }} onClick={() => setAddresses((current) => [...current, ""])}>+ Add Address</button>
            </div>
            <div className="about-description">
              <p className="about-large">Trip details</p>
              <p>These values are used to estimate your fuel consumption and journey time.</p>
              <div className="form-group"><label htmlFor="fuelPrice">FUEL PRICE / LITRE</label><input id="fuelPrice" type="number" min="0.01" step="0.01" placeholder="Example: 95" value={fuelPrice} onChange={(event) => setFuelPrice(event.target.value)} required /></div>
              <div className="form-group"><label htmlFor="vehicleSelect">VEHICLE</label><select id="vehicleSelect" className="vehicle-select" value={vehicleId} onChange={(event) => { setVehicleId(event.target.value); setVehicleError(false); }}><option value="">Select your vehicle</option>{vehicles.map((vehicle) => <option key={vehicle.id} value={vehicle.id}>{vehicle.name} — {vehicle.mileage} km/L</option>)}<option value="other">Other</option></select></div>
              {vehicleError && <p className="vehicle-error">Please select a vehicle.</p>}
              {vehicleId === "other" && <div className="form-group" id="otherMileageGroup"><label htmlFor="fuelEfficiency">VEHICLE MILEAGE</label><div className="mileage-input-wrapper"><input id="fuelEfficiency" type="number" min="0.1" step="0.1" placeholder="Enter mileage" value={mileage} onChange={(event) => setMileage(event.target.value)} /><span>km/L</span></div></div>}
              <div className="form-group"><label htmlFor="averageSpeed">AVERAGE SPEED (KM/H)</label><input id="averageSpeed" type="number" min="1" step="1" value={averageSpeed} onChange={(event) => setAverageSpeed(event.target.value)} required /></div>
              <button type="button" className="modal-submit" onClick={findRoute} disabled={loading}>{loading ? "Finding route..." : "Find Optimized Route"} <span>→</span></button>
            </div>
          </div>
        </div>
      </section>

      {loading && <section className="about-section"><div className="section-container"><div className="about-description"><p className="about-large">Finding your route...</p><p>{loadingMessage}</p></div></div></section>}

      {results && <>
        <section className="about-section" id="mapSection"><div className="section-container"><div className="section-top"><div className="section-number">02 / ROUTE MAP</div><div className="section-line" /><div className="section-small-text">Visual Overview</div></div><div className="about-main"><div className="about-title"><h2>Your<br /><span>map.</span></h2></div><div className="about-description"><div id="routeMap" ref={mapRef} style={{ height: 420, width: "100%", marginTop: 20, borderRadius: 16, overflow: "hidden", border: "1px solid var(--border)", boxShadow: "0 12px 34px rgba(15, 23, 42, 0.10)" }} /></div></div></div></section>
        <section className="about-section" id="routeOptionsSection"><div className="section-container"><div className="section-top"><div className="section-number">03 / ROUTE OPTIONS</div><div className="section-line" /><div className="section-small-text">Choose your journey</div></div><div className="route-options-heading"><div><div className="eyebrow"><span className="eyebrow-dot" /> ROADWISE RECOMMENDATION</div><h2>Your best<br /><span>route options.</span></h2></div><p>We compare the calculated routes using distance and fuel consumption so you can choose confidently.</p></div>
          <div className="route-options-grid">
            {results.options.map((option, index) => <article className={`route-option-card ${index === results.bestIndex ? "recommended" : ""} ${selectedIndex === index ? "selected" : ""}`} key={option.algorithm}>
              <div className="route-option-content"><div className="route-option-title"><h3>{option.algorithm}</h3>{index === results.bestIndex && <span className="route-recommended-badge">Recommended</span>}</div><p>{option.route.map((stop) => stop.address).join(" → ")}</p><div className="route-option-stats"><span><strong>{option.journey.totalDistance.toFixed(2)} km</strong> Distance</span><span><strong>{formatTime(option.journey.totalTime)}</strong> Time</span><span><strong>{option.journey.totalFuel.toFixed(2)} L</strong> Fuel</span><span><strong>{formatCurrency(option.journey.totalCost)}</strong> Cost</span></div><button type="button" className="outline-btn" onClick={() => setSelectedIndex(index)}>{selectedIndex === index ? "Selected route" : "View this route"}</button><button type="button" className="primary-btn route-save-btn" onClick={() => saveSelectedRoute(option)} disabled={saving}>{saving ? "Saving..." : "Save This Route"}</button></div>
            </article>)}
          </div>
        </div></section>
        <section className="about-section" id="resultSection"><div className="section-container"><div className="section-top"><div className="section-number">04 / OPTIMIZED JOURNEY</div><div className="section-line" /><div className="section-small-text">Route Result</div></div><div className="about-main"><div className="about-title"><h2>Your<br /><span>route.</span></h2></div><div className="about-description"><p className="about-large">Recommended stop sequence</p><div id="routeOrder">{bestOption.route.map((location, index) => <div key={`${location.address}-${index}`} style={{ padding: "15px 0", borderBottom: "1px solid var(--border)", display: "flex", gap: 15 }}><strong style={{ fontFamily: "var(--heading)", color: "var(--green-dark)" }}>{String(index + 1).padStart(2, "0")}</strong><span>{location.address}</span></div>)}</div></div></div>
          <div className="about-stats" style={{ marginTop: 70 }}><div className="about-stat"><strong>{bestOption.journey.totalDistance.toFixed(2)} km</strong><span>Total<br />Distance</span></div><div className="about-stat"><strong>{formatTime(bestOption.journey.totalTime)}</strong><span>Estimated<br />Time</span></div><div className="about-stat"><strong>{bestOption.journey.totalFuel.toFixed(2)} L</strong><span>Fuel<br />Required</span></div><div className="about-stat"><strong>{formatCurrency(bestOption.journey.totalCost)}</strong><span>Estimated<br />Cost</span></div></div>
          <div className="about-main" style={{ marginTop: 70 }}><div className="about-title"><h2>Journey<br /><span>details.</span></h2></div><div className="about-description" id="legDetails">{bestOption.journey.legs.map((leg, index) => <div key={index} style={{ padding: "20px 0", borderBottom: "1px solid var(--border)" }}><div style={{ fontFamily: "var(--heading)", fontWeight: 700, marginBottom: 10 }}>{index + 1}. {leg.from} → {leg.to}</div><div style={{ color: "#777870", fontSize: 11, lineHeight: 1.8 }}>Distance: {leg.distance.toFixed(2)} km<br />Estimated Time: {formatTime(leg.time)}<br />Fuel: {leg.fuel.toFixed(2)} L<br />Estimated Cost: {formatCurrency(leg.cost)}</div></div>)}</div></div>
          {editId && <label style={{ display: "block", textAlign: "center", marginTop: 20 }}><input type="checkbox" checked={saveAsNew} onChange={(event) => setSaveAsNew(event.target.checked)} /> Save as a new route (keep the original)</label>}
          <div style={{ marginTop: 40, display: "flex", justifyContent: "center", gap: 16 }}><button type="button" className="primary-btn" onClick={() => saveSelectedRoute(bestOption)} disabled={saving}>{saving ? "Saving..." : editId && !saveAsNew ? "Update Saved Travel" : "Save This Travel"} <span>✓</span></button><button type="button" className="outline-btn" onClick={() => { setResults(null); setMessage(""); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Plan another route</button></div>
        </div></section>
      </>}
      <footer className="footer"><div className="footer-container"><div className="footer-main"><Link to="/" className="logo footer-logo"><div className="logo-mark">R</div><div className="logo-text">ROAD<span>WISE</span></div></Link><p>Vehicle route and fuel cost optimization designed to help every journey make more sense.</p></div><div className="footer-column"><span>PRODUCT</span><Link to="/route-planner">Find Route</Link><Link to="/route-history">Route History</Link><Link to="/dashboard">Dashboard</Link></div><div className="footer-column"><span>ACCOUNT</span><Link to="/profile">Profile</Link><Link to="/route-history">My Routes</Link></div><div className="footer-column"><span>ROADWISE</span><Link to="/">Landing Page</Link><Link to="/route-planner">Find Route</Link></div></div><div className="footer-bottom"><span>© 2026 RoadWise. All rights reserved.</span><span>Built to optimize every mile.</span></div></footer>
    </main>
  );
}

/* HAVERSINE DISTANCE */
function calculateDistance(pointA, pointB) {
  const earthRadius = 6371;
  const lat1 = (pointA.latitude * Math.PI) / 180;
  const lat2 = (pointB.latitude * Math.PI) / 180;
  const deltaLat = ((pointB.latitude - pointA.latitude) * Math.PI) / 180;
  const deltaLon = ((pointB.longitude - pointA.longitude) * Math.PI) / 180;
  const a =
    Math.sin(deltaLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadius * c;
}

/* GEOCODING */
async function geocodeAddress(address) {
  const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(address)}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Unable to contact geocoding service.");
  }
  const data = await response.json();
  if (!data || data.length === 0) {
    throw new Error(`Location not found: ${address}`);
  }
  return {
    address: address,
    latitude: Number(data[0].lat),
    longitude: Number(data[0].lon),
  };
}

/* NEAREST NEIGHBOUR */
function nearestNeighbour(locations) {
  const unvisited = [...locations];
  const route = [];
  let current = unvisited.shift();
  route.push(current);

  while (unvisited.length > 0) {
    let nearestIndex = 0;
    let nearestDistance = calculateDistance(current, unvisited[0]);

    for (let i = 1; i < unvisited.length; i++) {
      const distance = calculateDistance(current, unvisited[i]);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestIndex = i;
      }
    }

    current = unvisited.splice(nearestIndex, 1)[0];
    route.push(current);
  }

  return route;
}

/* 2-OPT HEURISTIC */
function calculateTotalRouteDistance(route) {
  let totalDistance = 0;
  for (let i = 0; i < route.length - 1; i++) {
    totalDistance += calculateDistance(route[i], route[i + 1]);
  }
  return totalDistance;
}

function reverseRouteSegment(route, start, end) {
  const newRoute = [...route];
  while (start < end) {
    const temp = newRoute[start];
    newRoute[start] = newRoute[end];
    newRoute[end] = temp;
    start++;
    end--;
  }
  return newRoute;
}

function twoOpt(route) {
  let bestRoute = [...route];
  let improved = true;

  while (improved) {
    improved = false;
    const currentDistance = calculateTotalRouteDistance(bestRoute);

    for (let i = 1; i < bestRoute.length - 1; i++) {
      for (let j = i + 1; j < bestRoute.length; j++) {
        const candidateRoute = reverseRouteSegment(bestRoute, i, j);
        const candidateDistance = calculateTotalRouteDistance(candidateRoute);

        if (candidateDistance < currentDistance) {
          bestRoute = candidateRoute;
          improved = true;
          break;
        }
      }
      if (improved) break;
    }
  }

  return bestRoute;
}

/* LONGEST ROUTE */
function calculateLongestRoute(route) {
  let longestRoute = [...route];
  let improved = true;

  while (improved) {
    improved = false;
    const currentDistance = calculateTotalRouteDistance(longestRoute);

    for (let i = 1; i < longestRoute.length - 1; i++) {
      for (let j = i + 1; j < longestRoute.length; j++) {
        const candidateRoute = reverseRouteSegment(longestRoute, i, j);
        const candidateDistance = calculateTotalRouteDistance(candidateRoute);

        if (candidateDistance > currentDistance) {
          longestRoute = candidateRoute;
          improved = true;
          break;
        }
      }
      if (improved) break;
    }
  }

  return longestRoute;
}

/* BUILD ROUTE DETAILS */
function buildRouteDetails(route, fuelEfficiency, fuelPrice, averageSpeed) {
  const legs = [];
  let totalDistance = 0;

  for (let i = 0; i < route.length - 1; i++) {
    const from = route[i];
    const to = route[i + 1];
    const distance = calculateDistance(from, to);
    const time = distance / averageSpeed;
    const fuel = distance / fuelEfficiency;
    const cost = fuel * fuelPrice;

    totalDistance += distance;
    legs.push({ from: from.address, to: to.address, distance, time, fuel, cost });
  }

  const totalFuel = totalDistance / fuelEfficiency;
  const totalCost = totalFuel * fuelPrice;
  const totalTime = totalDistance / averageSpeed;

  return { legs, totalDistance, totalFuel, totalCost, totalTime };
}

function formatTime(hours) {
  const totalMinutes = Math.round(hours * 60);
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  if (h === 0) return `${m} min`;
  if (m === 0) return `${h} hr`;
  return `${h} hr ${m} min`;
}

function formatCurrency(value) {
  return `₹${value.toFixed(2)}`;
}

/* Which options to show, and which one is recommended.
   Distance is the primary criterion, fuel is the tie-breaker. */
function buildOptionCards(nearestRoute, nearestJourney, twoOptRoute, twoOptJourney) {
  const distanceDifference = Math.abs(
    nearestJourney.totalDistance - twoOptJourney.totalDistance
  );
  const sameDistance = distanceDifference < 0.001;

  const nearest = { algorithmName: "Nearest Neighbour", route: nearestRoute, journey: nearestJourney };
  const twoOptOption = { algorithmName: "2-Opt Heuristic", route: twoOptRoute, journey: twoOptJourney };

  if (sameDistance) {
    const best = nearestJourney.totalFuel <= twoOptJourney.totalFuel ? nearest : twoOptOption;
    return [{ ...best, optionNumber: 1, isRecommended: true }];
  }

  const nearestIsBest = nearestJourney.totalDistance < twoOptJourney.totalDistance;
  return [
    { ...nearest, optionNumber: 1, isRecommended: nearestIsBest },
    { ...twoOptOption, optionNumber: 2, isRecommended: !nearestIsBest },
  ];
}

/* =========================================================
   ROUTE OPTION CARD (own map + petrol pumps)
========================================================= */

function RouteOptionCard({ card, onSave, saving }) {
  const { optionNumber, route, journey, isRecommended, algorithmName } = card;
  const mapRef = useRef(null);
  const [pumpMessage, setPumpMessage] = useState({
    text: "Petrol pumps will appear here.",
    loading: true,
  });
  const [pumps, setPumps] = useState([]);

  useEffect(() => {
    if (!mapRef.current) return;
    let cancelled = false;

    const map = L.map(mapRef.current);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap contributors",
    }).addTo(map);

    const latLngs = route.map((location) => [location.latitude, location.longitude]);

    route.forEach((location, index) => {
      L.marker([location.latitude, location.longitude])
        .addTo(map)
        .bindPopup(`<strong>${index + 1}. ${escapeHtml(location.address)}</strong>`);
    });

    L.polyline(latLngs, { color: "#2f6b3f", weight: 3, opacity: 0.8 }).addTo(map);
    map.fitBounds(latLngs, { padding: [30, 30] });
    const resizeTimer = setTimeout(() => map.invalidateSize(), 100);

    /* ---------- Petrol pumps (recommended route only) ---------- */
    async function loadPetrolPumps() {
      if (route.length < 2) return;

      setPumpMessage({ text: "Preparing to search for nearby petrol pumps...", loading: false });

      const latitudes = route.map((p) => p.latitude);
      const longitudes = route.map((p) => p.longitude);
      const south = Math.min(...latitudes) - 0.02;
      const west = Math.min(...longitudes) - 0.02;
      const north = Math.max(...latitudes) + 0.02;
      const east = Math.max(...longitudes) + 0.02;

      const query = `
        [out:json][timeout:60];
        nwr["amenity"="fuel"](${south},${west},${north},${east});
        out center tags;
      `;

      try {
        const response = await fetch("https://overpass.private.coffee/api/interpreter", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: "data=" + encodeURIComponent(query),
        });

        if (!response.ok) {
          throw new Error("Petrol pump API returned status " + response.status);
        }

        const data = await response.json();
        if (cancelled) return;

        const found = data.elements
          .map((element) => {
            const latitude = element.lat ?? element.center?.lat;
            const longitude = element.lon ?? element.center?.lon;
            if (latitude == null || longitude == null) return null;
            return {
              id: element.type + "-" + element.id,
              latitude: Number(latitude),
              longitude: Number(longitude),
              name: element.tags?.name || element.tags?.brand || "Petrol Pump",
              tags: element.tags || {},
            };
          })
          .filter(Boolean);

        // Estimate each petrol pump's distance from the route.
        function getRoutePosition(point) {
          let closestDistance = Infinity;
          let closestProgress = 0;

          for (let i = 0; i < route.length - 1; i++) {
            const start = route[i];
            const end = route[i + 1];
            const averageLatitude = (start.latitude + end.latitude + point.latitude) / 3;
            const longitudeScale = 111320 * Math.cos((averageLatitude * Math.PI) / 180);

            const x1 = start.longitude * longitudeScale;
            const y1 = start.latitude * 111320;
            const x2 = end.longitude * longitudeScale;
            const y2 = end.latitude * 111320;
            const px = point.longitude * longitudeScale;
            const py = point.latitude * 111320;

            const dx = x2 - x1;
            const dy = y2 - y1;
            const lengthSquared = dx * dx + dy * dy;
            const t =
              lengthSquared === 0
                ? 0
                : Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lengthSquared));

            const distance = Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
            if (distance < closestDistance) {
              closestDistance = distance;
              closestProgress = i + t;
            }
          }

          return { distance: closestDistance, progress: closestProgress };
        }

        const nearbyPumps = found
          .map((pump) => ({ ...pump, ...getRoutePosition(pump) }))
          .filter((pump) => pump.distance <= 3000)
          .sort((a, b) => a.progress - b.progress);

        // Keep the list manageable.
        const uniquePumps = [...new Map(nearbyPumps.map((p) => [p.id, p])).values()].slice(0, 20);

        if (uniquePumps.length === 0) {
          setPumps([]);
          setPumpMessage({ text: "No petrol pumps found near this route.", loading: false });
          return;
        }

        uniquePumps.forEach((pump, index) => {
          const number = index + 1;
          const icon = L.divIcon({
            className: "fuel-pump-marker",
            html: `
              <div class="fuel-pump-marker-inner">
                <span>⛽</span>
                <b>${number}</b>
              </div>
            `,
            iconSize: [38, 34],
            iconAnchor: [19, 17],
          });
          L.marker([pump.latitude, pump.longitude], { icon })
            .addTo(map)
            .bindPopup(escapeHtml(pump.name) + " — Petrol Pump " + number);
        });

        setPumps(uniquePumps);
        setPumpMessage({
          text: `Found ${uniquePumps.length} petrol pumps near the route.`,
          loading: false,
        });
      } catch (error) {
        if (cancelled) return;
        console.error("Petrol pump lookup failed:", error);
        setPumpMessage({
          text: "Could not load petrol pumps right now. Please try again later.",
          loading: false,
        });
      }
    }

    if (isRecommended) loadPetrolPumps();

    return () => {
      cancelled = true;
      clearTimeout(resizeTimer);
      map.remove();
    };
  }, [route, isRecommended]);

  return (
    <article className={`route-option-card${isRecommended ? " recommended" : ""}`}>
      {isRecommended && (
        <div className="recommended-badge">
          <span>✦</span>
          Recommended
        </div>
      )}

      <div className="route-card-top">
        <div className="route-card-number">{String(optionNumber).padStart(2, "0")}</div>
        <div>
          <div className="route-card-label">
            {isRecommended ? "BEST MATCH FOR THIS JOURNEY" : "ALTERNATIVE ROUTE"}
          </div>
          <h3>{isRecommended ? "A smarter choice." : "Another way to go."}</h3>
        </div>
      </div>

      <div className="route-card-stats">
        <div className="route-card-stat">
          <span>Distance</span>
          <strong>{journey.totalDistance.toFixed(2)} <small>km</small></strong>
        </div>
        <div className="route-card-stat">
          <span>Fuel</span>
          <strong>{journey.totalFuel.toFixed(2)} <small>L</small></strong>
        </div>
        <div className="route-card-stat">
          <span>Est. time</span>
          <strong>{formatTime(journey.totalTime)}</strong>
        </div>
        <div className="route-card-stat">
          <span>Est. cost</span>
          <strong>{formatCurrency(journey.totalCost)}</strong>
        </div>
      </div>

      <div className="route-stop-list">
        {route.map((location, index) => (
          <div className="route-stop" key={`${location.address}-${index}`}>
            <span className="route-stop-number">{String(index + 1).padStart(2, "0")}</span>
            <span className="route-stop-address">{location.address}</span>
          </div>
        ))}
      </div>

      <div className="route-option-map" ref={mapRef} />

      {isRecommended}

      <button
        className="route-save-btn"
        type="button"
        disabled={saving}
        onClick={() => onSave(card)}
      >
        Use This Route
        <span>→</span>
      </button>
    </article>
  );
}

/* =========================================================
   PAGE
========================================================= */

export default function RoutePlanner() {
  const [searchParams] = useSearchParams();
  const mainRef = useRef(null);
  const messageRef = useRef(null);
  const optionsSectionRef = useRef(null);

  const [addresses, setAddresses] = useState(["", ""]);
  const [vehicles, setVehicles] = useState([]);
  const [vehicleId, setVehicleId] = useState("");
  const [mileage, setMileage] = useState("");
  const [fuelPrice, setFuelPrice] = useState("");
  const [averageSpeed, setAverageSpeed] = useState("40");
  const [vehicleError, setVehicleError] = useState(false);

  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("Converting addresses into coordinates.");
  const [message, setMessage] = useState(null); // { text, type, id }
  const [saving, setSaving] = useState(false);

  const [cards, setCards] = useState(null);
  const [longest, setLongest] = useState(null);
  const [runId, setRunId] = useState(0);

  const [editingRouteId, setEditingRouteId] = useState(searchParams.get("edit"));
  const [editRouteName, setEditRouteName] = useState(null);
  const [saveAsNew, setSaveAsNew] = useState(false);

  function showMessage(text, type = "error") {
    setMessage({ text, type, id: Date.now() });
  }

  function hideMessage() {
    setMessage(null);
  }

  // Scroll the message into view whenever a new one is shown.
  useEffect(() => {
    if (message && messageRef.current) {
      messageRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [message]);

  // Scroll to the route options after each calculation.
  useEffect(() => {
    if (runId > 0 && optionsSectionRef.current) {
      optionsSectionRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [runId]);

  /* ---------- Reveal animation ---------- */
  useEffect(() => {
    if (!mainRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("show");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    mainRef.current.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  /* ---------- Load vehicles, then the route being edited (if any) ---------- */
  useEffect(() => {
    let active = true;

    async function load() {
      let loaded = [];
      try {
        const data = await api("/vehicles");
        loaded = Array.isArray(data) ? data : [];
        if (!active) return;
        setVehicles(loaded);
      } catch (error) {
        if (active) showMessage(error.message || "Could not load vehicles.", "error");
        return;
      }

      const editId = searchParams.get("edit");
      if (!editId) return;

      let route;
      try {
        route = await api(`/routes/${encodeURIComponent(editId)}`);
      } catch (error) {
        if (!active) return;
        setEditingRouteId(null);
        showMessage(`Could not open that route for editing. ${error.message}`, "error");
        return;
      }
      if (!active) return;

      /* Stops, in the order they were originally typed */
      const stops =
        Array.isArray(route.originalAddresses) && route.originalAddresses.length >= 2
          ? route.originalAddresses
          : [
              route.origin?.name,
              ...(route.waypoints || []).map((stop) => stop.name),
              route.destination?.name,
            ].filter(Boolean);
      setAddresses(stops.length >= 2 ? stops : ["", ""]);

      /* Trip details */
      if (route.fuelPrice) setFuelPrice(String(route.fuelPrice));
      if (route.averageSpeed) setAverageSpeed(String(route.averageSpeed));

      /* Vehicle */
      const savedVehicle =
        route.vehicleId && loaded.find((v) => String(v.id) === String(route.vehicleId));
      if (savedVehicle) {
        setVehicleId(String(savedVehicle.id));
        setMileage(String(savedVehicle.mileage));
      } else if (!route.vehicleId) {
        // The route used "Other" with a mileage typed in by hand.
        setVehicleId("other");
        setMileage(String(route.vehicleMileage || route.fuelEfficiency || ""));
      } else {
        // The vehicle used before has been deleted: ask the user to pick one.
        setVehicleError(true);
      }

      setEditRouteName(route.name);
    }

    load();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep the edit banner on screen when it first appears.
  const bannerRef = useRef(null);
  useEffect(() => {
    if (editRouteName && bannerRef.current) {
      bannerRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [editRouteName]);

  /* ---------- Form handlers ---------- */

  function updateAddress(index, value) {
    setAddresses((current) => current.map((a, i) => (i === index ? value : a)));
  }

  function addAddress() {
    setAddresses((current) => [...current, ""]);
  }

  function handleVehicleChange(event) {
    const selectedValue = event.target.value;
    setVehicleError(false);
    setVehicleId(selectedValue);

    if (selectedValue === "other" || !selectedValue) {
      setMileage("");
      return;
    }

    const selectedVehicle = vehicles.find((v) => String(v.id) === selectedValue);
    if (selectedVehicle) setMileage(String(selectedVehicle.mileage));
  }

  function getAddresses() {
    return addresses.map((a) => a.trim()).filter((a) => a.length > 0);
  }

  /* ---------- Vehicle statistics ---------- */
  async function updateVehicleStatistics(journey) {
    if (!vehicleId) return;

    if (vehicleId === "other") {
      await api("/other-vehicles", {
        method: "POST",
        body: {
          mileage: Number(mileage),
          totalDistance: Number(journey.totalDistance) || 0,
          totalFuel: Number(journey.totalFuel) || 0,
          totalCost: Number(journey.totalCost) || 0,
        },
      });
      return;
    }

    await api(`/vehicles/${vehicleId}/stats`, {
      method: "PATCH",
      body: {
        distance: Number(journey.totalDistance) || 0,
        fuel: Number(journey.totalFuel) || 0,
        cost: Number(journey.totalCost) || 0,
      },
    });

    const refreshed = await api("/vehicles");
    setVehicles(Array.isArray(refreshed) ? refreshed : []);
  }

  /* ---------- Find route ---------- */
  async function findRoute() {
    hideMessage();

    const stops = getAddresses();
    const price = Number(fuelPrice);
    const fuelEfficiency = Number(mileage);
    const speed = Number(averageSpeed);

    if (stops.length < 2) {
      showMessage("Please enter at least two addresses.", "error");
      return;
    }

    if (!vehicleId) {
      setVehicleError(true);
      return;
    }

    if (price <= 0 || fuelEfficiency <= 0 || speed <= 0) {
      showMessage("Please enter valid trip details.", "error");
      return;
    }

    setLoading(true);
    setLoadingMessage("Converting addresses into coordinates...");

    try {
      /* GEOCODE ALL ADDRESSES */
      const locations = [];
      for (let i = 0; i < stops.length; i++) {
        setLoadingMessage(`Finding location ${i + 1} of ${stops.length}...`);
        locations.push(await geocodeAddress(stops[i]));

        if (i < stops.length - 1) {
          await new Promise((resolve) => setTimeout(resolve, 1000));
        }
      }

      /* OPTION 1 — NEAREST NEIGHBOUR */
      setLoadingMessage("Calculating your route...");
      const nearestRoute = nearestNeighbour(locations);
      const nearestJourney = buildRouteDetails(nearestRoute, fuelEfficiency, price, speed);

      /* OPTION 2 — 2-OPT */
      setLoadingMessage("Comparing route options...");
      const twoOptRoute = twoOpt(nearestRoute);
      const twoOptJourney = buildRouteDetails(twoOptRoute, fuelEfficiency, price, speed);

      /* LONGEST ROUTE (saved alongside, never displayed) */
      const longestRoute = calculateLongestRoute(locations);
      const longestRouteJourney = buildRouteDetails(longestRoute, fuelEfficiency, price, speed);

      setCards(buildOptionCards(nearestRoute, nearestJourney, twoOptRoute, twoOptJourney));
      setLongest({ route: longestRoute, journey: longestRouteJourney });
      setRunId((id) => id + 1);
    } catch (error) {
      console.error(error);
      showMessage(error.message || "Something went wrong while finding the route.", "error");
    } finally {
      setLoading(false);
    }
  }

  /* ---------- Save selected route ---------- */
  async function saveSelectedRoute(card) {
    const { algorithmName, route, journey } = card;

    if (route.length < 2) {
      showMessage("A route needs at least two stops.", "error");
      return;
    }

    // The server wants origin / destination / waypoints as { name, lat, lng }.
    const stops = route.map((stop) => ({
      name: stop.address,
      lat: stop.latitude,
      lng: stop.longitude,
    }));

    const selectedVehicle = vehicles.find((v) => String(v.id) === vehicleId);

    const savedRoute = {
      name: `${stops[0].name} → ${stops[stops.length - 1].name}`,
      algorithm: algorithmName === "2-Opt Heuristic" ? "2-opt" : "nearest-neighbour",
      algorithmName: algorithmName,
      origin: stops[0],
      destination: stops[stops.length - 1],
      waypoints: stops.slice(1, -1),
      vehicleMileage: Number(mileage),
      vehicleId: vehicleId === "other" ? null : vehicleId,
      vehicleName:
        vehicleId === "other" ? "Other Vehicle" : selectedVehicle ? selectedVehicle.name : "Unknown Vehicle",
      originalAddresses: getAddresses(),
      optimizedRoute: route,
      legs: journey.legs,
      totalDistance: journey.totalDistance,
      totalTime: journey.totalTime,
      totalFuel: journey.totalFuel,
      totalCost: journey.totalCost,
      fuelPrice: fuelPrice,
      fuelEfficiency: mileage,
      averageSpeed: averageSpeed,
      longestRoute: longest.route,
      longestRouteTotalDistance: longest.journey.totalDistance,
      longestRouteTotalTime: longest.journey.totalTime,
      longestRouteTotalFuel: longest.journey.totalFuel,
      longestRouteTotalCost: longest.journey.totalCost,
    };

    // When editing, the checkbox in the banner decides: replace the original, or save a copy.
    const replacingOriginal = Boolean(editingRouteId) && !saveAsNew;

    setSaving(true);
    try {
      if (replacingOriginal) {
        // The server also fixes the vehicle totals: old trip out, new trip in.
        await api(`/routes/${encodeURIComponent(editingRouteId)}`, {
          method: "PUT",
          body: savedRoute,
        });
      } else {
        await api("/routes", { method: "POST", body: savedRoute });
        await updateVehicleStatistics(journey);
      }
    } catch (error) {
      showMessage(error.message, "error");
      setSaving(false);
      return;
    }

    setSaving(false);
    showMessage(replacingOriginal ? "Route updated" : "Route saved", "success");
  }

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <main ref={mainRef}>
      {/* PAGE INTRO */}
      <section className="hero" id="route">
        <div className="hero-container">
          <div className="hero-content reveal" style={{ maxWidth: 850 }}>
            <div className="eyebrow">
              <span className="eyebrow-dot" />
              SMART ROUTE PLANNER
            </div>
            <h1>
              Find your
              <br />
              <span>best route.</span>
            </h1>
            <p className="hero-description">
              Add your destinations and RoadWise will compare efficient route options and show you
              the journey that best fits your trip.
            </p>
          </div>

          <div className="hero-image-area reveal">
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

      {/* ROUTE INPUT SECTION */}
      <section className="about-section" id="route-input">
        <div className="section-container">
          <div className="section-top reveal">
            <div className="section-number">01 / YOUR JOURNEY</div>
            <div className="section-line" />
            <div className="section-small-text">Add your stops</div>
          </div>

          <div className="about-main">
            {/* ADDRESS INPUTS */}
            <div className="about-description reveal">
              <p className="about-large">Where are you going?</p>
              <p>
                Enter at least two addresses. The first address will be treated as your starting
                point.
              </p>

              {message && (
                <p
                  id="pageMessage"
                  ref={messageRef}
                  className={`page-message ${message.type}`}
                  style={{ display: "block" }}
                >
                  {message.text}
                </p>
              )}

              {editingRouteId && editRouteName && (
                <div
                  id="editBanner"
                  ref={bannerRef}
                  className="page-message success"
                  style={{ display: "block" }}
                >
                  <span>
                    Editing saved route: {editRouteName}. Change any stop or detail, then press Find
                    Route.{" "}
                  </span>
                  <Link to="/route-history">Cancel</Link>
                  <label style={{ display: "block", marginTop: 10, cursor: "pointer" }}>
                    <input
                      type="checkbox"
                      id="saveAsNewRoute"
                      style={{ marginRight: 8 }}
                      checked={saveAsNew}
                      onChange={(event) => setSaveAsNew(event.target.checked)}
                    />
                    Save as a new route (keep the original)
                  </label>
                </div>
              )}

              <div id="addressContainer">
                {addresses.map((address, index) => (
                  <div className="form-group" key={index}>
                    <label>
                      {index === 0
                        ? "STARTING ADDRESS"
                        : index === 1
                        ? "DESTINATION 02"
                        : `DESTINATION ${index + 1}`}
                    </label>
                    <input
                      type="text"
                      className="address-input"
                      placeholder={index === 0 ? "Enter starting address" : "Enter destination address"}
                      value={address}
                      onChange={(event) => updateAddress(index, event.target.value)}
                      required
                    />
                  </div>
                ))}
              </div>

              <button
                type="button"
                className="outline-btn"
                id="addAddressBtn"
                style={{ marginTop: 20 }}
                onClick={addAddress}
              >
                + Add Address
              </button>
            </div>

            {/* TRIP SETTINGS */}
            <div className="about-description reveal">
              <p className="about-large">Trip details</p>
              <p>These values are used to estimate your fuel consumption and journey time.</p>

              <div className="form-group">
                <label htmlFor="fuelPrice">FUEL PRICE / LITRE</label>
                <input
                  type="number"
                  id="fuelPrice"
                  placeholder="Example: 95"
                  min="0"
                  step="0.01"
                  value={fuelPrice}
                  onChange={(event) => setFuelPrice(event.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="vehicleSelect">VEHICLE</label>
                <select
                  id="vehicleSelect"
                  className="vehicle-select"
                  value={vehicleId}
                  onChange={handleVehicleChange}
                >
                  <option value="">Select your vehicle</option>
                  {vehicles.map((vehicle) => (
                    <option key={vehicle.id} value={String(vehicle.id)}>
                      {vehicle.name} — {vehicle.mileage} km/L
                    </option>
                  ))}
                  <option value="other">Other</option>
                </select>
              </div>

              <div
                className="form-group"
                id="otherMileageGroup"
                style={{ display: vehicleId === "other" ? "block" : "none" }}
              >
                <label htmlFor="fuelEfficiency">VEHICLE MILEAGE</label>
                <div className="mileage-input-wrapper">
                  <input
                    type="number"
                    id="fuelEfficiency"
                    placeholder="Enter mileage"
                    min="0.1"
                    step="0.1"
                    value={mileage}
                    onChange={(event) => setMileage(event.target.value)}
                    required={vehicleId === "other"}
                  />
                  <span>km/L</span>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="averageSpeed">AVERAGE SPEED (KM/H)</label>
                <input
                  type="number"
                  id="averageSpeed"
                  placeholder="Example: 40"
                  min="1"
                  step="1"
                  value={averageSpeed}
                  onChange={(event) => setAverageSpeed(event.target.value)}
                  required
                />
              </div>

              <button
                type="button"
                className="modal-submit"
                id="findRouteBtn"
                onClick={findRoute}
                disabled={loading}
              >
                Find Optimized Route
                <span>→</span>
              </button>

              <p id="vehicleError" className="vehicle-error" style={{ display: vehicleError ? "block" : "none" }}>
                Please select a vehicle.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* LOADING SECTION */}
      {loading && (
        <section className="about-section" id="loadingSection">
          <div className="section-container">
            <div className="about-description">
              <p className="about-large">Finding your route...</p>
              <p id="loadingMessage">{loadingMessage}</p>
            </div>
          </div>
        </section>
      )}

      {/* ROUTE OPTIONS */}
      {cards && (
        <section
          className="about-section route-options-section"
          id="routeOptionsSection"
          ref={optionsSectionRef}
        >
          <div className="section-container">
            <div className="section-top">
              <div className="section-number">03 / ROUTE OPTIONS</div>
              <div className="section-line" />
              <div className="section-small-text">Choose your journey</div>
            </div>

            <div className="route-options-heading">
              <div>
                <div className="eyebrow">
                  <span className="eyebrow-dot" />
                  ROADWISE RECOMMENDATION
                </div>
                <h2>
                  Your best
                  <br />
                  <span>route options.</span>
                </h2>
              </div>
              <p>
                We compare the calculated routes using distance and fuel consumption so you can
                choose confidently.
              </p>
            </div>

            <div className="route-options-grid">
              {cards.map((card) => (
                <RouteOptionCard
                  key={`${runId}-${card.optionNumber}`}
                  card={card}
                  onSave={saveSelectedRoute}
                  saving={saving}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FOOTER */}
      <footer className="footer">
        <div className="footer-container">
          <div className="footer-main">
            <Link to="/dashboard" className="logo footer-logo">
              <div className="logo-mark">R</div>
              <div className="logo-text">
                ROAD<span>WISE</span>
              </div>
            </Link>

            <p>
              Vehicle route and fuel cost optimization designed to help every journey make more
              sense.
            </p>

            <div className="footer-socials">
              <a href="#">in</a>
              <a href="#">X</a>
              <a href="#">G</a>
            </div>
          </div>

          <div className="footer-column">
            <span>PRODUCT</span>
            <Link to="/route-planner">Find Route</Link>
            <Link to="/route-history">Route History</Link>
            <Link to="/dashboard">Dashboard</Link>
          </div>

          <div className="footer-column">
            <span>ACCOUNT</span>
            <Link to="/profile">Profile</Link>
            <Link to="/route-history">My Routes</Link>
          </div>

          <div className="footer-column">
            <span>ROADWISE</span>
            <Link to="/">Landing Page</Link>
            <Link to="/route-planner">Find Route</Link>
            <Link to="/dashboard">Dashboard</Link>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 RoadWise. All rights reserved.</span>
          <span>Built to optimize every mile.</span>
        </div>
      </footer>
    </main>
  );
}