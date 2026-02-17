# High Level Architecture & System Design

## System Overview
The Smart Airport Ride Pooling System is designed as a high-performance, concurrency-safe backend capable of handling high-volume booking requests with sub-second latency.

## Architecture Dictionary

| Component | Technology | Responsibility |
|-----------|------------|----------------|
| **Client** | Mobile/Web | Initiates booking requests and receives updates. |
| **Load Balancer** | Nginx / Cloud LB | Distributes incoming traffic across API instances (represented by Port 3000 locally). |
| **API Server** | Node.js + Express | Stateless REST API handling validation, auth, and request orchestration. |
| **Matching Service** | TypeScript | Implements the core business logic for finding and assigning cabs. |
| **Database** | PostgreSQL + PostGIS | Persistent storage for Users, Cabs, Bookings. Handles concurrency locking and spatial queries. |
| **Cache** | Redis | (Planned) Caching frequently accessed driver locations and user sessions. |

## System Context Diagram (C4 Level 1)

```mermaid
C4Context
    title System Context Diagram for Ride Pooling System

    Person(passenger, "Passenger", "A user requesting a ride.")
    Person(driver, "Driver", "A driver receiving ride assignments.")
    
    System(backend, "Ride Pooling Backend", "Matches passengers with cabs, calculates pricing, and manages routes.")
    
    System_Ext(maps, "Maps Service", "Google Maps/OSRM for routing and ETAs.")

    Rel(passenger, backend, "Books ride, tracks cab")
    Rel(driver, backend, "Updates location, receives bookings")
    Rel(backend, maps, "Calculates distance/ETA")
```

## Container Diagram (C4 Level 2)

```mermaid
C4Container
    title Container Diagram

    Person(user, "User", "Passenger App")
    
    Container_Boundary(c1, "Ride Pooling System") {
        Container(api, "API Application", "Node.js, Express", "Handles HTTP requests, Validation, business logic orchestration.")
        Container(matcher, "Matching Service", "TypeScript Class", "Executes greedy matching algorithm and manages seat locking.")
        ContainerDb(db, "Primary Database", "PostgreSQL", "Stores Users, Cabs (with PostGIS), Bookings. Enforces ACID transactions.")
    }

    Rel(user, api, "POST /bookings", "JSON/HTTPS")
    Rel(api, matcher, "Invokes")
    Rel(matcher, db, "SELECT FOR UPDATE / READ / WRITE", "SQL/TCP")
```

## Scalability & Performance Strategy
1.  **Stateless API**: The Node.js tier is stateless, allowing horizontal scaling behind a Load Balancer.
2.  **Database Concurrency**: We use **Pessimistic Locking** (`SELECT ... FOR UPDATE` via TypeORM) to ensure that multiple requests cannot book the same seat simultaneously. This is critical for preventing overbooking.
3.  **Geospatial Indexing**: PostGIS indexes (`GIST`) allow finding nearby cabs in $O(\log N)$ time, ensuring the matching algorithm remains fast even as the fleet grows.
