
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


enum AssignmentDecisionStatus {
    AUTO_ASSIGNED = "AUTO_ASSIGNED",
    NEEDS_REVIEW = "NEEDS_REVIEW",
    UNASSIGNED = "UNASSIGNED"
}

interface AssignmentDecision {
    bookingId: number;
    status: AssignmentDecisionStatus;
    selectedEmployeeId: number | null;
    candidateEmployeeIds: number[];
    reason: string;
}

interface AssignmentPlan {
    planningDate: Date;
    generatedAt: Date;
    decisions: AssignmentDecision[];
}

export { EligiblityResult, IneligiblityReason, AssignmentDecision, AssignmentDecisionStatus, AssignmentPlan };