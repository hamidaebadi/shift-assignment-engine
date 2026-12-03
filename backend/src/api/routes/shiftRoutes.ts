
import { Router } from "express";
import type {
    Request,
    Response,
    NextFunction
} from "express";

import {
    ShiftPlanningService
} from "../../application/ShiftPlanningService.js";

const router = Router();
const service = new ShiftPlanningService();

function parseId(value: unknown): number {
    const id = Number(value);

    if (!Number.isSafeInteger(id) || id <= 0) {
        throw new Error("Invalid ID");
    }

    return id;
}

router.get("/dashboard", (req, res) => {
    res.json(service.getDashboard());
});

router.get("/employees", (req, res) => {
    res.json(service.getEmployees());
});

router.get("/bookings", (req, res) => {
    res.json(service.getBookings());
});

router.post("/plan", (req, res) => {
    res.json(service.generatePlan());
});

router.get(
    "/bookings/:bookingId/eligible-employees",
    (req, res) => {

        const bookingId = parseId(req.params.bookingId);

        res.json(
            service.getEligibleEmployees(bookingId)
        );
    }
);

router.post(
    "/bookings/:bookingId/assign",
    (req, res) => {

        const bookingId = parseId(req.params.bookingId);
        const employeeId = parseId(req.body?.employeeId);

        res.json(
            service.manualAssign(bookingId, employeeId)
        );
    }
);

router.delete(
    "/bookings/:bookingId/assignment",
    (req, res) => {

        const bookingId = parseId(req.params.bookingId);

        res.json(
            service.unassignBooking(bookingId)
        );
    }
);

router.post("/reset", (req, res) => {
    res.json(service.resetDemo());
});

router.use((
    error: Error,
    req: Request,
    res: Response,
    next: NextFunction
) => {

    const message = error.message;

    const status = message.includes("not found")
        ? 404
        : 400;

    res.status(status).json({
        error: message
    });
});

export default router;
