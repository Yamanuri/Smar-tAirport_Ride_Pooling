import "reflect-metadata";
import { DataSource } from "typeorm";
import { User } from "../entities/User";
import { Cab } from "../entities/Cab";
import { Booking } from "../entities/Booking";
import { Route } from "../entities/Route";
import dotenv from "dotenv";

dotenv.config();

const isPostgres = process.env.DB_TYPE === 'postgres' || !process.env.DB_TYPE;

export const AppDataSource = new DataSource({
    type: isPostgres ? "postgres" : "sqlite",
    database: isPostgres ? (process.env.DB_NAME || "ride_pooling") : "database.sqlite",
    host: isPostgres ? (process.env.DB_HOST || "localhost") : undefined,
    port: isPostgres ? parseInt(process.env.DB_PORT || "5432") : undefined,
    username: isPostgres ? (process.env.DB_USER || "admin") : undefined,
    password: isPostgres ? (process.env.DB_PASSWORD || "password") : undefined,
    synchronize: true,
    logging: false,
    entities: [User, Cab, Booking, Route],
});
