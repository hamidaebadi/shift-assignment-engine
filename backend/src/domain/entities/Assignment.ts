export class Assignment {
    constructor(
        public id: number,
        public employeeId: number,
        public bookingId: number,
        public source: 'AUTO' | 'MANUAL',
        public status: 'COMPLETED' | 'PENDING' | 'CANCELLED',
        public assignedAt: Date,
    ) 
    {}

    public static create(
        id: number,
        employeeId: number,
        bookingId: number,
        source: 'AUTO' | 'MANUAL',
        status: 'COMPLETED' | 'PENDING' | 'CANCELLED',
        assignedAt: Date,
    ): Assignment {
        return new Assignment(
            id,
            employeeId,
            bookingId,
            source,
            status,
            assignedAt
        );
    }
}