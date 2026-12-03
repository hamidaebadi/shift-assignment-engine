export class AvailabilityPeriod {
    constructor(
        public id: number,
        public employeeId: number,
        public startTime: Date, 
        public endTime: Date
    ) 
    {}

    public static create(
        id: number,
        employeeId: number,
        startTime: Date, 
        endTime: Date
    ): AvailabilityPeriod {
        return new AvailabilityPeriod(
            id,
            employeeId,
            startTime, 
            endTime
        );
    }


    public getStartTime(): Date {
        return this.startTime;
    }

    public getEndTime(): Date {
        return this.endTime;
    }

    public covers(startTime: Date, endTime: Date): boolean {
    return (
        this.startTime <= startTime &&
        this.endTime >= endTime
    );
}


}