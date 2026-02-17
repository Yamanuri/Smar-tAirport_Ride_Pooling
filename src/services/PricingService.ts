
export class PricingService {
    private static readonly BASE_FARE = 50;
    private static readonly PER_KM_RATE = 12;
    private static readonly MIN_FARE = 60;

    /**
     * Calculates the price for a ride.
     * Formula: price = max(MIN_FARE, (baseFare + (distance * perKmRate)) * surgeMultiplier)
     */
    static calculatePrice(distanceKm: number, surgeMultiplier: number = 1.0): number {
        const rawPrice = (this.BASE_FARE + (distanceKm * this.PER_KM_RATE)) * surgeMultiplier;
        return parseFloat(Math.max(this.MIN_FARE, rawPrice).toFixed(2));
    }

    /**
     * Calculates a simple surge multiplier.
     * In a real system, this would query active demand vs supply.
     */
    static calculateSurgeMultiplier(activeRequests: number, availableCabs: number): number {
        if (availableCabs === 0) return 2.0; // High surge if no cabs
        const demandRatio = activeRequests / availableCabs;

        if (demandRatio > 2) return 1.5;
        if (demandRatio > 1.5) return 1.2;
        return 1.0;
    }
}
