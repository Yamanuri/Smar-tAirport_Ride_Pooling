import { AppDataSource } from "../config/data-source";
import { Booking, BookingStatus } from "../entities/Booking";
import { Cab, CabStatus } from "../entities/Cab";
import { Route, StopType } from "../entities/Route";
import { CabService } from "./CabService";
import { PricingService } from "./PricingService";
import { Point } from "geojson";

export class MatchingService {
    private bookingRepository = AppDataSource.getRepository(Booking);
    private cabRepository = AppDataSource.getRepository(Cab);
    private routeRepository = AppDataSource.getRepository(Route);
    private cabService = new CabService();

    // Triggered periodically or by event
    async processPendingBookings() {
        const pendingBookings = await this.bookingRepository.find({
            where: { status: BookingStatus.PENDING },
            take: 50 // Process in batches
        });

        for (const booking of pendingBookings) {
            await this.matchBooking(booking);
        }
    }

    private async matchBooking(booking: Booking) {
        // Step 1: Find candidate cabs (Available or Busy but with capacity)
        const nearbyCabs = await this.cabService.getNearbyCabs(booking.source_location, 2); // 2km radius

        // Filter candidates
        const candidate = nearbyCabs[0];

        if (candidate) {
            try {
                const isPostgres = AppDataSource.options.type === "postgres";

                await AppDataSource.transaction(async manager => {
                    // Re-check status inside transaction
                    // Note: SQLite doesn't support pessimistic_write locking in the same way,
                    // so we conditionally apply the lock only for Postgres.
                    const lockOptions = isPostgres ? { mode: "pessimistic_write" as const } : undefined;

                    const cabCheck = await manager.findOne(Cab, {
                        where: { id: candidate.id },
                        lock: lockOptions
                    });

                    // Check if cab is valid and has space
                    if (!cabCheck || cabCheck.occupied_seats >= cabCheck.capacity) {
                        throw new Error("Cab full or unavailable");
                    }

                    // Calculate Distance (Simple Euclidean for now, would be PostGIS in prod)
                    // approximation: 1 deg lat ~= 111km. 
                    const dist = Math.sqrt(
                        Math.pow(booking.source_location.coordinates[0] - booking.dest_location.coordinates[0], 2) +
                        Math.pow(booking.source_location.coordinates[1] - booking.dest_location.coordinates[1], 2)
                    ) * 111;

                    // Calculate Price
                    const multiplier = PricingService.calculateSurgeMultiplier(10, 5); // Mocked demand
                    const price = PricingService.calculatePrice(dist, multiplier);

                    // Update Cab State
                    cabCheck.occupied_seats += 1;
                    if (cabCheck.occupied_seats >= cabCheck.capacity) {
                        cabCheck.status = CabStatus.BUSY;
                    } else {
                        cabCheck.status = CabStatus.AVAILABLE; // Still available for pooling
                    }
                    await manager.save(cabCheck);

                    // Update Booking
                    booking.cab = cabCheck;
                    booking.status = BookingStatus.MATCHED;
                    booking.price = price;
                    await manager.save(booking);

                    // Create Route (Simple A->B)
                    const pickupStop = this.routeRepository.create({
                        cab: cabCheck,
                        booking,
                        stop_order: 1,
                        stop_type: StopType.PICKUP
                    });
                    const dropStop = this.routeRepository.create({
                        cab: cabCheck,
                        booking,
                        stop_order: 2,
                        stop_type: StopType.DROP
                    });

                    await manager.save(pickupStop);
                    await manager.save(dropStop);
                });

                console.log(`Booking ${booking.id} matched to Cab ${candidate.id}`);
            } catch (err) {
                console.warn(`Failed to match booking ${booking.id} to cab ${candidate.id}: ${err}`);
            }
        }
    }
}
