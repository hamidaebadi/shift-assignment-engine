
import { AssignmentEngine } from "../domain/services/AssignmentEngine.js";

import {
    AssignmentDecisionStatus, AssignmentPlan
} from "../domain/types/types.js";


import {
    createDemoData,
    DEMO_DATE,
    demoTime
} from "../infrastructure/data/DemoData.js";

export class ShiftPlanningService {

    private engine = new AssignmentEngine();
    private data = createDemoData();
    private lastPlan: AssignmentPlan | null = null;

    private assignmentSources =
        new Map<number, "AUTO" | "MANUAL">([[101, "MANUAL"]]);

    public getEmployees() {
        return this.data.employees.map(employee => ({
            id: employee.getEmployeeId(),
            firstName: employee.getFirstName(),
            lastName: employee.getLastName(),
            isActive: employee.isActive(),
            workload: employee.calculateDailyWorkload(
                demoTime("12:00")
            ),
            assignedBookingIds:
                employee.getAssignedBookingIds()
        }));
    }

    public getBookings() {
        return this.data.bookings.map(booking => {

            const bookingId = booking.getBookingId();

            const employee = this.data.employees.find(
                employee => employee.hasAssignedBooking(bookingId)
            );

            const decision = this.lastPlan?.decisions.find(
                decision => decision.bookingId === bookingId
            );

            return {
                id: bookingId,
                customerName: booking.getCustomerDetails(),
                address: booking.getLocation(),
                startTime: booking.getStartTime(),
                endTime: booking.getEndTime(),
                duration: booking.getDurationInMinutes(),
                assignedEmployeeId:
                    employee?.getEmployeeId() ?? null,
                assignmentSource:
                    this.assignmentSources.get(bookingId) ?? null,
                status: !booking.isActive()
                    ? "INACTIVE"
                    : employee
                        ? "ASSIGNED"
                        : decision?.status ?? "UNASSIGNED",
                reason: employee
                    ? null
                    : decision?.reason ?? null
            };
        });
    }

    public getDashboard() {
        return {
            date: DEMO_DATE,
            employees: this.getEmployees(),
            bookings: this.getBookings(),
            plan: this.lastPlan
        };
    }

    public generatePlan() {

        const plan = this.engine.generateAssignmentPlan(
            demoTime("12:00"),
            this.data.bookings,
            this.data.employees
        );

        // Confirm automatic assignments.
        for (const decision of plan.decisions) {

            if (
                decision.status !==
                    AssignmentDecisionStatus.AUTO_ASSIGNED ||
                decision.selectedEmployeeId === null
            ) {
                continue;
            }

            const employee = this.data.employees.find(
                employee =>
                    employee.getEmployeeId() ===
                    decision.selectedEmployeeId
            );

            const booking = this.data.bookings.find(
                booking =>
                    booking.getBookingId() === decision.bookingId
            );

            if (!employee || !booking) {
                throw new Error("Invalid assignment decision");
            }

            employee.assignBooking(booking);

            this.assignmentSources.set(
                decision.bookingId,
                "AUTO"
            );
        }

        this.lastPlan = plan;

        return this.getDashboard();
    }

    public getEligibleEmployees(bookingId: number) {

        const booking = this.data.bookings.find(
            booking => booking.getBookingId() === bookingId
        );

        if (!booking) {
            throw new Error("Booking not found");
        }

        const eligibleEmployees = this.data.employees.filter(
            employee =>
                booking.isActive() &&
                (
                    employee.hasAssignedBooking(bookingId) ||
                    this.engine.evaluateEligibility(
                        employee,
                        booking
                    )
                )
        );

        return eligibleEmployees.map(employee => ({
            id: employee.getEmployeeId(),
            firstName: employee.getFirstName(),
            lastName: employee.getLastName()
        }));
    }

    public manualAssign(
        bookingId: number,
        employeeId: number
    ) {

        const booking = this.data.bookings.find(
            booking => booking.getBookingId() === bookingId
        );

        const employee = this.data.employees.find(
            employee => employee.getEmployeeId() === employeeId
        );

        if (!booking) {
            throw new Error("Booking not found");
        }

        if (!employee) {
            throw new Error("Employee not found");
        }

        if (!booking.isActive()) {
            throw new Error("Booking is not active");
        }

        const previousEmployee = this.data.employees.find(
            employee => employee.hasAssignedBooking(bookingId)
        );

        // Nothing needs to change.
        if (previousEmployee === employee) {
            return this.getDashboard();
        }

        // Validate before removing the previous assignment.
        if (!this.engine.evaluateEligibility(employee, booking)) {
            throw new Error(
                "Employee is not eligible for this booking"
            );
        }

        employee.assignBooking(booking);

        previousEmployee?.unassignBooking(bookingId);

        this.assignmentSources.set(bookingId, "MANUAL");

        this.clearDecision(bookingId);

        return this.getDashboard();
    }

    public unassignBooking(bookingId: number) {

        const booking = this.data.bookings.find(
            booking => booking.getBookingId() === bookingId
        );

        if (!booking) {
            throw new Error("Booking not found");
        }

        const employee = this.data.employees.find(
            employee => employee.hasAssignedBooking(bookingId)
        );

        employee?.unassignBooking(bookingId);

        this.assignmentSources.delete(bookingId);

        this.clearDecision(bookingId);

        return this.getDashboard();
    }

    private clearDecision(bookingId: number): void {
        if (this.lastPlan) {
            this.lastPlan.decisions =
                this.lastPlan.decisions.filter(
                    decision => decision.bookingId !== bookingId
                );
        }
    }

    public resetDemo() {

        this.data = createDemoData();
        this.lastPlan = null;

        this.assignmentSources =
            new Map([[101, "MANUAL"]]);

        return this.getDashboard();
    }
}
