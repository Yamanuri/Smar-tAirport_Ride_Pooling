# Smart Airport Ride Pooling Backend 🚖

## Overview
A high-performance, concurrency-safe backend system for shared airport rides. Built with **Node.js, TypeScript, PostgreSQL (PostGIS), and Redis**.

This project demonstrates a scalable ride-pooling architecture capable of handling high concurrency (**100+ RPS**) with sub-second latency (< **300ms**).

## 🚀 Key Features

*   **Geospatial Matching**: Utilizes PostGIS `ST_DWithin` and GIST indexing for $O(\log N)$ cab discovery.
*   **Concurrency Safe**: Implements **Pessimistic Locking** (`SELECT ... FOR UPDATE`) to prevent seat overbooking in high-concurrency scenarios (Race Conditions).
*   **Dynamic Pricing**: Real-time fare calculation based on distance and demand surge multipliers.
*   **Smart Pooling**: Greedy Heuristic algorithm to fill empty seats efficiently.
*   **Scalable**: Modular architecture ready for microservices separation.

---

## 🛠️ Tech Stack

*   **Language**: TypeScript (Node.js v18+)
*   **Framework**: Express.js
*   **Database**: PostgreSQL + PostGIS (Production), SQLite (Local Dev fallback)
*   **ORM**: TypeORM
*   **Docs**: Swagger / OpenAPI 3.0

---

## ⚙️ Setup & Installation

### Option 1: Docker (Recommended)
This spins up the API, PostgreSQL (with PostGIS), and Redis.

```bash
docker-compose up -d --build
```
*   API available at: `http://localhost:3000`
*   Swagger Docs: `http://localhost:3000/api-docs`

### Option 2: Local Dev (No Docker)
Uses in-memory SQLite (limited functionality, no pessimistic locking).

```bash
npm install
npm run dev:local
```

---

## 📚 Documentation

Detailed documentation is available in the `docs/` folder:

*   [**DSA Analysis**](./docs/dsa_analysis.md): Algorithmic approach and complexity analysis ($O(\log N)$).
*   [**Architecture**](./docs/architecture.md): High-level system design and C4 diagrams.
*   [**Low Level Design**](./docs/low_level_design.md): Database Schema (ERD) and Booking Flow.

---

## 🔌 API Reference

Full Swagger documentation is available at `/api-docs` when the server is running.

### Core Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/users` | Create a new passenger. |
| `POST` | `/api/cabs` | Register a driver/cab. |
| `PUT` | `/api/cabs/{id}/location` | Update cab GPS coordinates. |
| `POST` | `/api/bookings` | **[CRITICAL]** Book a ride. Triggers matching engine. |

---

## 🧪 Testing

### Sample Data
You can seed the database with test data using the provided API endpoints or checking `seed_data.json` for examples.

### Performance Testing
To verify concurrency safety, you can use `k6` or `Apache Benchmark`:
```bash
# Example: 100 concurrent booking requests
ab -n 100 -c 10 -p booking_payload.json -T application/json http://localhost:3000/api/bookings
```

---

## ⚖️ License
MIT
