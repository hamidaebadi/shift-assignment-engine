export class CleaningBooking {
    constructor(
        public id: number,
        public employeeId: number,
        public startTime: Date, 
        public endTime: Date,
        public status: string,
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
        status: string,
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



    
}

