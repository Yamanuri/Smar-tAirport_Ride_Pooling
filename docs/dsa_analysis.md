# DSA Analysis & Complexity

## Core Algorithm: Greedy Geospatial Matching

The ride-pooling matching logic uses a **Greedy Heuristic** approach combined with **Geospatial Indexing**.

### Approach
1.  **Geospatial Filtering**: 
    - We use PostGIS `ST_DWithin` (or equivalent Euclidean distance filter) to find **candidate cabs** within a radius (e.g., 2km) of the booking source.
    - This reduces the search space from $N$ (total cabs) to $K$ (nearby cabs), where $K << N$.

2.  **Greedy Selection**:
    - We iterate through the filtered candidate list.
    - The first cab that relies on the database lock (concurrency safe) and has `capacity - occupied_seats >= 1` is selected.
    - This is "Greedy" because it makes the locally optimal choice (first available nearby cab) without attempting to find a globally optimal routing schedule for all pending bookings simultaneously.

### Complexity Analysis

#### Time Complexity
-   **Geospatial Query**: $O(\log N)$
    -   R-Tree indexes (GIST in PostGIS) allow finding points in a bounding box in logarithmic time relative to the total number of cabs $N$.
-   **Candidate Filtering**: $O(K)$
    -   We iterate through $K$ nearby cabs. $K$ is bounded by the density of cabs and the search radius.
-   **Locking & Update**: $O(1)$
    -   Database row locking and update by primary key is constant time.

**Total Time Complexity per Booking**: $O(\log N + K)$
-   In practice, with appropriate indexing, this is extremely fast and scalable.

#### Space Complexity
-   **Index Storage**: $O(N)$
    -   The geospatial index requires space proportional to the number of cabs.
-   **Runtime Memory**: $O(K)$
    -   We load at most $K$ cab entities into memory for processing.

### Why not standard Graph Algorithms?
While algorithms like Dijkstra or A* are used for *routing* (finding the path), the *matching* problem in ride-pooling is a variation of the **Vehicle Routing Problem (VRP)**. The generic VRP is NP-Hard.

For a real-time system with strict latency requirements (<300ms), an exact solution is infeasible. The Greedy Heuristic with Geospatial Indexing provides a "good enough" solution in milliseconds, which is the industry standard for high-throughput dispatch systems.
