export class Availability {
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
    ): Availability {
        return new Availability(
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
}