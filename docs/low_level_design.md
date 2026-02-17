# Low Level Design (LLD)

## Database Schema (ERD)

The database consists of 4 core tables: `User`, `Cab`, `Booking`, and `Route`.

```mermaid
erDiagram
    User ||--o{ Booking : has
    Cab ||--o{ Booking : fulfills
    Cab ||--o{ Route : has
    Booking ||--o{ Route : contains

    User {
        uuid id PK
        string name
        string email
    }

    Cab {
        uuid id PK
        string driver_name
        int capacity
        int occupied_seats
        point current_location
        enum status "AVAILABLE, BUSY"
    }

    Booking {
        uuid id PK
        uuid user_id FK
        uuid cab_id FK
        point source_location
        point dest_location
        decimal price
        enum status "PENDING, MATCHED, CANCELLED"
    }

    Route {
        uuid id PK
        uuid cab_id FK
        uuid booking_id FK
        enum stop_type "PICKUP, DROP"
        timestamp estimated_arrival
    }
```

## Component Interactions

### Booking Flow Sequence

1.  **User Request**: `POST /bookings` with source, destination.
2.  **Validation**: API validates coordinates and user ID.
3.  **Matching (MatchingService)**:
    -   Query PostGIS for cabs within `2km` radius.
    -   Filter cabs with `status = AVAILABLE` OR `occupied_seats < capacity`.
    -   **Transaction Start**:
        -   Lock selected Cab row (`pessimistic_write`).
        -   Check: `cab.occupied_seats < cab.capacity`.
        -   If valid:
            -   Increment `occupied_seats`.
            -   Update `cab.status`.
            -   Calculate `price` via `PricingService`.
            -   Create `Booking` record.
            -   Create matching `Route` (Pickup/Drop) stops.
        -   If invalid (race condition): Rollback and retry/fail.
    -   **Transaction End**.
4.  **Response**: Return Booking ID, Cab details, and Estimated Price.

## Interfaces

### PricingService
```typescript
class PricingService {
    static calculatePrice(distanceKm: number, surgeMultiplier: number): number;
    static calculateSurgeMultiplier(activeRequests: number, availableCabs: number): number;
}
```

### MatchingService
```typescript
class MatchingService {
    async matchBooking(booking: Booking): Promise<void>;
}
```
