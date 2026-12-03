
export class CleaningBooking {
    constructor(
        public id: number,
        public employeeId: number,
        public startTime: Date, 
        public endTime: Date,
        public status: 'PENDING' | 'ASSIGNED' | 'CANCELLED' | 'COMPLETED',
        public cleaningType: string,
        public location: string,
        public notes: string,
        public customerDetails: string,


    ) 
    {}

    public static create(
        id: number,
        employeeId: number,
        startTime: Date, 
        endTime: Date,
        status: 'PENDING' | 'ASSIGNED' | 'CANCELLED' | 'COMPLETED',
        cleaningType: string,
        location: string,
        notes: string,
        customerDetails: string,
    ): CleaningBooking {
        return new CleaningBooking(
            id,
            employeeId,
            startTime, 
            endTime,
            status,
            cleaningType,
            location,
            notes,
            customerDetails
        );
    }

    getCustomerDetails(): string {
        return this.customerDetails;
    }

    getLocation(): string {
        return this.location;
    }

    public getEndTime(): Date {
        return this.endTime;
    }
    public overlapsWith(otherBooking: CleaningBooking): boolean {
        return this.startTime < otherBooking.endTime && this.endTime > otherBooking.startTime;
    }

    public isCancelled(): boolean {
        return this.status === 'CANCELLED';
    }

    public isActive(): boolean {
        return this.status === 'PENDING' || this.status === 'ASSIGNED';
    }

    public getStartTime(): Date {
        return this.startTime;
    }

    public getDurationInMinutes(): number {
        return (this.endTime.getTime() - this.startTime.getTime()) / (1000 * 60);
    }
    public getBookingId(): number {
        return this.id;
    }




    
}

