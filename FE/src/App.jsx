import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Landing from "./pages/Landing";
import Dashboard from "./pages/Dashboard";
import RoutePlanner from "./pages/RoutePlanner";
import RouteHistory from "./pages/RouteHistory";
import MyVehicles from "./pages/MyVehicles";
import Profile from "./pages/Profile";
import FindHome from "./pages/FindHome";
import TripAssistant from "./pages/TripAssistant";
import ProtectedLayout from "./components/ProtectedLayout";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />

        <Route element={<ProtectedLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/route-planner" element={<RoutePlanner />} />
          <Route path="/route-history" element={<RouteHistory />} />
          <Route path="/my-vehicles" element={<MyVehicles />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/find-home" element={<FindHome />} />
          <Route path="/trip-assistant" element={<TripAssistant />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;