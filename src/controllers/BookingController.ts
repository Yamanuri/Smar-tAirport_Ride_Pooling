import { Request, Response } from "express";
import { BookingService } from "../services/BookingService";
import { MatchingService } from "../services/MatchingService";

export class BookingController {
    private bookingService = new BookingService();
    private matchingService = new MatchingService();

    async createBooking(req: Request, res: Response) {
        try {
            const { user_id, source, destination, luggage_count, detour_tolerance } = req.body;
            // Validate input here (omitted for brevity)

            const booking = await this.bookingService.createBooking(
                user_id,
                source,
                destination,
                luggage_count,
                detour_tolerance
            );

            // Trigger Matching Engine (Fire and Forget)
            // In a real system, this would push a message to Redis Pub/Sub or a Queue
            this.matchingService.processPendingBookings().catch(err => {
                console.error("Error in matching service:", err);
            });

            return res.status(201).json(booking);
        } catch (error) {
            console.error(error);
            return res.status(500).json({ error: "Error creating booking" });
        }
    }
}
