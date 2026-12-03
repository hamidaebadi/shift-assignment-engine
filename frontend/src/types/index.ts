
export interface Employee {
    id: number;
    firstName: string;
    lastName: string;
    isActive: boolean;
    maxDailyWorkingMinutes: number;
    workload: number;
    assignedBookingIds: number[];
}

export type BookingStatus =
    | "ASSIGNED"
    | "UNASSIGNED"
    | "NEEDS_REVIEW"
    | "CANCELLED"
    | "COMPLETED";

export interface Booking {
    id: number;
    customerName: string;
    address: string;
    cleaningType: string;
    notes: string;
    startTime: string;
    endTime: string;
    duration: number;
    assignedEmployeeId: number | null;
    assignmentSource: "AUTO" | "MANUAL" | null;
    status: BookingStatus;
    reason: string | null;
}

export interface Dashboard {
    date: string;
    employees: Employee[];
    bookings: Booking[];
}

export interface EligibleEmployee {
    id: number;
    firstName: string;
    lastName: string;
    workload: number;
}
