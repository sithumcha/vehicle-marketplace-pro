# 🏎️ Vehicle Marketplace Pro

Welcome to **Vehicle Marketplace Pro**, a state-of-the-art, ultra-advanced digital automotive marketplace built with the MERN stack. This platform transcends traditional car listing websites by offering high-end FinTech visualization, AI-driven concierge services, and enterprise-grade CRM tools for dealerships.


---

## 📸 Interface Showcase

| ☀️ Home Page (Light Mode) | 🌙 Home Page (Dark Mode) |
| :---: | :---: |
| ![Home Light](screenshots/home_light.png) | ![Home Dark](screenshots/home_dark.png) |

| 🔍 Search Portal (Faceted Filters) | 📊 Specifications Comparison Matrix (Recharts Radar) |
| :---: | :---: |
| ![Search Portal](screenshots/search_portal.png) | ![Comparison Matrix](screenshots/compare_radar.png) |

| 🏎️ Vehicle Details & Loan Visualizer | 💼 Dealership CRM Kanban Board |
| :---: | :---: |
| ![Vehicle Details](screenshots/vehicle_details.png) | ![Agent CRM Dashboard](screenshots/agent_dashboard.png) |

---

## ✨ Ultimate Features

### 🤖 AI Virtual Auto Assistant
A globally floating, animated smart-chat widget. Users can type natural language queries (e.g., *"I want a fast electric car under $50,000"*), and the built-in NLP engine will extract the intent (Make, Body Type, Max Price) and instantly route them to the search portal with pre-applied filters.

### 📈 FinTech Loan Amortization Visualizer
Gone are static "calculate loan" buttons. As buyers slide the Down Payment, Interest Rate, or Loan Term sliders, a dynamic dual-tone area chart instantly recalculates and plots the remaining principal curve against the cumulative interest paid over the life of the loan.

### 🛡️ Visual Vehicle History & Trust Timeline
Instead of text-heavy PDF reports, vehicles feature a custom vertical SVG timeline mapping the car's lifecycle (1st Owner, Service, Title Transfers). It automatically calculates and visualizes a dynamic 0-100 "AI Trust Score" based on age, mileage, and event history to build massive buyer confidence.

### 📊 Drag-and-Drop CRM Kanban Board (Agent Suite)
The platform is a true SaaS tool for dealerships. Agents have access to a complete Sales CRM Pipeline. They can visually track incoming leads and use smooth drag-and-drop physics to move customers through customized columns (*New Leads -> Test Drive -> Negotiation -> Closed Won*).

### 🎯 Intelligent Search & Radar Comparisons
- **Live Debounced Search:** Instant fuzzy matching across makes, models, and features.
- **Faceted Filtering:** Real-time aggregate counters for every category.
- **Radar Matrix:** Select up to 3 cars and compare their technical specifications side-by-side using an interactive Radar Chart.
- **3D Vehicle Spin:** Interactive drag-to-rotate 360° vehicle viewing.

---

## 🛠️ Technology Stack

- **Frontend:** React.js, Vite, Context API, CSS Glassmorphism
- **Backend:** Node.js, Express.js
- **Database:** MongoDB (Mongoose)
- **Data Visualization:** Recharts (Amortization, Radar)
- **Interactions:** `@hello-pangea/dnd` (Kanban), Lucide React (Icons)
- **Authentication:** JWT, Role-Based Access Control (User, Agent, Admin)

---

## 🚀 Getting Started

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed on your machine.

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/sithumcha/vehicle-marketplace-pro.git
   cd vehicle-marketplace-pro
   ```

2. **Install Backend Dependencies:**
   ```bash
   cd backend
   npm install
   ```

3. **Install Frontend Dependencies:**
   ```bash
   cd ../frontend
   npm install
   ```

4. **Environment Variables:**
   - Create a `.env` file in the `/backend` directory.
   - Add your MongoDB URI and JWT Secret:
     ```env
     PORT=5000
     MONGO_URI=your_mongodb_connection_string
     JWT_SECRET=your_super_secret_key
     ```

### Running the Application

Open two terminal windows.

**Terminal 1 (Backend):**
```bash
cd backend
npm run dev
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm run dev
```

The application will be running at `http://localhost:5173`.

---

## 👥 User Roles

- **User:** Can browse cars, save favorites to their Wishlist, interact with the AI Assistant, compare vehicles, and send inquiries.
- **Agent/Dealership:** Access to the `Agent Suite` Dashboard. Can manage custom storefront designs, upload vehicle listings, view real-time click/impression analytics, and manage buyer inquiries via the CRM Kanban board.
- **Admin:** Ultimate platform oversight.

---

*Designed and engineered for high-volume agencies and discerning automotive clients.*
