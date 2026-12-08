# RoadWise — React frontend

## Run
```bash
cd Frontend-React
npm install
npm run dev        # http://localhost:5173
```

## Routes
/ , /dashboard, /route-planner, /route-history, /my-vehicles, /profile, /find-home, /trip-assistant

## Rules
- Each person edits only their own `src/pages/<Page>/` folders.
- Do not edit `App.jsx`, `main.jsx`, `services/`, `context/` or `components/layout/`.
- API calls: `import { api, apiAll } from "../../services/api"`
- Logged-in user: `const { user, login, logout, refreshUser, updateUser } = useAuth()`
- Page CSS: `import css from "./page.css?inline"; usePageStyles(css);`
- Links between pages: `<Link to="/dashboard">`, never `<a href="dashboard.html">`
- Query params stay the same: `/route-planner?edit=<id>`, `/trip-assistant?route=<id>`
- Pages never render the navbar; `ProtectedLayout` does.