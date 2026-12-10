# 🚗 ROADWISE — Optimizing Every Mile

**Smart Routes • Fuel Efficiency • Cost Optimization • Trip Assistant**

![React](https://img.shields.io/badge/React-Frontend-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-Build%20Tool-646CFF?logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Backend-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-API-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb&logoColor=white)
![Leaflet](https://img.shields.io/badge/Leaflet-Maps-199900?logo=leaflet&logoColor=white)
![Vercel](https://img.shields.io/badge/Frontend-Vercel-000000?logo=vercel&logoColor=white)
![Render](https://img.shields.io/badge/Backend-Render-46E3B7?logo=render&logoColor=white)

ROADWISE is a full-stack route-planning and travel-cost optimization application. It helps users plan journeys, manage their vehicles, estimate fuel consumption, understand expected travel expenses, and discover interesting places along their route. The frontend is built with **React and Vite**, backed by a **Node.js, Express and MongoDB** API.

**🌐 Live Demo (Frontend):** [roadwise-six.vercel.app](https://roadwise-six.vercel.app/)  
**⚙️ Backend API:** [roadwise-39nm.onrender.com](https://roadwise-39nm.onrender.com/api/health) *(hosted on Render; open `/api/health` to check it is running)*

---

## 📑 Table of Contents

- [Key Features](#-key-features)
- [How It Works](#-how-it-works)
- [Technology Stack](#️-technology-stack)
- [Product Showcase](#-product-showcase)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [Backend API Overview](#-backend-api-overview)
- [Troubleshooting](#-troubleshooting)
- [Our Vision](#-our-vision)
- [Author](#-author)
- [License](#-license)

---

## ✨ Key Features

- **Smart Route Planning:** Plan journeys between locations and explore efficient routes on an interactive map.
- **Trip Assistant:** Discover places along your route, such as museums, lakes, and other points of interest, so you can plan worthwhile stops during the journey.
- **Vehicle-Aware Optimization:** Use vehicle details when estimating journey efficiency.
- **Fuel Consumption Estimation:** Estimate the fuel required for a journey.
- **Fuel Cost Calculation:** Understand expected fuel expenses before travelling.
- **Journey Insights:** Review route, fuel usage, distance, and estimated cost in one place.
- **Route History:** Revisit previously planned journeys.
- **My Vehicles:** Add and manage vehicles using details such as vehicle type, fuel type, and mileage.
- **Personalized Dashboard:** Access saved vehicles, recent journeys, route history, and travel insights.
- **Secure Authentication:** Account registration and login using JWT, with passwords hashed using bcryptjs.
- **Modern React Frontend:** A component-based single-page application built with React and Vite, with a responsive interface for different screen sizes.
- **Backend APIs:** A Node.js and Express backend provides API routes for authentication, vehicles, journeys, and petrol-pump-related functionality.

---

## 🔄 How It Works

1. **Sign up / log in** to access your personal dashboard.
2. **Add your vehicle(s)** with details like vehicle type, fuel type, and mileage.
3. **Search for a start and destination** location on the map.
4. **Select a vehicle** to use for the journey.
5. **View the results:** distance, estimated fuel usage, and estimated fuel cost.
6. **Use the Trip Assistant** to find museums, lakes, and other places along your route.
7. **Revisit it later** from your route history.

---

## 🛠️ Technology Stack

### Frontend
- React (JSX components, hooks and context)
- Vite for development and production builds
- CSS3
- Leaflet for map integration
- OpenStreetMap and location-search services
- Oxlint for linting

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT) for authentication
- bcryptjs for password hashing
- dotenv for environment configuration
- CORS for cross-origin requests

### Development and Deployment
- Git and GitHub
- VS Code
- Nodemon for backend development
- Vercel for the frontend deployment
- Render for the backend deployment

---

## 📸 Product Showcase

The screenshots below illustrate the ROADWISE user interface. Images are stored inside `FE/public/Assets/Images/`.

### 1. Landing Experience

![ROADWISE Landing Page](./FE/public/Assets/Images/landing.png)

### 2. Personalized Dashboard

![ROADWISE Personalized Dashboard](./FE/public/Assets/Images/personalized_dashboard.png)

### 3. My Vehicles

![ROADWISE My Vehicles](./FE/public/Assets/Images/my_vehicles.png)

### 4. Route Planning

![ROADWISE Route Planning](./FE/public/Assets/Images/finding_location.png)

![ROADWISE Find Route](./FE/public/Assets/Images/find_route.png)

### 5. Vehicle Selection

![ROADWISE Vehicle Selection](./FE/public/Assets/Images/select_vehicle.png)

### 6. Optimization Results

![ROADWISE Optimization Results](./FE/public/Assets/Images/results.png)

### 7. Trip Assistant

![ROADWISE Trip Assistant](./FE/public/Assets/Images/tripAssistant.png)

### 8. Route History

![ROADWISE Route History](./FE/public/Assets/Images/route_history.png)

---

## 📁 Project Structure

```text
ROADWISE-OptimizingEveryMile/
├── Backend/                  # Node.js + Express API
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── .env                  # Local secrets; do not commit
│   ├── package.json
│   ├── package-lock.json
│   └── server.js
├── FE/                       # React + Vite frontend
│   ├── public/
│   │   └── Assets/Images/    # Screenshots and logo
│   ├── src/
│   │   ├── assets/
│   │   ├── components/       # Reusable UI components
│   │   ├── context/          # React context (shared app state)
│   │   ├── hooks/            # Custom React hooks
│   │   ├── pages/            # Page-level components
│   │   ├── services/         # API calls to the backend
│   │   ├── styles/
│   │   ├── utils/            # Helper functions
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   ├── vercel.json
│   └── .oxlintrc.json
├── CE1/                      # Earlier HTML/CSS/JS version
├── .gitignore
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- [Node.js and npm](https://nodejs.org/)
- A MongoDB database, such as [MongoDB Atlas](https://www.mongodb.com/atlas)
- [Git](https://git-scm.com/)
- A modern web browser

### 1. Clone the Repository

```bash
git clone https://github.com/jaismeen-sidhubrar/ROADWISE-OptimizingEveryMile.git
cd ROADWISE-OptimizingEveryMile
```

### 2. Configure the Backend

```bash
cd Backend
npm install
```

Create a `.env` file inside the `Backend/` directory (see [Environment Variables](#-environment-variables)):

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
FRONTEND_URL=http://localhost:5173
```

> ⚠️ Never commit real database credentials, tokens, or secrets to GitHub. Make sure `.env` is listed in `.gitignore`.

### 3. Start the Backend

For development with automatic restarts:

```bash
npm run dev
```

Or start the server normally:

```bash
npm start
```

The backend uses port `5000` by default unless `PORT` is configured differently.

Check the health endpoint at:

```text
http://localhost:5000/api/health
```

A successful response looks like:

```json
{
  "ok": true
}
```

The health endpoint only confirms that the server is responding; it does not by itself confirm that every API or database operation is working.

### 4. Run the Frontend (React + Vite)

Open a separate terminal at the repository root:

```bash
cd FE
npm install
npm run dev
```

Vite starts the development server, usually at `http://localhost:5173`. Open that address in your browser.

Make sure the frontend's API requests (in `FE/src/services/`) point to your backend, for example `http://localhost:5000` when running locally.

To create and preview a production build:

```bash
npm run build
npm run preview
```

---

## 🔐 Environment Variables

| Variable | Required | Description |
|---|---|---|
| `PORT` | No | Port the backend runs on (default: `5000`). |
| `MONGO_URI` | Yes | MongoDB connection string. |
| `JWT_SECRET` | Yes | Long, random secret used to sign JWT tokens. |
| `FRONTEND_URL` | Yes | Allowed frontend origin for CORS (e.g. `http://localhost:5173` locally, or your deployed frontend URL). Use comma-separated values for multiple origins. |

---

## 🔌 Backend API Overview

The backend registers the following route groups:

| Route prefix | Purpose |
|---|---|
| `/api/health` | Server health check |
| `/api/auth` | Authentication |
| `/api/vehicles` | Vehicle-related operations |
| `/api/other-vehicles` | Additional vehicle operations |
| `/api/routes` | Route-related operations |
| `/api/petrol-pumps` | Petrol-pump-related operations |

These are route prefixes. The exact endpoints, supported HTTP methods, request bodies, and response formats depend on the individual route handlers in `Backend/routes/` and `Backend/controllers/`.

Protected routes expect a JWT in the `Authorization` header (`Bearer <token>`) obtained after logging in.

You can test requests using [Postman](https://www.postman.com/) or [Thunder Client](https://www.thunderclient.com/).

---

## 🩺 Troubleshooting

| Problem | What to check |
|---|---|
| **CORS error in the browser** | Make sure `FRONTEND_URL` exactly matches the origin your frontend runs on (including `http` vs `https` and the port, e.g. `5173` for Vite). |
| **Backend won't start / DB error** | Verify `MONGO_URI` is correct and your IP address is whitelisted in MongoDB Atlas. |
| **Login or protected routes fail** | Confirm `JWT_SECRET` is set and that the frontend sends the token with each request. |
| **Frontend can't reach the API** | Check the API base URL in `FE/src/services/` matches your running backend (e.g. `http://localhost:5000`). |
| **`npm run dev` fails in `FE/`** | Run `npm install` inside `FE/` first, and make sure you are using a recent Node.js version. |
| **Map or location search not loading** | Check your internet connection; Leaflet tiles and location search rely on external services. |

---

## 🌱 Our Vision

> Make every journey smarter, more efficient, and more economical.

ROADWISE connects route planning with vehicle information and estimated travel costs to help users make more informed travel decisions.

Because optimizing a journey isn't only about getting there.

**It's about optimizing every mile.**

---

## 👤 Author

Developed with passion for smarter and more sustainable mobility by
**[Jaismeen Sidhubrar](https://github.com/jaismeen-sidhubrar)**.

Feedback, suggestions, and ideas are welcome — feel free to open an issue on the repository.

---

## 📄 License

This project is developed for educational and project purposes. Refer to the repository for applicable licensing information.

---

<p align="center"><b>ROADWISE — Optimizing Every Mile</b></p>