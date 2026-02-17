import { Request, Response } from "express";
import { CabService } from "../services/CabService";

export class CabController {
    private cabService = new CabService();

    async createCab(req: Request, res: Response) {
        try {
            const { driver_name, capacity, location } = req.body;
            // location should be { type: 'Point', coordinates: [lon, lat] }
            const cab = await this.cabService.createCab(driver_name, capacity, location);
            return res.status(201).json(cab);
        } catch (error) {
            console.error(error);
            return res.status(500).json({ error: "Error creating cab" });
        }
    }

    async updateLocation(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const { location } = req.body;
            const cab = await this.cabService.updateLocation(id as string, location);
            if (!cab) return res.status(404).json({ error: "Cab not found" });
            return res.json(cab);
        } catch (error) {
            console.error(error);
            return res.status(500).json({ error: "Error updating location" });
        }
    }
}
