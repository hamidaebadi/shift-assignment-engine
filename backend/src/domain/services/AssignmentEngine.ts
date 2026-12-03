
import { Employee } from "../entities/Employee.js";
import { CleaningBooking } from "../entities/CleaningBooking.js";

import {
    AssignmentDecision,
    AssignmentDecisionStatus
} from "../types/types.js";

import { AssignmentPlan } from "../types/types.js";

export class AssignmentEngine {

    public evaluateEligibility(
        employee: Employee,
        booking: CleaningBooking,
        provisionalBookings: CleaningBooking[] = []
    ): boolean {

        const hasProvisionalConflict = provisionalBookings.some(
            existing => existing.overlapsWith(booking)
        );

        const provisionalWorkload = provisionalBookings
            .filter(existing =>
                this.isSameDay(
                    existing.getStartTime(),
                    booking.getStartTime()
                )
            )
            .reduce(
                (total, existing) =>
                    total + existing.getDurationInMinutes(),
                0
            );

        const totalWorkload =
            employee.calculateDailyWorkload(booking.getStartTime()) +
            provisionalWorkload +
            booking.getDurationInMinutes();

        return (
            employee.isActive() &&
            booking.isActive() &&
            employee.isAvailableFor(booking) &&
            !employee.hasTimeConflict(booking) &&
            !hasProvisionalConflict &&
            employee.isWithinWorkingHoursLimit(totalWorkload)
        );
    }

    public findEligibleEmployees(
        booking: CleaningBooking,
        employees: Employee[],
        provisionalAssignments: Map<number, CleaningBooking[]> = new Map()
    ): Employee[] {

        return employees.filter(employee =>
            this.evaluateEligibility(
                employee,
                booking,
                provisionalAssignments.get(
                    employee.getEmployeeId()
                ) ?? []
            )
        );
    }

    private findBestCandidates(
        booking: CleaningBooking,
        eligibleEmployees: Employee[],
        provisionalAssignments: Map<number, CleaningBooking[]>
    ): Employee[] {

        if (eligibleEmployees.length === 0) {
            return [];
        }

        const candidates = eligibleEmployees.map(employee => {

            const provisionalBookings =
                provisionalAssignments.get(
                    employee.getEmployeeId()
                ) ?? [];

            const provisionalWorkload = provisionalBookings
                .filter(existing =>
                    this.isSameDay(
                        existing.getStartTime(),
                        booking.getStartTime()
                    )
                )
                .reduce(
                    (total, existing) =>
                        total + existing.getDurationInMinutes(),
                    0
                );

            return {
                employee,
                workload:
                    employee.calculateDailyWorkload(
                        booking.getStartTime()
                    ) + provisionalWorkload
            };
        });

        const minimumWorkload = Math.min(
            ...candidates.map(candidate => candidate.workload)
        );

        return candidates
            .filter(candidate =>
                candidate.workload === minimumWorkload
            )
            .map(candidate => candidate.employee);
    }

    public assignBooking(
        booking: CleaningBooking,
        employees: Employee[],
        provisionalAssignments: Map<number, CleaningBooking[]> = new Map()
    ): AssignmentDecision {

        const bookingId = booking.getBookingId();

        const alreadyAssigned = employees.some(employee =>
            employee.hasAssignedBooking(bookingId)
        ) || [...provisionalAssignments.values()].some(bookings =>
            bookings.some(existing =>
                existing.getBookingId() === bookingId
            )
        );

        if (alreadyAssigned || !booking.isActive()) {
            return {
                bookingId,
                status: AssignmentDecisionStatus.UNASSIGNED,
                selectedEmployeeId: null,
                candidateEmployeeIds: [],
                reason: alreadyAssigned
                    ? "Booking already has an assignment"
                    : "Booking is not active"
            };
        }

        const eligibleEmployees = this.findEligibleEmployees(
            booking,
            employees,
            provisionalAssignments
        );

        if (eligibleEmployees.length === 0) {
            return {
                bookingId,
                status: AssignmentDecisionStatus.UNASSIGNED,
                selectedEmployeeId: null,
                candidateEmployeeIds: [],
                reason: "No eligible employees found"
            };
        }

        const bestCandidates = this.findBestCandidates(
            booking,
            eligibleEmployees,
            provisionalAssignments
        );

        if (bestCandidates.length === 1) {
            return {
                bookingId,
                status: AssignmentDecisionStatus.AUTO_ASSIGNED,
                selectedEmployeeId:
                    bestCandidates[0]!.getEmployeeId(),
                candidateEmployeeIds: eligibleEmployees.map(
                    employee => employee.getEmployeeId()
                ),
                reason: eligibleEmployees.length === 1
                    ? "Only one eligible employee"
                    : "Employee has the lowest daily workload"
            };
        }

        return {
            bookingId,
            status: AssignmentDecisionStatus.NEEDS_REVIEW,
            selectedEmployeeId: null,
            candidateEmployeeIds: bestCandidates.map(
                employee => employee.getEmployeeId()
            ),
            reason: "Multiple employees have equal minimum workload"
        };
    }

    public generateAssignmentPlan(
        date: Date,
        bookings: CleaningBooking[],
        employees: Employee[]
    ): AssignmentPlan {

        const decisions: AssignmentDecision[] = [];

        const provisionalAssignments =
            new Map<number, CleaningBooking[]>();

        const processedBookingIds = new Set<number>();

        const dailyBookings = bookings
            .filter(booking =>
                booking.isActive() &&
                this.isSameDay(booking.getStartTime(), date) &&
                !employees.some(employee =>
                    employee.hasAssignedBooking(
                        booking.getBookingId()
                    )
                )
            )
            .sort((a, b) =>
                a.getStartTime().getTime() -
                b.getStartTime().getTime() ||
                a.getBookingId() - b.getBookingId()
            );

        for (const booking of dailyBookings) {

            const bookingId = booking.getBookingId();

            if (processedBookingIds.has(bookingId)) {
                continue;
            }

            processedBookingIds.add(bookingId);

            const decision = this.assignBooking(
                booking,
                employees,
                provisionalAssignments
            );

            decisions.push(decision);

            if (
                decision.status ===
                    AssignmentDecisionStatus.AUTO_ASSIGNED &&
                decision.selectedEmployeeId !== null
            ) {
                const employeeId = decision.selectedEmployeeId;

                const employeeBookings =
                    provisionalAssignments.get(employeeId) ?? [];

                employeeBookings.push(booking);

                provisionalAssignments.set(
                    employeeId,
                    employeeBookings
                );
            }
        }

        return {
            planningDate: date,
            generatedAt: new Date(),
            decisions
        };
    }

    private isSameDay(first: Date, second: Date): boolean {
        const formatter = new Intl.DateTimeFormat("en-CA", {
            timeZone: "Europe/Helsinki",
            year: "numeric",
            month: "2-digit",
            day: "2-digit"
        });

        return formatter.format(first) === formatter.format(second);
    }
}
