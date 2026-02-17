import { AppDataSource } from "../config/data-source";
import { Booking, BookingStatus } from "../entities/Booking";
import { User } from "../entities/User";
import { Point } from "geojson";

export class BookingService {
    private bookingRepository = AppDataSource.getRepository(Booking);
    private userRepository = AppDataSource.getRepository(User);

    async createBooking(userId: string, source: Point, dest: Point, luggageCount: number, detourTolerance: number): Promise<Booking> {
        const user = await this.userRepository.findOneBy({ id: userId });
        if (!user) throw new Error("User not found");

        const booking = this.bookingRepository.create({
            user,
            source_location: source,
            dest_location: dest,
            luggage_count: luggageCount,
            detour_tolerance_km: detourTolerance,
            status: BookingStatus.PENDING
        });

        return await this.bookingRepository.save(booking);
    }

    async getBookingById(id: string): Promise<Booking | null> {
        return await this.bookingRepository.findOne({
            where: { id },
            relations: ["user", "cab"]
        });
    }
}
