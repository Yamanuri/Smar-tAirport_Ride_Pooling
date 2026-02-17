import "reflect-metadata";
import express from "express";
import { AppDataSource } from "./config/data-source";
import dotenv from "dotenv";
import swaggerUi from 'swagger-ui-express';
import YAML from 'yamljs';
import path from 'path';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

import router from "./routes";

const swaggerDocument = YAML.load(path.join(__dirname, '../swagger.yaml'));

app.use(express.json());
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
app.use("/api", router);

app.get("/", (req, res) => {
    res.send("Ride Pooling Backend is running!");
});

const startServer = async () => {
    try {
        await AppDataSource.initialize();
        console.log("Database connected!");

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Error starting server:", error);
    }
};

startServer();
