import { Request, Response } from "express";
import { AppDataSource } from "../config/data-source";
import { User } from "../entities/User";

export class UserController {
    private userRepository = AppDataSource.getRepository(User);

    async createUser(req: Request, res: Response) {
        try {
            const { name, email } = req.body;
            const user = this.userRepository.create({ name, email });
            await this.userRepository.save(user);
            return res.status(201).json(user);
        } catch (error) {
            return res.status(500).json({ error: "Error creating user" });
        }
    }
}
