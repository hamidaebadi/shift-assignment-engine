
type EligiblityResult = {
    employeeId: string;
    bookingId: string;
    isEligible: boolean;
    reasons: IneligiblityReason[];
};


enum IneligiblityReason  {
    EMPLOYEE_INACTIVE,
    BOOKING_NOT_ACTIVE,
    EMPLOYEE_UNAVAILABLE,
    TIME_CONFLICT,
    WORKING_HOURS_EXCEEDED,
    BOOKING_ALREADY_ASSIGNED,
}

export { EligiblityResult, IneligiblityReason };