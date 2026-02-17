import { Router } from "express";
import { UserController } from "../controllers/UserController";
import { CabController } from "../controllers/CabController";
import { BookingController } from "../controllers/BookingController";

const router = Router();
const userController = new UserController();
const cabController = new CabController();
const bookingController = new BookingController();

// User Routes
router.post("/users", (req, res) => userController.createUser(req, res));

// Cab Routes
router.post("/cabs", (req, res) => cabController.createCab(req, res));
router.put("/cabs/:id/location", (req, res) => cabController.updateLocation(req, res));

// Booking Routes
router.post("/bookings", (req, res) => bookingController.createBooking(req, res));

export default router;
