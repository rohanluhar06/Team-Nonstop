# CoreInventory

A modular Inventory Management System (IMS) built with React + Node.js + MongoDB.

## Features

- **Authentication** — Sign up, Login, OTP-based password reset
- **Dashboard** — Real-time KPIs, inventory alerts, charts
- **Products** — CRUD with SKU, categories, reorder rules
- **Receipts** — Incoming goods with Kanban workflow
- **Delivery Orders** — Outgoing stock with Pick → Pack → Validate flow
- **Internal Transfers** — Move stock between warehouses
- **Stock Adjustments** — Fix mismatches with full audit log
- **Suppliers** — Full supplier/vendor contact management
- **History / Ledger** — Full transaction log with dynamic filters
- **Settings** — Dark Mode toggle, persistent preferences
- **Multi-warehouse** support, Low stock alerts, PDF/CSV export

---

## Requirements

- [Node.js v18+](https://nodejs.org) — Install before anything else
- Internet connection (connects to MongoDB Atlas in the cloud)
- A modern browser (Chrome, Edge, Firefox)

---

## Setup & Run

### 1. Extract the zip
Extract the `CoreInventory` folder anywhere on your computer.

### 2. Install dependencies

Open a terminal / Command Prompt and run:

```bash
# Install backend dependencies
cd CoreInventory\backend
npm install

# Install frontend dependencies
cd ..\frontend
npm install
```

> This only needs to be done **once**.

### 3. Start the backend

In a terminal:
```bash
cd CoreInventory\backend
node server.js
```

You should see:
```
Server running on port 5000
MongoDB Connected
```

### 4. Start the frontend

Open a **second** terminal:
```bash
cd CoreInventory\frontend
npm run dev
```

Then open your browser and go to:
```
http://localhost:5173
```

---

## Important Notes

- The `.env` file is included — **do not share it publicly**.
- The MongoDB database is hosted on the cloud. Both users see the **same live data**.
- If you can't connect to the database, the sender may need to **whitelist your IP** on [MongoDB Atlas → Network Access](https://cloud.mongodb.com).

---

## Project Structure

```
CoreInventory/
├── backend/
│   ├── controllers/     # Business logic
│   ├── models/          # MongoDB schemas
│   ├── routes/          # API endpoints
│   ├── middleware/       # Auth middleware
│   ├── .env             # Environment variables (included)
│   └── server.js        # Entry point
└── frontend/
    ├── src/
    │   ├── pages/       # React pages
    │   ├── components/  # Shared components
    │   └── utils/       # API client, exportUtils
    └── index.html
```

---

## First Login

Register a new account on the app. Users with the role **"Inventory Manager"** get full admin access.
