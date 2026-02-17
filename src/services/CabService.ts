import { AppDataSource } from "../config/data-source";
import { Cab, CabStatus } from "../entities/Cab";
import { Point } from "geojson";
import { getDistance } from "../utils/geo";

export class CabService {
    private cabRepository = AppDataSource.getRepository(Cab);

    async createCab(driverName: string, capacity: number, initialLocation: Point): Promise<Cab> {
        const cab = this.cabRepository.create({
            driver_name: driverName,
            capacity,
            current_location: initialLocation,
            status: CabStatus.AVAILABLE
        });
        return await this.cabRepository.save(cab);
    }

    async updateLocation(cabId: string, location: Point): Promise<Cab | null> {
        const cab = await this.cabRepository.findOneBy({ id: cabId });
        if (!cab) return null;

        cab.current_location = location;
        return await this.cabRepository.save(cab);
    }

    async getNearbyCabs(location: Point, radiusKm: number = 2): Promise<Cab[]> {
        const isPostgres = AppDataSource.options.type === "postgres";

        if (isPostgres) {
            return await this.cabRepository
                .createQueryBuilder("cab")
                .where("ST_DWithin(cab.current_location, ST_SetSRID(ST_GeomFromGeoJSON(:location), 4326), :radius)", {
                    location: JSON.stringify(location),
                    radius: radiusKm * 1000
                })
                .andWhere("cab.status = :status", { status: CabStatus.AVAILABLE })
                .getMany();
        } else {
            // Fallback for SQLite/Local Dev (In-Memory Filtering)
            const allCabs = await this.cabRepository.findBy({ status: CabStatus.AVAILABLE });

            return allCabs.filter(cab => {
                if (!cab.current_location) return false;
                const dist = getDistance(
                    location.coordinates[1], location.coordinates[0],
                    cab.current_location.coordinates[1], cab.current_location.coordinates[0]
                );
                return dist <= (radiusKm * 1000);
            });
        }
    }
}
