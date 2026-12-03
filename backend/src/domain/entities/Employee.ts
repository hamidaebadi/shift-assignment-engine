
import { AvailabilityPeriod } from "../valueObjects/AvailabilityPeriod.js";
import { CleaningBooking } from "./CleaningBooking.js";

export class Employee {

    constructor(
        private _id: number,
        private _firstName: string,
        private _lastName: string,
        private _isActive: boolean,
        private _maxDailyWorkingMinutes: number,

        private _availabilityPeriods: AvailabilityPeriod[],
        private _assignments: CleaningBooking[] = []
    ) { }


    public static create(
        id: number,
        firstName: string,
        lastName: string,
        isActive: boolean,
        maxDailyWorkingMinutes: number,
        availabilityPeriods: AvailabilityPeriod[] = [],
        assignments: CleaningBooking[] = []
    ): Employee {
        return new Employee(
            id,
            firstName,
            lastName,
            isActive,
            maxDailyWorkingMinutes,
            availabilityPeriods,
            assignments
        );
    }

    public isActive(): boolean {
        return this._isActive;
    }

    public isAvailableFor(bookingRequest: CleaningBooking): boolean {
        return this._availabilityPeriods.some(period => period.covers(bookingRequest.startTime, bookingRequest.endTime));
    }

    public getEmployeeId(): number {
        return this._id;
    }

    public IncreaseMaxDailyWorkingMinutes(minutes: number): void {
        this._maxDailyWorkingMinutes += minutes;
    }

    public deactivate(): void {
        this._isActive = false;
    }

    public activate(): void {
        this._isActive = true;
    }

    public hasTimeConflict(bookingRequest: CleaningBooking): boolean {
        for (const assignment of this._assignments) {
            if (assignment.overlapsWith(bookingRequest)) {
                return true;
            }
        }
        return false;
    }

    public calculateDailyWorkload(date: Date): number {
        return this._assignments
            .filter(booking =>
                !booking.isCancelled() &&
                this.isSameDay(booking.getStartTime(), date)
            )
            .reduce(
                (total, booking) =>
                    total + booking.getDurationInMinutes(),
                0
            );
    }

    public canHandleWorkload(booking: CleaningBooking): boolean {
    const currentWorkload = this.calculateDailyWorkload(
        booking.getStartTime()
    );

    const additionalWorkload = booking.getDurationInMinutes();

    return (
        currentWorkload + additionalWorkload <=
        this._maxDailyWorkingMinutes
    );
}


    private isSameDay(first: Date, second: Date): boolean {
        return (
            first.getFullYear() === second.getFullYear() &&
            first.getMonth() === second.getMonth() &&
            first.getDate() === second.getDate()
        );
    }







}