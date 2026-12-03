
import { Employee } from "../entities/Employee.js";
import { CleaningBooking } from "../entities/CleaningBooking.js";

export class AssignmentEngine {


    public evaluateEligibility(
        employee: Employee,
        bookingRequest: CleaningBooking
    ): boolean {
        return (
            employee.isActive() &&
            bookingRequest.isActive() &&
            employee.isAvailableFor(bookingRequest) &&
            !employee.hasTimeConflict(bookingRequest) &&
            employee.canHandleWorkload(bookingRequest)
        );
    }

    public findEligibleEmployees(
        bookingRequest: CleaningBooking,
        employees: Employee[]
    ): number[] {
        return employees
            .filter(employee =>
                this.evaluateEligibility(employee, bookingRequest)
            )
            .map(employee => employee.getEmployeeId());
    }
}
