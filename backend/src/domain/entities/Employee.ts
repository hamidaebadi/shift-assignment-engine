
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


    public getFirstName(): string {
        return this._firstName;
    }

    public getLastName(): string {
        return this._lastName;
    }

    public getMaxDailyWorkingMinutes(): number {
        return this._maxDailyWorkingMinutes;
    }

    public assignBooking(booking: CleaningBooking): void {
        if (!this.isActive()) {
            throw new Error("Employee is inactive");
        }

        if (!booking.isActive()) {
            throw new Error("Booking is not active");
        }

        if (this.hasAssignedBooking(booking.getBookingId())) {
            throw new Error("Booking is already assigned");
        }

        if (!this.isAvailableFor(booking)) {
            throw new Error("Employee is unavailable");
        }

        if (this.hasTimeConflict(booking)) {
            throw new Error("Employee has a scheduling conflict");
        }

        if (!this.canHandleWorkload(booking)) {
            throw new Error("Daily working hours limit exceeded");
        }

        this._assignments.push(booking);
    }

    public unassignBooking(bookingId: number): void {
        this._assignments = this._assignments.filter(
            booking => booking.getBookingId() !== bookingId
        );
    }

    public getAssignedBookingIds(): number[] {
        return this._assignments
            .filter(booking => !booking.isCancelled())
            .map(booking => booking.getBookingId());
    }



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

    public hasTimeConflict(
        bookingRequest: CleaningBooking
    ): boolean {
        return this._assignments.some(
            assignment =>
                !assignment.isCancelled() &&
                assignment.overlapsWith(bookingRequest)
        );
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
        const totalWorkload =
            this.calculateDailyWorkload(booking.getStartTime()) +
            booking.getDurationInMinutes();

        return this.isWithinWorkingHoursLimit(totalWorkload);
    }


    private isSameDay(first: Date, second: Date): boolean {
        return (
            first.getFullYear() === second.getFullYear() &&
            first.getMonth() === second.getMonth() &&
            first.getDate() === second.getDate()
        );
    }


    public isWithinWorkingHoursLimit(
        totalMinutes: number
    ): boolean {
        return (
            Number.isFinite(totalMinutes) &&
            totalMinutes >= 0 &&
            totalMinutes <= this._maxDailyWorkingMinutes
        );
    }

    public hasAssignedBooking(bookingId: number): boolean {
        return this._assignments.some(
            booking =>
                booking.getBookingId() === bookingId &&
                !booking.isCancelled()
        );
    }








}